import { timingSafeEqual } from "node:crypto";
import { lt } from "drizzle-orm";
import { getDb, schema, type Db } from "@/lib/db";
import type { NormalizedMessagingEvent } from "./events";
import { logMeta } from "./log";
import {
  buildInboundReplyMessage,
  isWithinResponseWindow,
  sendPageMessage,
  type MessengerTextMessage,
  type MessengerButtonMessage,
} from "./send";
import { createDrizzleWebhookStore, type WebhookEventStore } from "./store";

export type ProcessMessagingOptions = {
  refSecret: string | null | undefined;
  pageToken?: string | null;
  /** Required configured Page id (`META_PAGE_ID`). Foreign entry.id values are skipped. */
  pageIdEnv?: string | null;
  appBase?: string;
  brandName?: string;
  /** Injectable clock (ms). Used for throttle and the 24h RESPONSE window. */
  now?: number;
  store?: WebhookEventStore;
  fetchImpl?: typeof fetch;
};

export type ProcessMessagingResult = {
  claimed: number;
  linked: number;
  skipped: number;
  replied: number;
  /** True when at least one per-event DB transaction failed (route should 500). */
  txnFailed: boolean;
};

type PendingSend = {
  pageId: string;
  recipientPsid: string;
  message: MessengerTextMessage | MessengerButtonMessage;
  /** Meta inbound event `timestamp` (ms). Rechecked before Graph send. */
  inboundTimestampMs: number;
};

/** Timing-safe equality for configured Page id vs entry.id. */
export function pageIdsEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return timingSafeEqual(ba, bb);
}

/**
 * Process normalized messaging events for the configured Page only.
 *
 * Requires `pageIdEnv` (`META_PAGE_ID`): if unset, does nothing (caller should
 * already have returned 200 after signature verify). Skips events whose
 * `pageId` (entry.id) does not match — static log, no IDs.
 *
 * Per matching event, in one DB transaction: claim → optional seat link → for
 * inbound `message` events, mark outbound. Send uses `/{META_PAGE_ID}/messages`
 * (env), never a foreign entry.id. `canSend` needs both page token and page id.
 *
 * Before any RESPONSE Graph call, rechecks the inbound 24h messaging window
 * using the stored Meta event timestamp (fail closed if missing/invalid).
 */
export async function processMessagingEvents(
  events: NormalizedMessagingEvent[],
  opts: ProcessMessagingOptions,
): Promise<ProcessMessagingResult> {
  const pageIdEnv = opts.pageIdEnv?.trim() || "";
  if (!pageIdEnv) {
    logMeta("page id unset; skip processing");
    return { claimed: 0, linked: 0, skipped: 0, replied: 0, txnFailed: false };
  }

  const store = opts.store ?? createDrizzleWebhookStore();
  /** Honors injectable `opts.now`; otherwise wall clock. Re-read at each use. */
  const currentMs = () => (opts.now !== undefined ? opts.now : Date.now());
  const appBase = (opts.appBase ?? "").replace(/\/$/, "") || "https://quorum.family";
  const pageToken = opts.pageToken?.trim() || "";
  const canSend = Boolean(pageToken && pageIdEnv);

  let claimed = 0;
  let linked = 0;
  let skipped = 0;
  let replied = 0;
  let txnFailed = false;
  const pending: PendingSend[] = [];

  for (const event of events) {
    if (!pageIdsEqual(event.pageId, pageIdEnv)) {
      logMeta("foreign page entry skipped");
      skipped += 1;
      continue;
    }

    try {
      const outcome = await store.withTransaction(async (tx) => {
        const isNew = await tx.claimEvent(event);
        if (!isNew) return { type: "duplicate" as const };

        let linkResult: "linked" | "rejected" | "exists" | null = null;
        if (
          event.ref &&
          (event.kind === "optin" || event.kind === "postback" || event.kind === "referral")
        ) {
          linkResult = await tx.linkSeat({
            pageId: pageIdEnv,
            psid: event.psid,
            ref: event.ref,
            refSecret: opts.refSecret,
            now: currentMs(),
          });
        }

        let send: PendingSend | null = null;
        let windowSkipped = false;
        if (event.kind === "message") {
          // Re-read clock after claim (not batch-start) so a mid-claim expiry
          // cannot reserve the throttle slot.
          const checkMs = currentMs();
          if (!canSend) {
            logMeta("page token unset; skip send");
          } else if (!isWithinResponseWindow(event.timestamp, checkMs)) {
            // Fail closed for missing/invalid/expired inbound timestamps.
            // No outbound mark — claim stays so Meta retries do not re-queue.
            logMeta("response window closed; skip send");
            windowSkipped = true;
          } else if (await tx.hasRecentOutbound(pageIdEnv, event.psid, new Date(checkMs))) {
            // Throttled — claim stays, no outbound mark, no send.
          } else {
            // Reservation time honors the same injectable/wall clock.
            await tx.markOutbound(event.eventKey, new Date(currentMs()));
            const personalVoteUrl = await tx.resolvePersonalVoteUrl(pageIdEnv, event.psid, appBase);
            send = {
              pageId: pageIdEnv,
              recipientPsid: event.psid,
              message: buildInboundReplyMessage({
                personalVoteUrl,
                brandName: opts.brandName,
              }),
              inboundTimestampMs: event.timestamp,
            };
          }
        }

        return { type: "claimed" as const, linkResult, send, windowSkipped };
      });

      if (outcome.type === "duplicate") {
        skipped += 1;
        continue;
      }
      // Exclusive buckets: each event is either claimed or skipped, never both.
      if (outcome.windowSkipped) {
        skipped += 1;
      } else if (outcome.send) {
        pending.push(outcome.send);
      } else {
        claimed += 1;
      }
      if (outcome.linkResult === "linked") linked += 1;
    } catch (err) {
      txnFailed = true;
      logMeta("event transaction failed", err);
    }
  }

  if (canSend) {
    for (const job of pending) {
      // Recheck immediately before the Graph call (injectable clock).
      const sendNowMs = opts.now !== undefined ? opts.now : Date.now();
      if (!isWithinResponseWindow(job.inboundTimestampMs, sendNowMs)) {
        logMeta("response window closed; skip send");
        skipped += 1;
        continue;
      }
      claimed += 1;
      const result = await sendPageMessage({
        pageId: pageIdEnv,
        pageToken,
        recipientPsid: job.recipientPsid,
        message: job.message,
        fetchImpl: opts.fetchImpl,
      });
      if (result === "sent") {
        replied += 1;
      } else {
        logMeta("send api failed");
      }
    }
  }

  return { claimed, linked, skipped, replied, txnFailed };
}

/** Delete webhook idempotency rows older than `days` (default 30). */
export async function pruneMetaWebhookEvents(days = 30, db: Db = getDb()): Promise<number> {
  const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const rows = await db
    .delete(schema.metaWebhookEvents)
    .where(lt(schema.metaWebhookEvents.receivedAt, cutoff))
    .returning({ id: schema.metaWebhookEvents.id });
  return rows.length;
}
