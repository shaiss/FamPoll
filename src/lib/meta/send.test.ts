import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildInboundReplyMessage, sendPageMessage } from "./send";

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
    assert.match(calls[0]!.url, /graph\.facebook\.com\/v21\.0\/PAGE1\/messages/);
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
