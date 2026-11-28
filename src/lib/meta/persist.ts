import { eq } from "drizzle-orm";
import { getDb, schema, type Db } from "@/lib/db";
import { newId } from "@/lib/ids";
import type { NormalizedMessagingEvent } from "./events";
import { verifyMessengerRefToken } from "./ref-token";

type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

/**
 * Insert an idempotency row. Returns true when this event is new (inserted),
 * false when `event_key` already existed (duplicate → no-op).
 */
export async function claimWebhookEvent(
  db: Db | Tx,
  event: Pick<NormalizedMessagingEvent, "eventKey" | "pageId" | "psid" | "kind">,
): Promise<boolean> {
  const rows = await db
    .insert(schema.metaWebhookEvents)
    .values({
      id: newId(),
      eventKey: event.eventKey,
      pageId: event.pageId,
      psid: event.psid,
      kind: event.kind,
    })
    .onConflictDoNothing({ target: schema.metaWebhookEvents.eventKey })
    .returning({ id: schema.metaWebhookEvents.id });
  return rows.length > 0;
}

/**
 * Record a PSID→seat opt-in after a valid ref token. Rejects expired/forged
 * tokens (via verify) and replayed nonces (unique `ref_nonce`). Also no-ops
 * when the (psid, page) or (member, page) pair already exists.
 */
export async function linkMessengerSeat(
  db: Db | Tx,
  args: {
    pageId: string;
    psid: string;
    ref: string;
    refSecret: string | null | undefined;
    now?: number;
  },
): Promise<"linked" | "rejected" | "exists"> {
  const payload = verifyMessengerRefToken(args.ref, args.refSecret, { now: args.now });
  if (!payload) return "rejected";

  const rows = await db
    .insert(schema.messengerLinks)
    .values({
      id: newId(),
      memberId: payload.memberId,
      psid: args.psid,
      pageId: args.pageId,
      refNonce: payload.nonce,
    })
    .onConflictDoNothing()
    .returning({ id: schema.messengerLinks.id });

  if (rows.length > 0) return "linked";

  // Conflict on psid+page, member+page, or nonce (replay). Treat nonce-only
  // replay as rejected; existing links as exists.
  const byNonce = await db
    .select({ id: schema.messengerLinks.id })
    .from(schema.messengerLinks)
    .where(eq(schema.messengerLinks.refNonce, payload.nonce))
    .limit(1);
  if (byNonce.length > 0) return "rejected";
  return "exists";
}

/**
 * Process normalized messaging events: claim each for idempotency, then try
 * opt-in linking when a `ref` is present. No Send / Graph API calls.
 */
export async function processMessagingEvents(
  events: NormalizedMessagingEvent[],
  opts: { refSecret: string | null | undefined; now?: number; db?: Db },
): Promise<{ claimed: number; linked: number; skipped: number }> {
  const db = opts.db ?? getDb();
  let claimed = 0;
  let linked = 0;
  let skipped = 0;

  for (const event of events) {
    const isNew = await claimWebhookEvent(db, event);
    if (!isNew) {
      skipped += 1;
      continue;
    }
    claimed += 1;
    if (!event.ref) continue;
    if (event.kind !== "optin" && event.kind !== "postback" && event.kind !== "referral") continue;
    const result = await linkMessengerSeat(db, {
      pageId: event.pageId,
      psid: event.psid,
      ref: event.ref,
      refSecret: opts.refSecret,
      now: opts.now,
    });
    if (result === "linked") linked += 1;
  }

  return { claimed, linked, skipped };
}
