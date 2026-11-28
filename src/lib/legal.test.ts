import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { LEGAL_CONTACT_EMAIL, LEGAL_LAST_UPDATED } from "./legal";

describe("legal constants", () => {
  it("exposes a visible placeholder contact (not a real mailbox)", () => {
    assert.equal(LEGAL_CONTACT_EMAIL, "privacy@TBD");
    assert.match(LEGAL_CONTACT_EMAIL, /TBD/);
  });

  it("pins the policy last-updated date for this release", () => {
    assert.equal(LEGAL_LAST_UPDATED, "2026-11-28");
  });
});
