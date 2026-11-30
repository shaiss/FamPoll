import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { LEGAL_CONTACT_EMAIL, LEGAL_PRIVACY_UPDATED, LEGAL_TERMS_UPDATED } from "./legal";

describe("legal constants", () => {
  it("exposes the public contact mailbox", () => {
    assert.equal(LEGAL_CONTACT_EMAIL, "privacy@quorum.family");
  });

  it("pins privacy and terms last-updated dates separately", () => {
    assert.equal(LEGAL_PRIVACY_UPDATED, "2026-11-30");
    assert.equal(LEGAL_TERMS_UPDATED, "2026-11-28");
  });
});
