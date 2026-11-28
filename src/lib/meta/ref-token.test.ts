import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildMessengerOptInUrl,
  createMessengerRefToken,
  verifyMessengerRefToken,
} from "./ref-token";

const SECRET = "meta-ref-secret-for-tests";
const NOW = Date.parse("2026-11-28T12:00:00Z");

describe("messenger ref tokens", () => {
  it("round-trips a valid token", () => {
    const token = createMessengerRefToken("seat_abc", SECRET, { now: NOW, nonce: "n1" });
    const payload = verifyMessengerRefToken(token, SECRET, { now: NOW });
    assert.ok(payload);
    assert.equal(payload.memberId, "seat_abc");
    assert.equal(payload.nonce, "n1");
    assert.ok(payload.exp > Math.floor(NOW / 1000));
  });

  it("rejects an expired token", () => {
    const token = createMessengerRefToken("seat_abc", SECRET, {
      now: NOW,
      ttlMs: 60_000,
      nonce: "n2",
    });
    const later = NOW + 120_000;
    assert.equal(verifyMessengerRefToken(token, SECRET, { now: later }), null);
  });

  it("rejects a tampered token", () => {
    const token = createMessengerRefToken("seat_abc", SECRET, { now: NOW, nonce: "n3" });
    const parts = token.split(".");
    parts[1] = "seat_other";
    assert.equal(verifyMessengerRefToken(parts.join("."), SECRET, { now: NOW }), null);
    parts[1] = "seat_abc";
    parts[4] = parts[4]!.replace(/.$/, parts[4]!.endsWith("a") ? "b" : "a");
    assert.equal(verifyMessengerRefToken(parts.join("."), SECRET, { now: NOW }), null);
  });

  it("rejects missing secret or empty token", () => {
    const token = createMessengerRefToken("seat_abc", SECRET, { now: NOW, nonce: "n4" });
    assert.equal(verifyMessengerRefToken(token, "", { now: NOW }), null);
    assert.equal(verifyMessengerRefToken(token, null, { now: NOW }), null);
    assert.equal(verifyMessengerRefToken("", SECRET, { now: NOW }), null);
    assert.equal(verifyMessengerRefToken(null, SECRET, { now: NOW }), null);
  });

  it("builds an m.me URL with the signed ref", () => {
    const { url, token, exp } = buildMessengerOptInUrl({
      pageHandle: "QuorumFamily",
      memberId: "seat_xyz",
      secret: SECRET,
      now: NOW,
    });
    assert.match(url, /^https:\/\/m\.me\/QuorumFamily\?ref=/);
    assert.ok(url.includes(encodeURIComponent(token)));
    assert.ok(verifyMessengerRefToken(token, SECRET, { now: NOW }));
    assert.ok(exp > Math.floor(NOW / 1000));
  });
});
