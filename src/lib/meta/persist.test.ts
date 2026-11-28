import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createMessengerRefToken } from "./ref-token";
import { pageIdsEqual, processMessagingEvents } from "./persist";
import { META_GRAPH_VERSION, MESSAGING_WINDOW_MS } from "./send";
import { createMemoryWebhookStore } from "./store";
import type { NormalizedMessagingEvent } from "./events";

const SECRET = "ref-secret";
const NOW = Date.parse("2026-11-28T12:00:00Z");
const PAGE = "PAGE1";

function msg(partial: Partial<NormalizedMessagingEvent> & Pick<NormalizedMessagingEvent, "eventKey" | "psid">): NormalizedMessagingEvent {
  return {
    pageId: PAGE,
    kind: "message",
    ref: null,
    timestamp: NOW - 1_000,
    ...partial,
  };
}

const baseOpts = { refSecret: SECRET, now: NOW, pageIdEnv: PAGE };

describe("processMessagingEvents (memory store)", () => {
  it("claims once; duplicate is a no-op", async () => {
    const store = createMemoryWebhookStore();
    const event = msg({ eventKey: "mid:1", psid: "U1" });
    const first = await processMessagingEvents([event], { ...baseOpts, store, pageToken: "" });
    assert.equal(first.claimed, 1);
    assert.equal(first.skipped, 0);
    const second = await processMessagingEvents([event], { ...baseOpts, store, pageToken: "" });
    assert.equal(second.claimed, 0);
    assert.equal(second.skipped, 1);
  });

  it("links a valid ref and rejects replay of the same nonce", async () => {
    const store = createMemoryWebhookStore();
    const token = createMessengerRefToken("seat1", SECRET, { now: NOW, nonce: "deadbeefcafebabe" });
    const optin: NormalizedMessagingEvent = {
      pageId: PAGE,
      psid: "U2",
      kind: "optin",
      eventKey: "h:abc",
      ref: token,
      timestamp: 2000,
    };
    const linked = await processMessagingEvents([optin], { ...baseOpts, store });
    assert.equal(linked.linked, 1);

    const replay: NormalizedMessagingEvent = {
      ...optin,
      eventKey: "h:def",
      psid: "U3",
    };
    const again = await processMessagingEvents([replay], { ...baseOpts, store });
    assert.equal(again.claimed, 1);
    assert.equal(again.linked, 0);
  });

  it("sends RESPONSE once for a linked seat; not on duplicate or missing token", async () => {
    const store = createMemoryWebhookStore();
    const token = createMessengerRefToken("seat1", SECRET, { now: NOW, nonce: "1111222233334444" });
    store.seatTokens.set("seat1", { token: "p-tok", namedSeatsEnabled: true, linkSeat: true });
    await processMessagingEvents(
      [
        {
          pageId: PAGE,
          psid: "U9",
          kind: "optin",
          eventKey: "h:link",
          ref: token,
          timestamp: 1,
        },
      ],
      { ...baseOpts, store },
    );

    const calls: Array<{ url: string; body: unknown }> = [];
    const fetchImpl: typeof fetch = async (url, init) => {
      calls.push({ url: String(url), body: JSON.parse(String(init?.body)) });
      return new Response("{}", { status: 200 });
    };

    const event = msg({ eventKey: "mid:send1", psid: "U9" });
    const sent = await processMessagingEvents([event], {
      ...baseOpts,
      store,
      pageToken: "PAGE_TOKEN",
      appBase: "https://quorum.family",
      brandName: "Quorum",
      fetchImpl,
    });
    assert.equal(sent.replied, 1);
    assert.equal(calls.length, 1);
    assert.equal(calls[0]!.url, `https://graph.facebook.com/${META_GRAPH_VERSION}/${PAGE}/messages`);
    const body = calls[0]!.body as { messaging_type: string; message: { attachment?: { payload: { buttons: { url: string }[] } } } };
    assert.equal(body.messaging_type, "RESPONSE");
    assert.equal(body.message.attachment?.payload.buttons[0]?.url, "https://quorum.family/p/p-tok");

    const dup = await processMessagingEvents([event], {
      ...baseOpts,
      store,
      pageToken: "PAGE_TOKEN",
      fetchImpl,
    });
    assert.equal(dup.skipped, 1);
    assert.equal(dup.replied, 0);
    assert.equal(calls.length, 1);

    const noToken = await processMessagingEvents([msg({ eventKey: "mid:send2", psid: "U9" })], {
      ...baseOpts,
      store,
      now: NOW + 60_000,
      pageToken: "",
      fetchImpl,
    });
    assert.equal(noToken.claimed, 1);
    assert.equal(noToken.replied, 0);
    assert.equal(calls.length, 1);
  });

  it("skips a foreign entry.id with no claim, link, or send", async () => {
    const store = createMemoryWebhookStore();
    const calls: string[] = [];
    const fetchImpl: typeof fetch = async (url) => {
      calls.push(String(url));
      return new Response("{}", { status: 200 });
    };
    const foreign = msg({ eventKey: "mid:foreign", psid: "U1", pageId: "OTHER_PAGE" });
    const result = await processMessagingEvents([foreign], {
      ...baseOpts,
      store,
      pageToken: "PAGE_TOKEN",
      fetchImpl,
    });
    assert.equal(result.claimed, 0);
    assert.equal(result.linked, 0);
    assert.equal(result.replied, 0);
    assert.equal(result.skipped, 1);
    assert.equal(store.events.size, 0);
    assert.equal(store.links.size, 0);
    assert.equal(calls.length, 0);
  });

  it("does not send when META_PAGE_ID is missing", async () => {
    const store = createMemoryWebhookStore();
    const calls: string[] = [];
    const fetchImpl: typeof fetch = async (url) => {
      calls.push(String(url));
      return new Response("{}", { status: 200 });
    };
    const result = await processMessagingEvents([msg({ eventKey: "mid:nopage", psid: "U1" })], {
      refSecret: SECRET,
      store,
      now: NOW,
      pageToken: "PAGE_TOKEN",
      pageIdEnv: "",
      fetchImpl,
    });
    assert.equal(result.claimed, 0);
    assert.equal(result.replied, 0);
    assert.equal(store.events.size, 0);
    assert.equal(calls.length, 0);
  });

  it("POSTs send to the env page id, not a mismatched entry id", async () => {
    const store = createMemoryWebhookStore();
    const urls: string[] = [];
    const fetchImpl: typeof fetch = async (url) => {
      urls.push(String(url));
      return new Response("{}", { status: 200 });
    };
    await processMessagingEvents([msg({ eventKey: "mid:envpage", psid: "U1" })], {
      ...baseOpts,
      store,
      pageToken: "PAGE_TOKEN",
      pageIdEnv: "ENV_PAGE_ID",
      // event.pageId is PAGE1 — foreign relative to ENV_PAGE_ID, so first assert skip;
      fetchImpl,
    });
    // With mismatched event.pageId vs pageIdEnv, nothing sends.
    assert.equal(urls.length, 0);

    const matched = msg({ eventKey: "mid:envpage2", psid: "U1", pageId: "ENV_PAGE_ID" });
    await processMessagingEvents([matched], {
      ...baseOpts,
      store,
      pageToken: "PAGE_TOKEN",
      pageIdEnv: "ENV_PAGE_ID",
      fetchImpl,
    });
    assert.equal(urls.length, 1);
    assert.equal(urls[0], `https://graph.facebook.com/${META_GRAPH_VERSION}/ENV_PAGE_ID/messages`);
  });

  it("sends unlinked disclosure text without a /p button", async () => {
    const store = createMemoryWebhookStore();
    const calls: unknown[] = [];
    const fetchImpl: typeof fetch = async (_url, init) => {
      calls.push(JSON.parse(String(init?.body)));
      return new Response("{}", { status: 200 });
    };
    await processMessagingEvents([msg({ eventKey: "mid:ul", psid: "UNLINKED" })], {
      ...baseOpts,
      store,
      pageToken: "PAGE_TOKEN",
      brandName: "Quorum",
      fetchImpl,
    });
    assert.equal(calls.length, 1);
    const body = calls[0] as { message: { text?: string } };
    assert.match(body.message.text ?? "", /I'm the Quorum bot/);
    assert.match(body.message.text ?? "", /Messenger opt-in/i);
    assert.ok(!(body.message.text ?? "").includes("/p/"));
  });

  it("does not send when the store marks a transaction failure path via thrown claim", async () => {
    const store = createMemoryWebhookStore();
    const boom = Object.assign(store, {
      withTransaction: async () => {
        throw new Error("db down");
      },
    });
    const result = await processMessagingEvents([msg({ eventKey: "mid:x", psid: "U" })], {
      ...baseOpts,
      store: boom,
      pageToken: "PAGE_TOKEN",
    });
    assert.equal(result.txnFailed, true);
    assert.equal(result.replied, 0);
  });

  it("rolls back a claim when the transaction throws after claiming", async () => {
    const store = createMemoryWebhookStore();
    const originalClaim = store.claimEvent.bind(store);
    let boomOnce = true;
    store.claimEvent = async (event) => {
      const ok = await originalClaim(event);
      if (boomOnce) {
        boomOnce = false;
        throw new Error("link failed after claim");
      }
      return ok;
    };
    const event = msg({ eventKey: "mid:rollback", psid: "U1" });
    const failed = await processMessagingEvents([event], {
      ...baseOpts,
      store,
      pageToken: "PAGE_TOKEN",
    });
    assert.equal(failed.txnFailed, true);
    assert.equal(store.events.has("mid:rollback"), false);

    const retried = await processMessagingEvents([event], {
      ...baseOpts,
      store,
      pageToken: "",
    });
    assert.equal(retried.claimed, 1);
    assert.equal(store.events.has("mid:rollback"), true);
  });

  it("sends when inbound timestamp is just inside the 24h window", async () => {
    const store = createMemoryWebhookStore();
    const calls: string[] = [];
    const fetchImpl: typeof fetch = async (url) => {
      calls.push(String(url));
      return new Response("{}", { status: 200 });
    };
    const result = await processMessagingEvents(
      [msg({ eventKey: "mid:win-in", psid: "U1", timestamp: NOW - (MESSAGING_WINDOW_MS - 1) })],
      { ...baseOpts, store, pageToken: "PAGE_TOKEN", fetchImpl },
    );
    assert.equal(result.replied, 1);
    assert.equal(result.skipped, 0);
    assert.equal(calls.length, 1);
  });

  it("skips send at exactly 24h and just over, without Graph call", async () => {
    const store = createMemoryWebhookStore();
    const calls: string[] = [];
    const fetchImpl: typeof fetch = async (url) => {
      calls.push(String(url));
      return new Response("{}", { status: 200 });
    };
    const exact = await processMessagingEvents(
      [msg({ eventKey: "mid:win-eq", psid: "U1", timestamp: NOW - MESSAGING_WINDOW_MS })],
      { ...baseOpts, store, pageToken: "PAGE_TOKEN", fetchImpl },
    );
    assert.equal(exact.claimed, 0);
    assert.equal(exact.replied, 0);
    assert.equal(exact.skipped, 1);
    assert.equal(calls.length, 0);
    assert.equal(store.events.get("mid:win-eq")?.outboundAt, null);

    const over = await processMessagingEvents(
      [msg({ eventKey: "mid:win-over", psid: "U2", timestamp: NOW - (MESSAGING_WINDOW_MS + 1) })],
      { ...baseOpts, store, pageToken: "PAGE_TOKEN", fetchImpl },
    );
    assert.equal(over.claimed, 0);
    assert.equal(over.replied, 0);
    assert.equal(over.skipped, 1);
    assert.equal(calls.length, 0);
  });

  it("fails closed and skips send when inbound timestamp is missing/invalid", async () => {
    const store = createMemoryWebhookStore();
    const calls: string[] = [];
    const fetchImpl: typeof fetch = async (url) => {
      calls.push(String(url));
      return new Response("{}", { status: 200 });
    };
    const result = await processMessagingEvents(
      [msg({ eventKey: "mid:win-bad", psid: "U1", timestamp: 0 })],
      { ...baseOpts, store, pageToken: "PAGE_TOKEN", fetchImpl },
    );
    assert.equal(result.claimed, 0);
    assert.equal(result.replied, 0);
    assert.equal(result.skipped, 1);
    assert.equal(calls.length, 0);
  });

  it("pageIdsEqual is length-checked and equal for matching ids", () => {
    assert.equal(pageIdsEqual("PAGE1", "PAGE1"), true);
    assert.equal(pageIdsEqual("PAGE1", "PAGE2"), false);
    assert.equal(pageIdsEqual("PAGE1", "PAGE10"), false);
  });

  it("does not reserve outbound when the window expires between claim and the post-claim check", async () => {
    const store = createMemoryWebhookStore();
    const inboundAt = NOW - (MESSAGING_WINDOW_MS - 1); // inside window at batch start
    let clockMs = NOW;
    const originalClaim = store.claimEvent.bind(store);
    store.claimEvent = async (event) => {
      const ok = await originalClaim(event);
      // Advance past the 24h window after claim, before the early window check.
      clockMs = inboundAt + MESSAGING_WINDOW_MS;
      return ok;
    };

    const calls: string[] = [];
    const fetchImpl: typeof fetch = async (url) => {
      calls.push(String(url));
      return new Response("{}", { status: 200 });
    };

    const expired = await processMessagingEvents(
      [msg({ eventKey: "mid:win-race", psid: "U-RACE", timestamp: inboundAt })],
      {
        refSecret: SECRET,
        pageIdEnv: PAGE,
        store,
        pageToken: "PAGE_TOKEN",
        fetchImpl,
        get now() {
          return clockMs;
        },
      },
    );
    assert.equal(expired.claimed, 0);
    assert.equal(expired.replied, 0);
    assert.equal(expired.skipped, 1);
    assert.equal(calls.length, 0);
    assert.equal(store.events.get("mid:win-race")?.outboundAt, null);

    // Same PSID, fresh inbound still inside the (advanced) window — must not be
    // wrongly suppressed by a stale throttle reservation from the expired event.
    clockMs = inboundAt + MESSAGING_WINDOW_MS + 1_000;
    const followUpInbound = clockMs - 1_000;
    const followUp = await processMessagingEvents(
      [msg({ eventKey: "mid:win-race-2", psid: "U-RACE", timestamp: followUpInbound })],
      {
        refSecret: SECRET,
        pageIdEnv: PAGE,
        store,
        pageToken: "PAGE_TOKEN",
        fetchImpl,
        get now() {
          return clockMs;
        },
      },
    );
    assert.equal(followUp.claimed, 1);
    assert.equal(followUp.replied, 1);
    assert.equal(followUp.skipped, 0);
    assert.equal(calls.length, 1);
    assert.ok(store.events.get("mid:win-race-2")?.outboundAt);
  });

  it("skips Graph send when the window expires between markOutbound and the pre-send recheck", async () => {
    const store = createMemoryWebhookStore();
    const inboundAt = NOW - (MESSAGING_WINDOW_MS - 1);
    let clockMs = NOW;
    let marks = 0;
    const originalMark = store.markOutbound.bind(store);
    store.markOutbound = async (eventKey, at) => {
      await originalMark(eventKey, at);
      marks += 1;
      // After both events are reserved, expire the window before Graph send.
      if (marks === 2) {
        clockMs = inboundAt + MESSAGING_WINDOW_MS;
      }
    };

    const calls: string[] = [];
    const fetchImpl: typeof fetch = async (url) => {
      calls.push(String(url));
      return new Response("{}", { status: 200 });
    };

    const result = await processMessagingEvents(
      [
        msg({ eventKey: "mid:presend-a", psid: "U-A", timestamp: inboundAt }),
        msg({ eventKey: "mid:presend-b", psid: "U-B", timestamp: inboundAt }),
      ],
      {
        refSecret: SECRET,
        pageIdEnv: PAGE,
        store,
        pageToken: "PAGE_TOKEN",
        fetchImpl,
        get now() {
          return clockMs;
        },
      },
    );

    assert.equal(marks, 2);
    assert.equal(calls.length, 0);
    assert.equal(result.replied, 0);
    assert.equal(result.claimed, 0);
    assert.equal(result.skipped, 2);
  });
});
