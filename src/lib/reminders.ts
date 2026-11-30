import { and, eq, gt, isNull } from "drizzle-orm";
import { getDb, schema } from "./db";
import { env, hasMailer } from "./env";
import { DEFAULT_LOCALE } from "./locale";
import { interpolate, messages } from "./messages";
import { nudgePeople, reminderNudgeBody } from "./nudge";
import { reminderTargetByRoundId, roundsDueForReminder, type ReminderTarget } from "./queries";

/** Daily Vercel cron hour (UTC) for `/api/tick` — keep in sync with `vercel.json`. */
export const DAILY_TICK_HOUR_UTC = 8;

/**
 * The next daily 08:00 UTC tick after `now`. When `now` is exactly on the hour,
 * today's tick is treated as current (or just started), so the next one is tomorrow.
 */
export function nextDailyTickUtc(now: Date, hourUtc = DAILY_TICK_HOUR_UTC): Date {
  const tick = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), hourUtc, 0, 0, 0));
  if (now.getTime() < tick.getTime()) return tick;
  return new Date(tick.getTime() + 24 * 60 * 60 * 1000);
}

/**
 * True when a newly opened round would miss the daily tick: it is still open
 * (closes after now) but finishes at or before the next 08:00 UTC run. Exact
 * tick equality is included because the sweep selects `closesAt > now`, so a
 * close at the tick instant would otherwise never be claimed.
 */
export function closesBeforeNextDailyTick(closesAt: Date, now: Date, hourUtc = DAILY_TICK_HOUR_UTC): boolean {
  return closesAt.getTime() > now.getTime() && closesAt.getTime() <= nextDailyTickUtc(now, hourUtc).getTime();
}

/** Whether creation-time reminder delivery should run for this round shape. */
export function shouldRemindOnCreate(
  round: { closesAt: Date; kind: string; status?: string },
  now: Date,
  hourUtc = DAILY_TICK_HOUR_UTC,
): boolean {
  if (round.status === "closed") return false;
  if (round.kind === "ideas") return false;
  return closesBeforeNextDailyTick(round.closesAt, now, hourUtc);
}

export type ReminderMailer = (to: string, subject: string, text: string) => Promise<boolean>;
export type ReminderClaim = (roundId: string, now: Date) => Promise<boolean>;
export type ReminderRelease = (roundId: string) => Promise<void>;

export type ReminderIO = {
  mail: ReminderMailer;
  claim: ReminderClaim;
  release: ReminderRelease;
  appUrl: string;
};

/**
 * Send one reminder email via Resend. Server-side only (a route handler / this
 * module) — never from the browser — so the outbound call is legitimate.
 */
async function sendEmail(to: string, subject: string, text: string): Promise<boolean> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.resendApiKey}`, "content-type": "application/json" },
    body: JSON.stringify({ from: env.resendFromEmail, to, subject, text }),
    // A stalled request must not block the sequential sweep; a timeout lands in the caller's catch, which releases the claim.
    signal: AbortSignal.timeout(10000),
  });
  return res.ok;
}

async function claimRound(roundId: string, now: Date): Promise<boolean> {
  const db = getDb();
  const [got] = await db
    .update(schema.rounds)
    // Re-check at claim time: a round can close or pass its deadline between the read and this loop.
    .set({ reminderSentAt: now })
    .where(and(eq(schema.rounds.id, roundId), isNull(schema.rounds.reminderSentAt), eq(schema.rounds.status, "open"), gt(schema.rounds.closesAt, now)))
    .returning({ id: schema.rounds.id });
  return Boolean(got);
}

async function releaseRound(roundId: string): Promise<void> {
  await getDb().update(schema.rounds).set({ reminderSentAt: null }).where(eq(schema.rounds.id, roundId));
}

function defaultIO(): ReminderIO {
  return {
    mail: sendEmail,
    claim: claimRound,
    release: releaseRound,
    appUrl: env.appUrl ? env.appUrl.replace(/\/$/, "") : "",
  };
}

/**
 * Claim and email organizers for each target. Shared by the daily sweep and the
 * creation-time path so `reminder_sent_at` keeps both idempotent — a later tick
 * cannot double-send a round the creation path already claimed.
 */
export async function deliverReminders(
  targets: ReminderTarget[],
  now: Date,
  io: ReminderIO,
): Promise<{ claimed: number; sent: number }> {
  const t = messages(DEFAULT_LOCALE);
  let claimed = 0;
  let sent = 0;
  for (const target of targets) {
    // Claim: only the caller that flips reminder_sent_at from null owns this round.
    const got = await io.claim(target.roundId, now);
    if (!got) continue;
    const subject = interpolate(t.reminderEmailSubject, { title: target.decisionTitle });
    const link = `${io.appUrl}/app/decisions/${target.decisionId}`;
    const body = reminderNudgeBody(t, {
      pending: nudgePeople(target.pendingVoters, io.appUrl),
      link,
      closesAt: target.closesAt,
      locale: DEFAULT_LOCALE,
    });
    // Per-recipient: one reject must not discard a successful send (or we'd
    // release the claim and later double-email the organizer who already got it).
    const settled = await Promise.allSettled(target.organizers.map((o) => io.mail(o.email, subject, body)));
    const ok = settled.some((r) => r.status === "fulfilled" && r.value === true);
    if (ok) {
      sent++;
      claimed++;
    } else {
      // Release the claim so a later tick can try again.
      await io.release(target.roundId);
    }
  }
  return { claimed, sent };
}

/**
 * Email the organizers of rounds closing soon that still have people to vote.
 * Only organizers, never the family. A complete no-op when no mail provider is
 * configured, so the app deploys and runs green without secrets. Each round is
 * claimed atomically (reminder_sent_at set only while still null) so two
 * concurrent ticks can't double-send; a send failure rolls the claim back so a
 * later tick retries. Copy is fixed to the default locale — a cron has no request.
 */
export async function runReminderSweep(now = new Date(), io: ReminderIO = defaultIO()): Promise<{ claimed: number; sent: number }> {
  if (!hasMailer) return { claimed: 0, sent: 0 };
  const targets = await roundsDueForReminder(now);
  return deliverReminders(targets, now, io);
}

/**
 * After a round is created (and the opening transaction has committed): if it
 * closes at or before the next daily tick, send the same organizer reminder now.
 * No-ops when mail is unset, the round is not due for a creation reminder, or
 * the decision did not opt in / has nobody left to vote. Uses the same claim as
 * the sweep so a later tick cannot double-send. Errors are swallowed so a mail
 * or DB blip never undoes the already-committed round open / redirect.
 */
export async function maybeRemindOnRoundCreate(
  round: { id: string; closesAt: Date; kind: string; status?: string },
  now = new Date(),
  io: ReminderIO = defaultIO(),
): Promise<{ claimed: number; sent: number }> {
  try {
    if (!hasMailer) return { claimed: 0, sent: 0 };
    if (!shouldRemindOnCreate(round, now)) return { claimed: 0, sent: 0 };
    const target = await reminderTargetByRoundId(round.id, now);
    if (!target) return { claimed: 0, sent: 0 };
    return await deliverReminders([target], now, io);
  } catch (err) {
    console.error("[reminders] creation-time send failed", err);
    return { claimed: 0, sent: 0 };
  }
}
