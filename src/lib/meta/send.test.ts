import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildInboundReplyMessage,
  graphMessagesUrl,
  isWithinResponseWindow,
  MAX_CLOCK_SKEW_MS,
  META_GRAPH_VERSION,
  MESSAGING_WINDOW_MS,
  sendPageMessage,
} from "./send";

describe("buildInboundReplyMessage", () => {
  it("includes disclosure and a button for a linked personal URL", () => {
    const msg = buildInboundReplyMessage({
      personalVoteUrl: "https://quorum.family/p/tok",
      brandName: "Quorum",
    });
    assert.ok("attachment" in msg);
    assert.match(msg.attachment.payload.text, /I'm the Quorum bot/);
    assert.equal(msg.attachment.payload.buttons[0]?.url, "https://quorum.family/p/tok");
  });

  it("asks for Messenger opt-in from organizer when unlinked — not a /p/ URL", () => {
    const msg = buildInboundReplyMessage({ personalVoteUrl: null, brandName: "Quorum" });
    assert.ok("text" in msg);
    assert.match(msg.text, /I'm the Quorum bot/);
    assert.match(msg.text, /Messenger opt-in/i);
    assert.ok(!msg.text.includes("/p/"));
    assert.ok(!/personal voting link/i.test(msg.text));
  });
});

describe("isWithinResponseWindow", () => {
  const now = Date.parse("2026-11-28T12:00:00Z");

  it("allows just inside the 24h window", () => {
    assert.equal(isWithinResponseWindow(now - (MESSAGING_WINDOW_MS - 1), now), true);
  });

  it("rejects exactly 24h", () => {
    assert.equal(isWithinResponseWindow(now - MESSAGING_WINDOW_MS, now), false);
  });

  it("rejects just over 24h", () => {
    assert.equal(isWithinResponseWindow(now - (MESSAGING_WINDOW_MS + 1), now), false);
  });

  it("fails closed on missing or invalid timestamps", () => {
    assert.equal(isWithinResponseWindow(undefined, now), false);
    assert.equal(isWithinResponseWindow(null, now), false);
    assert.equal(isWithinResponseWindow(0, now), false);
    assert.equal(isWithinResponseWindow(-1, now), false);
    assert.equal(isWithinResponseWindow(Number.NaN, now), false);
    assert.equal(isWithinResponseWindow(now - 1, Number.NaN), false);
  });

  it("allows inbound timestamps exactly at the future skew limit", () => {
    assert.equal(isWithinResponseWindow(now + MAX_CLOCK_SKEW_MS, now), true);
  });

  it("rejects inbound timestamps just over the future skew limit", () => {
    assert.equal(isWithinResponseWindow(now + MAX_CLOCK_SKEW_MS + 1, now), false);
  });
});

describe("graphMessagesUrl / META_GRAPH_VERSION", () => {
  it("uses the single exported Graph version constant", () => {
    assert.equal(META_GRAPH_VERSION, "v27.0");
    assert.equal(graphMessagesUrl("PAGE1"), `https://graph.facebook.com/${META_GRAPH_VERSION}/PAGE1/messages`);
    assert.match(graphMessagesUrl("PAGE1"), /graph\.facebook\.com\/v27\.0\/PAGE1\/messages/);
  });
});

describe("sendPageMessage", () => {
  it("POSTs RESPONSE with the correct payload once", async () => {
    const calls: Array<{ url: string; init: RequestInit }> = [];
    const fetchImpl: typeof fetch = async (url, init) => {
      calls.push({ url: String(url), init: init ?? {} });
      return new Response("{}", { status: 200 });
    };
    const message = buildInboundReplyMessage({ personalVoteUrl: null, brandName: "Quorum" });
    const result = await sendPageMessage({
      pageId: "PAGE1",
      pageToken: "page-token",
      recipientPsid: "PSID1",
      message,
      fetchImpl,
    });
    assert.equal(result, "sent");
    assert.equal(calls.length, 1);
    assert.equal(calls[0]!.url, `https://graph.facebook.com/${META_GRAPH_VERSION}/PAGE1/messages`);
    const body = JSON.parse(String(calls[0]!.init.body));
    assert.equal(body.messaging_type, "RESPONSE");
    assert.equal(body.recipient.id, "PSID1");
    assert.equal(calls[0]!.init.headers && (calls[0]!.init.headers as Record<string, string>).Authorization, "Bearer page-token");
  });

  it("returns failed without throwing when Graph errors", async () => {
    const fetchImpl: typeof fetch = async () => new Response("nope", { status: 500 });
    const result = await sendPageMessage({
      pageId: "PAGE1",
      pageToken: "page-token",
      recipientPsid: "PSID1",
      message: { text: "hi" },
      fetchImpl,
    });
    assert.equal(result, "failed");
  });
});
