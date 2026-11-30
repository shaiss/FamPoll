"use server";

import { and, eq } from "drizzle-orm";
import { membershipFor, requireUser } from "../auth";
import { getDb, schema } from "../db";
import { env } from "../env";
import { getMessages } from "@/lib/locale-server";
import {
  mintMessengerOptInLink,
  type MintOptInResult,
} from "../meta/mint-opt-in";

export type MintMessengerClientResult =
  | { ok: true; url: string; exp: number }
  | { ok: false; message: string };

/**
 * Organizer-only: mint a short-lived m.me opt-in URL for a named (link) seat.
 * Server-side only — secrets never leave this action. Does not log the ref,
 * URL, PSID, or seat name.
 */
export async function mintMessengerOptIn(
  familyId: string,
  memberId: string,
): Promise<MintMessengerClientResult> {
  const user = await requireUser();
  const membership = await membershipFor(user.id, familyId);

  const seat = membership
    ? await getDb().query.members.findFirst({
        where: and(eq(schema.members.id, memberId), eq(schema.members.familyId, familyId)),
        columns: { id: true, familyId: true, linkSeat: true },
      })
    : null;

  const result: MintOptInResult = mintMessengerOptInLink({
    memberId,
    familyId,
    caller: membership
      ? {
          familyId: membership.family.id,
          role: membership.member.role === "organizer" ? "organizer" : "member",
        }
      : null,
    seat: seat ?? null,
    secret: env.metaRefSecret,
    pageUsername: env.metaPageUsername,
  });

  const t = await getMessages();
  if (!result.ok) {
    if (result.code === "unavailable") {
      return { ok: false, message: t.errFamMessengerOptInUnavailable };
    }
    if (result.code === "forbidden") {
      return { ok: false, message: t.errFamMessengerOptInForbidden };
    }
    return { ok: false, message: t.errFamMessengerOptInNotFound };
  }

  return { ok: true, url: result.url, exp: result.exp };
}
