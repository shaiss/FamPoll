import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { hasDatabase, hasMailer } from "@/lib/env";
import { pruneMetaWebhookEvents } from "@/lib/meta/persist";
import { logMeta } from "@/lib/meta/log";
import { runReminderSweep } from "@/lib/reminders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function secretMatches(provided: string, expected: string): boolean {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * True when the tick request must be rejected with 401.
 * Fail closed: missing/wrong Bearer, or CRON_SECRET unset.
 * Compares the Bearer token timing-safely; never logs the secret or headers.
 */
export function isTickUnauthorized(
  authorizationHeader: string | null,
  cronSecret: string,
): boolean {
  if (!cronSecret) return true;
  const match = /^Bearer\s+(\S+)$/i.exec(authorizationHeader ?? "");
  if (!match) return true;
  return !secretMatches(match[1]!, cronSecret);
}

/**
 * Daily Vercel cron (and optional external pingers) hit this URL with
 * `Authorization: Bearer <CRON_SECRET>`. Auth fails closed (401) when the
 * header is missing/wrong or CRON_SECRET is unset. The secret is never put in
 * the URL (it would leak into request/proxy logs).
 *
 * Prunes `meta_webhook_events` older than 30 days, then runs the organizer
 * reminder sweep when the mailer is configured.
 */
export async function GET(req: Request) {
  if (isTickUnauthorized(req.headers.get("authorization"), process.env.CRON_SECRET ?? "")) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  if (!hasDatabase) {
    return NextResponse.json({ ok: true, skipped: "not configured" });
  }

  let pruned = 0;
  try {
    pruned = await pruneMetaWebhookEvents(30);
    console.log(`[tick] pruned meta_webhook_events count=${pruned}`);
  } catch (err) {
    logMeta("webhook event prune failed", err);
  }

  if (!hasMailer) {
    return NextResponse.json({ ok: true, sent: 0, pruned, note: "mailer not configured" });
  }
  const result = await runReminderSweep();
  return NextResponse.json({ ok: true, ...result, pruned });
}
