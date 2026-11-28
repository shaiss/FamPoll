import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/** Default opt-in ref lifetime: 30 minutes. */
export const DEFAULT_REF_TTL_MS = 30 * 60 * 1000;

const TOKEN_PREFIX = "v1";

export type RefTokenPayload = {
  memberId: string;
  exp: number;
  nonce: string;
};

function b64url(buf: Buffer): string {
  return buf.toString("base64url");
}

function signPayload(memberId: string, exp: number, nonce: string, secret: string): string {
  return b64url(createHmac("sha256", secret).update(`${TOKEN_PREFIX}.${memberId}.${exp}.${nonce}`).digest());
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return timingSafeEqual(ba, bb);
}

/**
 * Signed, short-lived Messenger `ref` for an m.me opt-in link.
 * Format: `v1.<memberId>.<expUnix>.<nonce>.<hmac>`.
 * Secret: `META_REF_SECRET` (server-only).
 */
export function createMessengerRefToken(
  memberId: string,
  secret: string,
  opts?: { ttlMs?: number; now?: number; nonce?: string },
): string {
  if (!memberId || !secret) throw new Error("memberId and secret are required");
  const now = opts?.now ?? Date.now();
  const ttl = opts?.ttlMs ?? DEFAULT_REF_TTL_MS;
  const exp = Math.floor((now + ttl) / 1000);
  const nonce = opts?.nonce ?? b64url(randomBytes(16));
  const sig = signPayload(memberId, exp, nonce, secret);
  return `${TOKEN_PREFIX}.${memberId}.${exp}.${nonce}.${sig}`;
}

/**
 * Verify a Messenger `ref` token. Rejects missing secret, wrong shape, bad
 * signature, and expired tokens. Does not check replay — callers must enforce
 * one-time use via `messenger_links.ref_nonce`.
 */
export function verifyMessengerRefToken(
  token: string | null | undefined,
  secret: string | null | undefined,
  opts?: { now?: number },
): RefTokenPayload | null {
  if (!token || !secret) return null;
  const parts = token.split(".");
  if (parts.length !== 5) return null;
  const [prefix, memberId, expRaw, nonce, sig] = parts;
  if (prefix !== TOKEN_PREFIX || !memberId || !expRaw || !nonce || !sig) return null;
  if (!/^[0-9]+$/.test(expRaw)) return null;
  const exp = Number(expRaw);
  if (!Number.isFinite(exp)) return null;
  const expected = signPayload(memberId, exp, nonce, secret);
  if (!timingSafeStringEqual(sig, expected)) return null;
  const nowSec = Math.floor((opts?.now ?? Date.now()) / 1000);
  if (nowSec > exp) return null;
  return { memberId, exp, nonce };
}

/**
 * Build an m.me opt-in URL with a signed `ref`. `pageHandle` is the Page
 * username or id (from `META_PAGE_USERNAME` / `META_PAGE_ID`).
 */
export function buildMessengerOptInUrl(args: {
  pageHandle: string;
  memberId: string;
  secret: string;
  ttlMs?: number;
  now?: number;
}): { url: string; token: string; exp: number } {
  const token = createMessengerRefToken(args.memberId, args.secret, {
    ttlMs: args.ttlMs,
    now: args.now,
  });
  const payload = verifyMessengerRefToken(token, args.secret, { now: args.now });
  if (!payload) throw new Error("failed to mint ref token");
  const handle = args.pageHandle.replace(/^\/+/, "");
  const url = `https://m.me/${encodeURIComponent(handle)}?ref=${encodeURIComponent(token)}`;
  return { url, token, exp: payload.exp };
}
