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
};

type RawEntry = {
  id?: string;
  messaging?: RawMessaging[];
};

type RawPayload = {
  object?: string;
  entry?: RawEntry[];
};

function hashEventKey(psid: string, timestamp: number, kind: string): string {
  return createHash("sha256").update(`${psid}|${timestamp}|${kind}`).digest("hex");
}

export function eventKeyForMessaging(args: {
  kind: MetaMessagingKind;
  psid: string;
  timestamp: number;
  mid?: string | null;
}): string {
  if (args.kind === "message" && args.mid) return `mid:${args.mid}`;
  return `h:${hashEventKey(args.psid, args.timestamp, args.kind)}`;
}

function kindOf(m: RawMessaging): MetaMessagingKind {
  if (m.message) return "message";
  if (m.postback) return "postback";
  if (m.optin) return "optin";
  if (m.referral) return "referral";
  return "other";
}

function refOf(m: RawMessaging, kind: MetaMessagingKind): string | null {
  if (kind === "optin" && m.optin?.ref) return m.optin.ref;
  if (kind === "referral" && m.referral?.ref) return m.referral.ref;
  if (kind === "postback") {
    if (m.postback?.referral?.ref) return m.postback.referral.ref;
    // Some flows put the ref in the postback payload itself.
    if (m.postback?.payload?.startsWith("v1.")) return m.postback.payload;
  }
  return null;
}

/**
 * Parse a Meta Page webhook body into normalized messaging events. Ignores
 * non-page objects and echo messages. Never copies message text into the result.
 */
export function parsePageMessagingEvents(body: unknown): NormalizedMessagingEvent[] {
  if (!body || typeof body !== "object") return [];
  const payload = body as RawPayload;
  if (payload.object !== "page" || !Array.isArray(payload.entry)) return [];

  const out: NormalizedMessagingEvent[] = [];
  for (const entry of payload.entry) {
    const pageId = entry.id;
    if (!pageId || !Array.isArray(entry.messaging)) continue;
    for (const m of entry.messaging) {
      const psid = m.sender?.id;
      if (!psid) continue;
      // Page echoes of our own sends — none in this no-send scaffold, but skip anyway.
      if (m.message?.is_echo) continue;
      const kind = kindOf(m);
      const timestamp = typeof m.timestamp === "number" ? m.timestamp : 0;
      const mid = m.message?.mid ?? null;
      out.push({
        pageId,
        psid,
        kind,
        eventKey: eventKeyForMessaging({ kind, psid, timestamp, mid }),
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
