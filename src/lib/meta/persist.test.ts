import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createMessengerRefToken } from "./ref-token";
import { processMessagingEvents } from "./persist";
import { createMemoryWebhookStore } from "./store";
import type { NormalizedMessagingEvent } from "./events";

const SECRET = "ref-secret";
const NOW = Date.parse("2026-11-28T12:00:00Z");

function msg(partial: Partial<NormalizedMessagingEvent> & Pick<NormalizedMessagingEvent, "eventKey" | "psid">): NormalizedMessagingEvent {
  return {
    pageId: "PAGE1",
    kind: "message",
    ref: null,
    timestamp: 1000,
    ...partial,
  };
}

describe("processMessagingEvents (memory store)", () => {
  it("claims once; duplicate is a no-op", async () => {
    const store = createMemoryWebhookStore();
    const event = msg({ eventKey: "mid:1", psid: "U1" });
    const first = await processMessagingEvents([event], { refSecret: SECRET, store, now: NOW, pageToken: "" });
    assert.equal(first.claimed, 1);
    assert.equal(first.skipped, 0);
    const second = await processMessagingEvents([event], { refSecret: SECRET, store, now: NOW, pageToken: "" });
    assert.equal(second.claimed, 0);
    assert.equal(second.skipped, 1);
  });

  it("links a valid ref and rejects replay of the same nonce", async () => {
    const store = createMemoryWebhookStore();
    const token = createMessengerRefToken("seat1", SECRET, { now: NOW, nonce: "deadbeefcafebabe" });
    const optin: NormalizedMessagingEvent = {
      pageId: "PAGE1",
      psid: "U2",
      kind: "optin",
      eventKey: "h:abc",
      ref: token,
      timestamp: 2000,
    };
    const linked = await processMessagingEvents([optin], { refSecret: SECRET, store, now: NOW });
    assert.equal(linked.linked, 1);

    const replay: NormalizedMessagingEvent = {
      ...optin,
      eventKey: "h:def",
      psid: "U3",
    };
    const again = await processMessagingEvents([replay], { refSecret: SECRET, store, now: NOW });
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
          pageId: "PAGE1",
          psid: "U9",
          kind: "optin",
          eventKey: "h:link",
          ref: token,
          timestamp: 1,
        },
      ],
      { refSecret: SECRET, store, now: NOW },
    );

    const calls: unknown[] = [];
    const fetchImpl: typeof fetch = async (_url, init) => {
      calls.push(JSON.parse(String(init?.body)));
      return new Response("{}", { status: 200 });
    };

    const event = msg({ eventKey: "mid:send1", psid: "U9" });
    const sent = await processMessagingEvents([event], {
      refSecret: SECRET,
      store,
      now: NOW,
      pageToken: "PAGE_TOKEN",
      appBase: "https://quorum.family",
      brandName: "Quorum",
      fetchImpl,
    });
    assert.equal(sent.replied, 1);
    assert.equal(calls.length, 1);
    const body = calls[0] as { messaging_type: string; message: { attachment?: { payload: { buttons: { url: string }[] } } } };
    assert.equal(body.messaging_type, "RESPONSE");
    assert.equal(body.message.attachment?.payload.buttons[0]?.url, "https://quorum.family/p/p-tok");

    const dup = await processMessagingEvents([event], {
      refSecret: SECRET,
      store,
      now: NOW,
      pageToken: "PAGE_TOKEN",
      fetchImpl,
    });
    assert.equal(dup.skipped, 1);
    assert.equal(dup.replied, 0);
    assert.equal(calls.length, 1);

    const noToken = await processMessagingEvents([msg({ eventKey: "mid:send2", psid: "U9" })], {
      refSecret: SECRET,
      store,
      now: NOW + 60_000,
      pageToken: "",
      fetchImpl,
    });
    assert.equal(noToken.claimed, 1);
    assert.equal(noToken.replied, 0);
    assert.equal(calls.length, 1);
  });

  it("sends unlinked disclosure text without a /p button", async () => {
    const store = createMemoryWebhookStore();
    const calls: unknown[] = [];
    const fetchImpl: typeof fetch = async (_url, init) => {
      calls.push(JSON.parse(String(init?.body)));
      return new Response("{}", { status: 200 });
    };
    await processMessagingEvents([msg({ eventKey: "mid:ul", psid: "UNLINKED" })], {
      refSecret: SECRET,
      store,
      now: NOW,
      pageToken: "PAGE_TOKEN",
      brandName: "Quorum",
      fetchImpl,
    });
    assert.equal(calls.length, 1);
    const body = calls[0] as { message: { text?: string } };
    assert.match(body.message.text ?? "", /I'm the Quorum bot/);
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
      refSecret: SECRET,
      store: boom,
      now: NOW,
      pageToken: "PAGE_TOKEN",
    });
    assert.equal(result.txnFailed, true);
    assert.equal(result.replied, 0);
  });
});
