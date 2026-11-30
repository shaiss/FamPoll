import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { mintMessengerOptInLink } from "./mint-opt-in";
import { DEFAULT_REF_TTL_MS, verifyMessengerRefToken } from "./ref-token";

const SECRET = "meta-ref-secret-for-mint-tests";
const PAGE = "QuorumFamily";
const NOW = Date.parse("2026-11-28T12:00:00Z");
const FAMILY = "famaaaaaaaaaaa";
const SEAT = "seatbbbbbbbbbb";
const OTHER_FAMILY = "famccccccccccc";
const OTHER_SEAT = "seatdddddddddd";

const organizer = { familyId: FAMILY, role: "organizer" as const };
const member = { familyId: FAMILY, role: "member" as const };
const linkSeat = { id: SEAT, familyId: FAMILY, linkSeat: true };
const proxySeat = { id: SEAT, familyId: FAMILY, linkSeat: false };

describe("mintMessengerOptInLink", () => {
  it("mints a default-TTL link whose ref verifies", () => {
    const result = mintMessengerOptInLink({
      memberId: SEAT,
      familyId: FAMILY,
      caller: organizer,
      seat: linkSeat,
      secret: SECRET,
      pageUsername: PAGE,
      now: NOW,
    });
    assert.equal(result.ok, true);
    if (!result.ok) return;
    assert.equal(result.ttlMs, DEFAULT_REF_TTL_MS);
    assert.equal(result.exp, Math.floor((NOW + DEFAULT_REF_TTL_MS) / 1000));
    assert.match(result.url, /^https:\/\/m\.me\/QuorumFamily\?ref=/);

    const token = decodeURIComponent(result.url.split("ref=")[1]!);
    const payload = verifyMessengerRefToken(token, SECRET, { now: NOW });
    assert.ok(payload);
    assert.equal(payload.memberId, SEAT);
    assert.equal(payload.exp, result.exp);
  });

  it("rejects a non-organizer with 403", () => {
    const result = mintMessengerOptInLink({
      memberId: SEAT,
      familyId: FAMILY,
      caller: member,
      seat: linkSeat,
      secret: SECRET,
      pageUsername: PAGE,
      now: NOW,
    });
    assert.deepEqual(result, { ok: false, status: 403, code: "forbidden" });
  });

  it("rejects another family's seat with 404 (no existence leak)", () => {
    const result = mintMessengerOptInLink({
      memberId: OTHER_SEAT,
      familyId: FAMILY,
      caller: organizer,
      seat: { id: OTHER_SEAT, familyId: OTHER_FAMILY, linkSeat: true },
      secret: SECRET,
      pageUsername: PAGE,
      now: NOW,
    });
    assert.deepEqual(result, { ok: false, status: 404, code: "not_found" });
  });

  it("rejects an unknown seat with 404", () => {
    const result = mintMessengerOptInLink({
      memberId: SEAT,
      familyId: FAMILY,
      caller: organizer,
      seat: null,
      secret: SECRET,
      pageUsername: PAGE,
      now: NOW,
    });
    assert.deepEqual(result, { ok: false, status: 404, code: "not_found" });
  });

  it("rejects an unsafe member id with 404", () => {
    const result = mintMessengerOptInLink({
      memberId: "seat-bad",
      familyId: FAMILY,
      caller: organizer,
      seat: linkSeat,
      secret: SECRET,
      pageUsername: PAGE,
      now: NOW,
    });
    assert.deepEqual(result, { ok: false, status: 404, code: "not_found" });
  });

  it("rejects a non-link seat with 404", () => {
    const result = mintMessengerOptInLink({
      memberId: SEAT,
      familyId: FAMILY,
      caller: organizer,
      seat: proxySeat,
      secret: SECRET,
      pageUsername: PAGE,
      now: NOW,
    });
    assert.deepEqual(result, { ok: false, status: 404, code: "not_found" });
  });

  it("fails closed when META_REF_SECRET is unset", () => {
    const result = mintMessengerOptInLink({
      memberId: SEAT,
      familyId: FAMILY,
      caller: organizer,
      seat: linkSeat,
      secret: "",
      pageUsername: PAGE,
      now: NOW,
    });
    assert.deepEqual(result, { ok: false, status: 503, code: "unavailable" });
  });

  it("fails closed when META_PAGE_USERNAME is unset", () => {
    const result = mintMessengerOptInLink({
      memberId: SEAT,
      familyId: FAMILY,
      caller: organizer,
      seat: linkSeat,
      secret: SECRET,
      pageUsername: "",
      now: NOW,
    });
    assert.deepEqual(result, { ok: false, status: 503, code: "unavailable" });
  });

  it("rejects a caller from another family with 404", () => {
    const result = mintMessengerOptInLink({
      memberId: SEAT,
      familyId: FAMILY,
      caller: { familyId: OTHER_FAMILY, role: "organizer" },
      seat: linkSeat,
      secret: SECRET,
      pageUsername: PAGE,
      now: NOW,
    });
    assert.deepEqual(result, { ok: false, status: 404, code: "not_found" });
  });
});
