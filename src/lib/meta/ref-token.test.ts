import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildMessengerOptInUrl,
  createMessengerRefToken,
  isSafeMemberId,
  verifyMessengerRefToken,
} from "./ref-token";

const SECRET = "meta-ref-secret-for-tests";
const NOW = Date.parse("2026-11-28T12:00:00Z");

describe("messenger ref tokens", () => {
  it("round-trips a valid Meta-safe token", () => {
    const token = createMessengerRefToken("seatabc", SECRET, { now: NOW, nonce: "aabbccdd" });
    assert.match(token, /^[0-9A-Za-z_=-]+$/);
    assert.ok(!token.includes("."));
    const payload = verifyMessengerRefToken(token, SECRET, { now: NOW });
    assert.ok(payload);
    assert.equal(payload.memberId, "seatabc");
    assert.equal(payload.nonce, "aabbccdd");
    assert.ok(payload.exp > Math.floor(NOW / 1000));
  });

  it("rejects an expired token", () => {
    const token = createMessengerRefToken("seatabc", SECRET, {
      now: NOW,
      ttlMs: 60_000,
      nonce: "aabb0002",
    });
    const later = NOW + 120_000;
    assert.equal(verifyMessengerRefToken(token, SECRET, { now: later }), null);
  });

  it("rejects a tampered token", () => {
    const token = createMessengerRefToken("seatabc", SECRET, { now: NOW, nonce: "aabb0003" });
    const parts = token.split("-");
    parts[1] = "seatother";
    assert.equal(verifyMessengerRefToken(parts.join("-"), SECRET, { now: NOW }), null);
    parts[1] = "seatabc";
    parts[4] = parts[4]!.replace(/0/g, "1");
    assert.equal(verifyMessengerRefToken(parts.join("-"), SECRET, { now: NOW }), null);
  });

  it("rejects missing secret or empty token", () => {
    const token = createMessengerRefToken("seatabc", SECRET, { now: NOW, nonce: "aabb0004" });
    assert.equal(verifyMessengerRefToken(token, "", { now: NOW }), null);
    assert.equal(verifyMessengerRefToken(token, null, { now: NOW }), null);
    assert.equal(verifyMessengerRefToken("", SECRET, { now: NOW }), null);
    assert.equal(verifyMessengerRefToken(null, SECRET, { now: NOW }), null);
  });

  it("builds an m.me URL with the signed ref", () => {
    const { url, token, exp } = buildMessengerOptInUrl({
      pageHandle: "QuorumFamily",
      memberId: "seatxyz",
      secret: SECRET,
      now: NOW,
    });
    assert.match(url, /^https:\/\/m\.me\/QuorumFamily\?ref=/);
    assert.ok(url.includes(encodeURIComponent(token)));
    assert.ok(verifyMessengerRefToken(token, SECRET, { now: NOW }));
    assert.ok(exp > Math.floor(NOW / 1000));
  });

  it("isSafeMemberId matches newId alphabet with length cap 14", () => {
    assert.equal(isSafeMemberId("seatabc"), true);
    assert.equal(isSafeMemberId("0123456789abcd"), true); // 14 chars, alphabet-safe
    assert.equal(isSafeMemberId("seat-abc"), false);
    assert.equal(isSafeMemberId("seat_abc"), false);
    assert.equal(isSafeMemberId("SeatAbc"), false);
    assert.equal(isSafeMemberId("seatlo"), false); // l and o excluded
    assert.equal(isSafeMemberId("hello"), false); // l
    assert.equal(isSafeMemberId("photo"), false); // o
    assert.equal(isSafeMemberId("0123456789abcde"), false); // length 15
    assert.equal(isSafeMemberId(""), false);
    assert.throws(() => createMessengerRefToken("seat-abc", SECRET, { now: NOW, nonce: "aa" }));
    assert.equal(verifyMessengerRefToken("v1-seat_abc-1-aa-bb", SECRET, { now: NOW }), null);
  });
});
