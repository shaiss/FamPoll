import { lt } from "drizzle-orm";
import { getDb, schema, type Db } from "@/lib/db";
import type { NormalizedMessagingEvent } from "./events";
import { logMeta } from "./log";
import { buildInboundReplyMessage, sendPageMessage, type MessengerTextMessage, type MessengerButtonMessage } from "./send";
import { createDrizzleWebhookStore, type WebhookEventStore } from "./store";

export type ProcessMessagingOptions = {
  refSecret: string | null | undefined;
  pageToken?: string | null;
  /** Required configured Page id (`META_PAGE_ID`). Foreign entry.id values are skipped. */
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
 * Process normalized messaging events for the configured Page only.
 *
 * Requires `pageIdEnv` (`META_PAGE_ID`): if unset, does nothing (caller should
 * already have returned 200 after signature verify). Skips events whose
 * `pageId` (entry.id) does not match — static log, no IDs.
 *
 * Per matching event, in one DB transaction: claim → optional seat link → for
 * inbound `message` events, mark outbound. Send uses `/{META_PAGE_ID}/messages`
 * (env), never a foreign entry.id. `canSend` needs both page token and page id.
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
  const nowMs = opts.now ?? Date.now();
  const now = new Date(nowMs);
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
    if (event.pageId !== pageIdEnv) {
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
            now: nowMs,
          });
        }

        let send: PendingSend | null = null;
        if (event.kind === "message") {
          if (!canSend) {
            logMeta("page token unset; skip send");
          } else if (await tx.hasRecentOutbound(pageIdEnv, event.psid, now)) {
            // Throttled — claim stays, no outbound mark, no send.
          } else {
            // Reservation time = commit time (not batch request-start `now`).
            await tx.markOutbound(event.eventKey, new Date());
            const personalVoteUrl = await tx.resolvePersonalVoteUrl(pageIdEnv, event.psid, appBase);
            send = {
              pageId: pageIdEnv,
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
