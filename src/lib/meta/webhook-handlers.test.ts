import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { describe, it } from "node:test";
import { verifyMetaHubChallenge, verifyMetaSignature } from "./signature";

/**
 * Route-shaped checks without spinning up Next: same decisions GET/POST make
 * before any DB work.
 */
describe("meta webhook route decisions", () => {
  it("GET: ok / bad / unset token", () => {
    const ok = verifyMetaHubChallenge({
      mode: "subscribe",
      verifyToken: "verify-me",
      challenge: "challenge-99",
      expectedToken: "verify-me",
    });
    assert.equal(ok, "challenge-99");

    const bad = verifyMetaHubChallenge({
      mode: "subscribe",
      verifyToken: "nope",
      challenge: "challenge-99",
      expectedToken: "verify-me",
    });
    assert.equal(bad, null);

    const unset = verifyMetaHubChallenge({
      mode: "subscribe",
      verifyToken: "verify-me",
      challenge: "challenge-99",
      expectedToken: undefined,
    });
    assert.equal(unset, null);
  });

  it("POST: signature ok / bad / missing / unset secret", () => {
    const secret = "meta-app-secret";
    const body = '{"object":"page","entry":[]}';
    const good = `sha256=${createHmac("sha256", secret).update(body).digest("hex")}`;

    assert.equal(verifyMetaSignature(body, good, secret), true);
    assert.equal(verifyMetaSignature(body, good.replace(/0/g, "1"), secret), false);
    assert.equal(verifyMetaSignature(body, null, secret), false);
    assert.equal(verifyMetaSignature(body, good, undefined), false);
  });
});
