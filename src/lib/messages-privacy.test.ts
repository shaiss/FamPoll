import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { LOCALES } from "./locale";
import { messages } from "./messages";

const OLD_INACCURATE = /name and photo|nombre y foto|nome e foto/i;

describe("homepage / join privacy blurb", () => {
  for (const locale of LOCALES) {
    it(`${locale}: noPasswords and pubNoPasswords stay accurate and linkable`, () => {
      const t = messages(locale);
      assert.equal(t.noPasswords, t.pubNoPasswords);
      assert.match(t.noPasswords, /\{privacy\}/);
      assert.ok(t.privacyLink.trim().length > 0);
      assert.doesNotMatch(t.noPasswords, OLD_INACCURATE);
      assert.doesNotMatch(t.pubNoPasswords, OLD_INACCURATE);
    });
  }

  it("English copy matches the App Review framing", () => {
    const t = messages("en");
    assert.equal(t.noPasswords, "No passwords. We keep only what it takes to run your family's votes. See {privacy}.");
    assert.equal(t.privacyLink, "Privacy");
  });
});
