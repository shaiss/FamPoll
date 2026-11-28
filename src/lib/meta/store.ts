import { and, eq, gt, isNotNull } from "drizzle-orm";
import { getDb, schema, type Db } from "@/lib/db";
import { newId } from "@/lib/ids";
import { personalVoteUrl, storedPersonalLinkToken } from "@/lib/nudge";
import type { NormalizedMessagingEvent } from "./events";
import { verifyMessengerRefToken } from "./ref-token";
import { OUTBOUND_THROTTLE_MS } from "./send";

type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];
type DbLike = Db | Tx;

export type LinkSeatResult = "linked" | "rejected" | "exists";

/**
 * Persistence surface for webhook claim / link / outbound marking.
 * Drizzle-backed in production; an in-memory impl is used in unit tests.
 */
export type WebhookEventStore = {
  withTransaction<T>(fn: (store: WebhookEventStore) => Promise<T>): Promise<T>;
  claimEvent(event: Pick<NormalizedMessagingEvent, "eventKey" | "pageId" | "psid" | "kind">): Promise<boolean>;
  linkSeat(args: {
    pageId: string;
    psid: string;
    ref: string;
    refSecret: string | null | undefined;
    now?: number;
  }): Promise<LinkSeatResult>;
  /** Mark this claimed event as committed to an outbound reply. */
  markOutbound(eventKey: string, at: Date): Promise<void>;
  hasRecentOutbound(pageId: string, psid: string, now: Date): Promise<boolean>;
  /** Absolute `/p/<token>` for a linked live named seat, else null. */
  resolvePersonalVoteUrl(pageId: string, psid: string, appBase: string): Promise<string | null>;
};

export function createDrizzleWebhookStore(db: Db = getDb()): WebhookEventStore {
  const make = (conn: DbLike): WebhookEventStore => ({
    withTransaction: async (fn) => {
      if ("transaction" in conn && typeof conn.transaction === "function") {
        return (conn as Db).transaction((tx) => fn(make(tx)));
      }
      return fn(make(conn));
    },
    claimEvent: async (event) => {
      const rows = await conn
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
    },
    linkSeat: async (args) => {
      const payload = verifyMessengerRefToken(args.ref, args.refSecret, { now: args.now });
      if (!payload) return "rejected";
      const rows = await conn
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
      const byNonce = await conn
        .select({ id: schema.messengerLinks.id })
        .from(schema.messengerLinks)
        .where(eq(schema.messengerLinks.refNonce, payload.nonce))
        .limit(1);
      if (byNonce.length > 0) return "rejected";
      return "exists";
    },
    markOutbound: async (eventKey, at) => {
      await conn
        .update(schema.metaWebhookEvents)
        .set({ outboundAt: at })
        .where(eq(schema.metaWebhookEvents.eventKey, eventKey));
    },
    hasRecentOutbound: async (pageId, psid, now) => {
      const since = new Date(now.getTime() - OUTBOUND_THROTTLE_MS);
      const rows = await conn
        .select({ id: schema.metaWebhookEvents.id })
        .from(schema.metaWebhookEvents)
        .where(
          and(
            eq(schema.metaWebhookEvents.pageId, pageId),
            eq(schema.metaWebhookEvents.psid, psid),
            isNotNull(schema.metaWebhookEvents.outboundAt),
            gt(schema.metaWebhookEvents.outboundAt, since),
          ),
        )
        .limit(1);
      return rows.length > 0;
    },
    resolvePersonalVoteUrl: async (pageId, psid, appBase) => {
      const rows = await conn
        .select({
          personalLinkToken: schema.members.personalLinkToken,
          linkSeat: schema.members.linkSeat,
          userId: schema.members.userId,
          managedByUserId: schema.members.managedByUserId,
          namedSeatsEnabled: schema.families.namedSeatsEnabled,
        })
        .from(schema.messengerLinks)
        .innerJoin(schema.members, eq(schema.members.id, schema.messengerLinks.memberId))
        .innerJoin(schema.families, eq(schema.families.id, schema.members.familyId))
        .where(and(eq(schema.messengerLinks.psid, psid), eq(schema.messengerLinks.pageId, pageId)))
        .limit(1);
      const row = rows[0];
      if (!row) return null;
      const isLiveLinkSeat = row.linkSeat && row.userId === null && row.managedByUserId === null;
      const token = storedPersonalLinkToken(row.personalLinkToken, {
        includePersonalLinks: true,
        namedSeatsEnabled: row.namedSeatsEnabled,
        isLiveLinkSeat,
      });
      return token ? personalVoteUrl(appBase, token) : null;
    },
  });

  return make(db);
}

/** In-memory store for unit tests (claim / link / replay / rebind / outbound). */
export function createMemoryWebhookStore(): WebhookEventStore & {
  events: Map<string, { pageId: string; psid: string; kind: string; outboundAt: Date | null }>;
  links: Map<string, { memberId: string; psid: string; pageId: string; refNonce: string }>;
  seatTokens: Map<string, { token: string; namedSeatsEnabled: boolean; linkSeat: boolean }>;
} {
  const events = new Map<string, { pageId: string; psid: string; kind: string; outboundAt: Date | null }>();
  const links = new Map<string, { memberId: string; psid: string; pageId: string; refNonce: string }>();
  const seatTokens = new Map<string, { token: string; namedSeatsEnabled: boolean; linkSeat: boolean }>();
  const nonces = new Set<string>();

  const store: WebhookEventStore & {
    events: typeof events;
    links: typeof links;
    seatTokens: typeof seatTokens;
  } = {
    events,
    links,
    seatTokens,
    withTransaction: async (fn) => {
      // Snapshot so a thrown callback rolls back like a real DB transaction.
      const eventsSnap = new Map(
        [...events.entries()].map(([k, v]) => [k, { ...v, outboundAt: v.outboundAt ? new Date(v.outboundAt) : null }]),
      );
      const linksSnap = new Map([...links.entries()].map(([k, v]) => [k, { ...v }]));
      const noncesSnap = new Set(nonces);
      try {
        return await fn(store);
      } catch (err) {
        events.clear();
        for (const [k, v] of eventsSnap) events.set(k, v);
        links.clear();
        for (const [k, v] of linksSnap) links.set(k, v);
        nonces.clear();
        for (const n of noncesSnap) nonces.add(n);
        throw err;
      }
    },
    claimEvent: async (event) => {
      if (events.has(event.eventKey)) return false;
      events.set(event.eventKey, {
        pageId: event.pageId,
        psid: event.psid,
        kind: event.kind,
        outboundAt: null,
      });
      return true;
    },
    linkSeat: async (args) => {
      const payload = verifyMessengerRefToken(args.ref, args.refSecret, { now: args.now });
      if (!payload) return "rejected";
      if (nonces.has(payload.nonce)) return "rejected";
      const psidKey = `${args.pageId}|${args.psid}`;
      const memberKey = `${args.pageId}|${payload.memberId}`;
      for (const link of links.values()) {
        if (`${link.pageId}|${link.psid}` === psidKey || `${link.pageId}|${link.memberId}` === memberKey) {
          return "exists";
        }
      }
      nonces.add(payload.nonce);
      links.set(psidKey, {
        memberId: payload.memberId,
        psid: args.psid,
        pageId: args.pageId,
        refNonce: payload.nonce,
      });
      return "linked";
    },
    markOutbound: async (eventKey, at) => {
      const row = events.get(eventKey);
      if (row) row.outboundAt = at;
    },
    hasRecentOutbound: async (pageId, psid, now) => {
      const since = now.getTime() - OUTBOUND_THROTTLE_MS;
      for (const row of events.values()) {
        if (row.pageId === pageId && row.psid === psid && row.outboundAt && row.outboundAt.getTime() > since) {
          return true;
        }
      }
      return false;
    },
    resolvePersonalVoteUrl: async (pageId, psid, appBase) => {
      const link = links.get(`${pageId}|${psid}`);
      if (!link) return null;
      const seat = seatTokens.get(link.memberId);
      if (!seat) return null;
      const token = storedPersonalLinkToken(seat.token, {
        includePersonalLinks: true,
        namedSeatsEnabled: seat.namedSeatsEnabled,
        isLiveLinkSeat: seat.linkSeat,
      });
      return token ? personalVoteUrl(appBase, token) : null;
    },
  };
  return store;
}
