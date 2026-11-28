import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Meta `X-Hub-Signature-256` check: HMAC-SHA256 of the raw body with the app
 * secret, compared as `sha256=<hex>`. Length-checked before timingSafeEqual.
 * Fail closed when the header or secret is missing.
 */
export function verifyMetaSignature(
  rawBody: string | Buffer | Uint8Array,
  signatureHeader: string | null | undefined,
  appSecret: string | null | undefined,
): boolean {
  if (!appSecret || !signatureHeader) return false;
  const body = Buffer.isBuffer(rawBody)
    ? rawBody
    : rawBody instanceof Uint8Array
      ? Buffer.from(rawBody)
      : Buffer.from(rawBody, "utf8");
  const expectedHex = createHmac("sha256", appSecret).update(body).digest("hex");
  const expected = Buffer.from(`sha256=${expectedHex}`, "utf8");
  const provided = Buffer.from(signatureHeader, "utf8");
  if (expected.length !== provided.length) return false;
  return timingSafeEqual(expected, provided);
}

/**
 * Meta webhook verification handshake. Returns the challenge only when mode is
 * subscribe and the verify token matches (timing-safe). Fail closed if the
 * expected token env is unset.
 */
export function verifyMetaHubChallenge(args: {
  mode: string | null;
  verifyToken: string | null;
  challenge: string | null;
  expectedToken: string | null | undefined;
}): string | null {
  const expected = args.expectedToken;
  if (!expected) return null;
  if (args.mode !== "subscribe") return null;
  if (!args.verifyToken || !args.challenge) return null;
  const a = Buffer.from(args.verifyToken);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return args.challenge;
}
