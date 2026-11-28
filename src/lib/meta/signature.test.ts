import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { describe, it } from "node:test";
import { verifyMetaHubChallenge, verifyMetaSignature } from "./signature";

describe("verifyMetaHubChallenge", () => {
  it("returns the challenge when mode is subscribe and tokens match", () => {
    assert.equal(
      verifyMetaHubChallenge({
        mode: "subscribe",
        verifyToken: "tok-abc",
        challenge: "12345",
        expectedToken: "tok-abc",
      }),
      "12345",
    );
  });

  it("fails closed when the expected token env is unset", () => {
    assert.equal(
      verifyMetaHubChallenge({
        mode: "subscribe",
        verifyToken: "tok-abc",
        challenge: "12345",
        expectedToken: "",
      }),
      null,
    );
    assert.equal(
      verifyMetaHubChallenge({
        mode: "subscribe",
        verifyToken: "tok-abc",
        challenge: "12345",
        expectedToken: null,
      }),
      null,
    );
  });

  it("rejects wrong mode, wrong token, or missing challenge", () => {
    assert.equal(
      verifyMetaHubChallenge({
        mode: "unsubscribe",
        verifyToken: "tok-abc",
        challenge: "12345",
        expectedToken: "tok-abc",
      }),
      null,
    );
    assert.equal(
      verifyMetaHubChallenge({
        mode: "subscribe",
        verifyToken: "wrong",
        challenge: "12345",
        expectedToken: "tok-abc",
      }),
      null,
    );
    assert.equal(
      verifyMetaHubChallenge({
        mode: "subscribe",
        verifyToken: "tok-abc",
        challenge: null,
        expectedToken: "tok-abc",
      }),
      null,
    );
  });
});

describe("verifyMetaSignature", () => {
  const secret = "app-secret-for-tests";
  const body = '{"object":"page","entry":[]}';

  function sign(raw: string, key: string): string {
    return `sha256=${createHmac("sha256", key).update(raw).digest("hex")}`;
  }

  it("accepts a valid X-Hub-Signature-256", () => {
    assert.equal(verifyMetaSignature(body, sign(body, secret), secret), true);
  });

  it("rejects a bad signature", () => {
    assert.equal(verifyMetaSignature(body, sign(body, "other"), secret), false);
    assert.equal(verifyMetaSignature(body, "sha256=deadbeef", secret), false);
  });

  it("rejects a missing header", () => {
    assert.equal(verifyMetaSignature(body, null, secret), false);
    assert.equal(verifyMetaSignature(body, undefined, secret), false);
    assert.equal(verifyMetaSignature(body, "", secret), false);
  });

  it("fails closed when the app secret is unset", () => {
    assert.equal(verifyMetaSignature(body, sign(body, secret), ""), false);
    assert.equal(verifyMetaSignature(body, sign(body, secret), null), false);
  });
});
