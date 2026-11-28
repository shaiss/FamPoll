import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { ID_ALPHABET, ID_LENGTH } from "@/lib/ids";

/** Default opt-in ref lifetime: 30 minutes. */
export const DEFAULT_REF_TTL_MS = 30 * 60 * 1000;

const SAFE_MEMBER_ID = new RegExp(`^[${ID_ALPHABET}]{1,${ID_LENGTH}}$`);

const TOKEN_PREFIX = "v1";

export type RefTokenPayload = {
  memberId: string;
  exp: number;
  nonce: string;
};

/**
 * Meta `ref` only allows alphanumeric plus `-`, `_`, `=`. Fields are hex or
 * our id alphabet, joined with `-` (no `.`).
 */
function hex(buf: Buffer): string {
  return buf.toString("hex");
}

function signPayload(memberId: string, exp: number, nonce: string, secret: string): string {
  return createHmac("sha256", secret).update(`${TOKEN_PREFIX}|${memberId}|${exp}|${nonce}`).digest("hex");
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return timingSafeEqual(ba, bb);
}

/**
 * Matches `newId()` alphabet (excludes ambiguous `l`/`o`) with length 1..14.
 * No `-`/`_` — ref tokens split on `-`.
 */
export function isSafeMemberId(id: string): boolean {
  return SAFE_MEMBER_ID.test(id);
}

/**
 * Signed, short-lived Messenger `ref` for an m.me opt-in link.
 * Format: `v1-<memberId>-<expUnix>-<nonceHex>-<hmacHex>` (Meta-safe charset).
 * Secret: `META_REF_SECRET` (server-only).
 */
export function createMessengerRefToken(
  memberId: string,
  secret: string,
  opts?: { ttlMs?: number; now?: number; nonce?: string },
): string {
  if (!memberId || !secret) throw new Error("memberId and secret are required");
  if (!isSafeMemberId(memberId)) throw new Error("memberId has disallowed characters for Meta ref");
  const now = opts?.now ?? Date.now();
  const ttl = opts?.ttlMs ?? DEFAULT_REF_TTL_MS;
  const exp = Math.floor((now + ttl) / 1000);
  const nonce = opts?.nonce ?? hex(randomBytes(16));
  if (!/^[0-9a-f]+$/i.test(nonce)) throw new Error("nonce must be hex");
  const sig = signPayload(memberId, exp, nonce, secret);
  return `${TOKEN_PREFIX}-${memberId}-${exp}-${nonce}-${sig}`;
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
  const parts = token.split("-");
  // memberId may itself contain `-` in theory; our nanoid alphabet does not.
  // Fixed shape: v1 / memberId / exp / nonce / sig (sig is 64 hex chars).
  if (parts.length !== 5) return null;
  const [prefix, memberId, expRaw, nonce, sig] = parts;
  if (prefix !== TOKEN_PREFIX || !memberId || !expRaw || !nonce || !sig) return null;
  if (!isSafeMemberId(memberId)) return null;
  if (!/^[0-9]+$/.test(expRaw)) return null;
  if (!/^[0-9a-f]+$/i.test(nonce)) return null;
  if (!/^[0-9a-f]+$/i.test(sig)) return null;
  const exp = Number(expRaw);
  if (!Number.isFinite(exp)) return null;
  const expected = signPayload(memberId, exp, nonce, secret);
  if (!timingSafeStringEqual(sig.toLowerCase(), expected)) return null;
  const nowSec = Math.floor((opts?.now ?? Date.now()) / 1000);
  if (nowSec > exp) return null;
  return { memberId, exp, nonce: nonce.toLowerCase() };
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
