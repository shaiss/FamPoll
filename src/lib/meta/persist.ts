import { lt } from "drizzle-orm";
import { getDb, schema, type Db } from "@/lib/db";
import type { NormalizedMessagingEvent } from "./events";
import { logMeta } from "./log";
import { buildInboundReplyMessage, sendPageMessage, type MessengerTextMessage, type MessengerButtonMessage } from "./send";
import { createDrizzleWebhookStore, type WebhookEventStore } from "./store";

export type ProcessMessagingOptions = {
  refSecret: string | null | undefined;
  pageToken?: string | null;
  pageIdEnv?: string | null;
  appBase?: string;
  brandName?: string;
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
};

/**
 * Process normalized messaging events.
 *
 * Per event, in one DB transaction: claim idempotency row → optional seat link
 * → for inbound `message` events, mark outbound (idempotent send commit).
 * After commit, attempt Send API; send failures are logged (static) and do not
 * fail the request. Transaction failures set `txnFailed` so the route can 500
 * for Meta retry; duplicates are skipped (200).
 */
export async function processMessagingEvents(
  events: NormalizedMessagingEvent[],
  opts: ProcessMessagingOptions,
): Promise<ProcessMessagingResult> {
  const store = opts.store ?? createDrizzleWebhookStore();
  const nowMs = opts.now ?? Date.now();
  const now = new Date(nowMs);
  const appBase = (opts.appBase ?? "").replace(/\/$/, "") || "https://quorum.family";
  const pageToken = opts.pageToken?.trim() || "";
  const canSend = Boolean(pageToken);

  let claimed = 0;
  let linked = 0;
  let skipped = 0;
  let replied = 0;
  let txnFailed = false;
  const pending: PendingSend[] = [];

  for (const event of events) {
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
            pageId: event.pageId,
            psid: event.psid,
            ref: event.ref,
            refSecret: opts.refSecret,
            now: nowMs,
          });
        }

        let send: PendingSend | null = null;
        if (event.kind === "message") {
          if (!canSend) {
            logMeta("page token unset; skip send");
          } else if (await tx.hasRecentOutbound(event.pageId, event.psid, now)) {
            // Throttled — claim stays, no outbound mark, no send.
          } else {
            await tx.markOutbound(event.eventKey, now);
            const personalVoteUrl = await tx.resolvePersonalVoteUrl(event.pageId, event.psid, appBase);
            send = {
              pageId: event.pageId,
              recipientPsid: event.psid,
              message: buildInboundReplyMessage({
                personalVoteUrl,
                brandName: opts.brandName,
              }),
            };
          }
        }

        return { type: "claimed" as const, linkResult, send };
      });

      if (outcome.type === "duplicate") {
        skipped += 1;
        continue;
      }
      claimed += 1;
      if (outcome.linkResult === "linked") linked += 1;
      if (outcome.send) pending.push(outcome.send);
    } catch (err) {
      txnFailed = true;
      logMeta("event transaction failed", err);
    }
  }

  if (canSend) {
    for (const job of pending) {
      const result = await sendPageMessage({
        pageId: job.pageId,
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
