import {
  buildMessengerOptInUrl,
  DEFAULT_REF_TTL_MS,
  isSafeMemberId,
} from "./ref-token";

export type MintOptInOk = {
  ok: true;
  url: string;
  /** Unix seconds (from the signed ref). */
  exp: number;
  ttlMs: number;
};

export type MintOptInErr = {
  ok: false;
  /** HTTP-shaped status for API/tests; UI maps code → copy. */
  status: 403 | 404 | 503;
  code: "forbidden" | "not_found" | "unavailable";
};

export type MintOptInResult = MintOptInOk | MintOptInErr;

export type MintCaller = {
  familyId: string;
  role: "organizer" | "member";
};

export type MintSeat = {
  id: string;
  familyId: string;
  /** Named/link seats only — Messenger opt-in targets these. */
  linkSeat: boolean;
};

/**
 * Authorize and mint an m.me opt-in URL for a named (link) seat.
 * Pure: no DB, no env reads, no logging of the link or ref.
 *
 * Authz: caller must be an organizer of `familyId`; `seat` must be that
 * family's link seat with matching `memberId`. Failures use 403/404 without
 * distinguishing unknown seats from cross-family seats. Missing Meta env
 * fails closed as 503 `unavailable`.
 */
export function mintMessengerOptInLink(args: {
  memberId: string;
  familyId: string;
  caller: MintCaller | null;
  seat: MintSeat | null;
  secret: string;
  pageUsername: string;
  now?: number;
  ttlMs?: number;
}): MintOptInResult {
  if (!isSafeMemberId(args.memberId)) {
    return { ok: false, status: 404, code: "not_found" };
  }

  if (!args.caller || args.caller.familyId !== args.familyId) {
    return { ok: false, status: 404, code: "not_found" };
  }

  if (args.caller.role !== "organizer") {
    return { ok: false, status: 403, code: "forbidden" };
  }

  if (
    !args.seat ||
    args.seat.id !== args.memberId ||
    args.seat.familyId !== args.familyId ||
    !args.seat.linkSeat
  ) {
    return { ok: false, status: 404, code: "not_found" };
  }

  if (!args.secret || !args.pageUsername) {
    return { ok: false, status: 503, code: "unavailable" };
  }

  const ttlMs = args.ttlMs ?? DEFAULT_REF_TTL_MS;
  const { url, exp } = buildMessengerOptInUrl({
    pageHandle: args.pageUsername,
    memberId: args.memberId,
    secret: args.secret,
    ttlMs,
    now: args.now,
  });
  return { ok: true, url, exp, ttlMs };
}
