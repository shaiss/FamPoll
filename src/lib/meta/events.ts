import { createHash } from "node:crypto";

export type MetaMessagingKind = "message" | "postback" | "optin" | "referral" | "other";

/** Minimal fields we keep from a messaging event — no message text, no names. */
export type NormalizedMessagingEvent = {
  pageId: string;
  psid: string;
  kind: MetaMessagingKind;
  eventKey: string;
  /** Present on optin / postback / referral when the user arrived via an m.me ref. */
  ref: string | null;
  timestamp: number;
};

type RawMessaging = {
  sender?: { id?: string };
  recipient?: { id?: string };
  timestamp?: number;
  message?: { mid?: string; is_echo?: boolean };
  postback?: { payload?: string; referral?: { ref?: string } };
  optin?: { ref?: string; type?: string };
  referral?: { ref?: string; source?: string; type?: string };
  delivery?: unknown;
  read?: unknown;
};

type RawEntry = {
  id?: string;
  messaging?: RawMessaging[];
};

function hashEventKey(pageId: string, psid: string, timestamp: number, kind: string): string {
  return createHash("sha256").update(`${pageId}|${psid}|${timestamp}|${kind}`).digest("hex");
}

/**
 * Stable idempotency key. Messages require a mid. Other kinds require a real
 * timestamp. The hash fallback always includes page_id so keys cannot collide
 * across Pages. Returns null when no reliable key can be formed.
 */
export function eventKeyForMessaging(args: {
  kind: MetaMessagingKind;
  pageId: string;
  psid: string;
  timestamp: number;
  mid?: string | null;
}): string | null {
  if (!args.pageId || !args.psid) return null;
  if (args.kind === "message") {
    if (!args.mid) return null;
    return `mid:${args.mid}`;
  }
  if (!Number.isFinite(args.timestamp) || args.timestamp <= 0) return null;
  return `h:${hashEventKey(args.pageId, args.psid, args.timestamp, args.kind)}`;
}

function kindOf(m: RawMessaging): MetaMessagingKind | null {
  // Skip delivery/read receipts — no reply loop, nothing to claim.
  if (m.delivery !== undefined || m.read !== undefined) {
    if (!m.message && !m.postback && !m.optin && !m.referral) return null;
  }
  if (m.message) return "message";
  if (m.postback) return "postback";
  if (m.optin) return "optin";
  if (m.referral) return "referral";
  return null;
}

function refOf(m: RawMessaging, kind: MetaMessagingKind): string | null {
  if (kind === "optin" && typeof m.optin?.ref === "string") return m.optin.ref;
  if (kind === "referral" && typeof m.referral?.ref === "string") return m.referral.ref;
  if (kind === "postback") {
    if (typeof m.postback?.referral?.ref === "string") return m.postback.referral.ref;
    const payload = m.postback?.payload;
    // Meta-safe ref tokens start with `v1-`.
    if (typeof payload === "string" && payload.startsWith("v1-")) return payload;
  }
  return null;
}

function asObject(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

/**
 * Parse a Meta Page webhook body into normalized messaging events. Ignores
 * non-page objects, echoes, Page-self events, delivery/read, and events with
 * no reliable event_key. Never copies message text into the result.
 */
export function parsePageMessagingEvents(body: unknown): NormalizedMessagingEvent[] {
  const payload = asObject(body);
  if (!payload || payload.object !== "page" || !Array.isArray(payload.entry)) return [];

  const out: NormalizedMessagingEvent[] = [];
  for (const entryRaw of payload.entry) {
    const entry = asObject(entryRaw) as RawEntry | null;
    if (!entry) continue;
    const pageId = typeof entry.id === "string" ? entry.id : null;
    if (!pageId || !Array.isArray(entry.messaging)) continue;
    for (const item of entry.messaging) {
      const m = asObject(item) as RawMessaging | null;
      if (!m) continue;
      const psid = typeof m.sender?.id === "string" ? m.sender.id : null;
      if (!psid) continue;
      // No reply loop: skip echoes and events from the Page itself.
      if (m.message?.is_echo) continue;
      if (psid === pageId) continue;
      const kind = kindOf(m);
      if (!kind) continue;
      const timestamp = typeof m.timestamp === "number" && Number.isFinite(m.timestamp) ? m.timestamp : 0;
      const mid = typeof m.message?.mid === "string" ? m.message.mid : null;
      const eventKey = eventKeyForMessaging({ kind, pageId, psid, timestamp, mid });
      if (!eventKey) continue;
      out.push({
        pageId,
        psid,
        kind,
        eventKey,
        ref: refOf(m, kind),
        timestamp,
      });
    }
  }
  return out;
}

/**
 * In-memory dedupe helper for tests and for applying a batch before DB writes.
 * Returns only events whose keys were not already in `seen`, and adds them.
 */
export function takeUnseenEvents<T extends { eventKey: string }>(events: T[], seen: Set<string>): T[] {
  const fresh: T[] = [];
  for (const e of events) {
    if (seen.has(e.eventKey)) continue;
    seen.add(e.eventKey);
    fresh.push(e);
  }
  return fresh;
}
