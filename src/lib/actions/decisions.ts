"use server";

import { and, asc, desc, eq, inArray, isNull, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { isLinkSeat, memberBySeatSession, membershipFor, requireUser, seatsForUser } from "../auth";
import { getDb, schema } from "../db";
import { ballotsToSkip, canAddIdeas, closesAtFrom, effectivePicks, isPastDeadline, optionCountRule, optionTitleLimit, planRoundCount, plansFor, rankedBallots, resolveFinal, resolveRankedFinal, roundSequence, seatInScope, tally, type Format, type Plan, type VoteType } from "../engine/rounds";
import { ballotActorKind, decisionPagePath } from "../decision-view";
import { fail } from "../flash";
import { newId } from "../ids";
import { applyOutcome, closeRoundAndAdvance, lockOpenRound, logActivity, maybeCloseEarly, openRound, settleDueRounds } from "../lifecycle";
import { clipTitle, dateRangeTitle } from "../format";
import { getLocale, getMessages } from "@/lib/locale-server";
import { type Locale } from "../locale";
import { interpolate, type Messages } from "@/lib/messages";
import { maybeRemindOnRoundCreate } from "../reminders";
import type { Round } from "../db/schema";

const planSchema = z.enum(["quick", "shortlist_final", "ideas_shortlist_final"]);
const formatSchema = z.enum(["text", "long_text", "date"]);
const voteTypeSchema = z.enum(["ab", "single", "multi"]);

/**
 * Load an event with the acting person's seat in the event's own group, so an
 * event in any group they belong to can be acted on whichever group is active.
 * Throws when the event is gone or they aren't a member of its group.
 */
async function loadEventAndMembership(eventId: string) {
  const user = await requireUser();
  const event = await getDb().query.events.findFirst({ where: eq(schema.events.id, eventId) });
  if (!event) throw new Error("Event not found.");
  const membership = await membershipFor(user.id, event.familyId);
  if (!membership) throw new Error("Event not found.");
  return { user, event, member: membership.member, family: membership.family };
}

/** As loadEventAndMembership, resolved from a decision (and its event's group). */
async function loadDecisionAndMembership(decisionId: string) {
  const user = await requireUser();
  const decision = await getDb().query.decisions.findFirst({ where: eq(schema.decisions.id, decisionId), with: { event: true } });
  if (!decision) throw new Error("Decision not found.");
  const membership = await membershipFor(user.id, decision.event.familyId);
  if (!membership) throw new Error("Decision not found.");
  return { user, decision, member: membership.member, family: membership.family };
}

/**
 * Clean, de-duplicated option titles. Short text splits each field into lines;
 * long text keeps every field whole (a paragraph is one option).
 */
function cleanOptions(raw: FormDataEntryValue[], format: Format): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  const limit = optionTitleLimit(format);
  for (const v of raw) {
    const pieces = format === "long_text" ? [String(v)] : String(v).split(/\r?\n/);
    for (const piece of pieces) {
      const t = piece.trim().slice(0, limit).trim();
      if (!t) continue;
      const key = t.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(t);
    }
  }
  return out;
}

/** The option title from an add/edit form, sized for the decision's format. */
function optionTitleFrom(formData: FormData, format: Format): string {
  return String(formData.get("title") ?? "").trim().slice(0, optionTitleLimit(format)).trim();
}

/** "needs at least 3 options" in the family's words, per format. */
function tooFewOptionsMessage(t: Messages, min: number, format: Format, voteType: VoteType, plan: Plan): string {
  const noun = format === "date" ? t.errDecNounDateRanges : t.errDecNounOptions;
  if (voteType === "ab") return interpolate(t.errDecAbNeedsTwo, { noun });
  if (plan === "shortlist_final") return interpolate(t.errDecShortlistNeedsMin, { count: min, noun });
  if (voteType === "multi") return interpolate(t.errDecMultiNeedsMin, { count: min, noun });
  const quick = interpolate(t.errDecQuickNeedsMin, { count: min, noun });
  return format === "text" ? quick.slice(0, -1) + t.errDecOnePerLine + "." : quick;
}

const dateRe = /^\d{4}-\d{2}-\d{2}$/;

/** Pairs of start/end inputs from a dates form, validated and titled. */
function cleanDateOptions(t: Messages, locale: Locale, starts: FormDataEntryValue[], ends: FormDataEntryValue[]): { title: string; startsOn: string; endsOn: string }[] | string {
  const out: { title: string; startsOn: string; endsOn: string }[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < starts.length; i++) {
    const a = String(starts[i] ?? "").trim();
    const rawEnd = String(ends[i] ?? "").trim();
    const b = rawEnd || a;
    if (!a && !rawEnd) continue;
    if (!dateRe.test(a) || !dateRe.test(b)) return t.errDecDateInvalid;
    if (b < a) return t.errDecEndBeforeStart;
    const key = a + "|" + b;
    if (seen.has(key)) continue;
    seen.add(key);
    // Pass null (not the start date) for a blank end so a single day titles as "Jul 11", not "Jul 11–11".
    out.push({ title: dateRangeTitle(a, rawEnd || null, locale), startsOn: a, endsOn: b });
  }
  return out;
}

function revalidateDecision(decisionId: string, eventId: string) {
  revalidatePath(`/app/decisions/${decisionId}`);
  revalidatePath(`/app/events/${eventId}`);
  revalidatePath("/app");
  revalidatePath(`/seat/decisions/${decisionId}`);
  revalidatePath("/seat");
}

export async function createDecision(formData: FormData) {
  const eventId = z.string().parse(formData.get("eventId"));
  const back = `/app/events/${eventId}/decisions/new`;
  const { member, event } = await loadEventAndMembership(eventId);
  const t = await getMessages();
  if (event.status !== "planning") fail(`/app/events/${eventId}`, t.errDecEventClosedAddDecisions);

  const title = String(formData.get("title") ?? "").trim().slice(0, 100);
  if (!title) fail(back, t.errDecTitleRequired);
  const format = formatSchema.catch("text").parse(formData.get("format"));
  const voteType = voteTypeSchema.catch("single").parse(formData.get("voteType"));
  const picks = z.coerce.number().int().min(2).max(4).catch(2).parse(formData.get("picks"));
  const anonymous = formData.get("anonymous") === "on";
  const requestedPlan = planSchema.catch("quick").parse(formData.get("plan"));
  // A or B is settled in one round, whatever the form sent.
  const plan: Plan = plansFor(voteType).includes(requestedPlan) ? requestedPlan : "quick";
  const roundHours = z.coerce.number().int().min(1).max(24 * 30).catch(72).parse(formData.get("roundHours"));
  // "Tonight": the browser sends an absolute time for round 1; later rounds use roundHours.
  const closesAtRaw = String(formData.get("closesAtIso") ?? "").trim();
  let firstClosesAt: Date | undefined;
  if (closesAtRaw) {
    const d = new Date(closesAtRaw);
    const nowMs = Date.now();
    if (Number.isNaN(d.getTime()) || d.getTime() < nowMs + 10 * 60 * 1000 || d.getTime() > nowMs + 31 * 24 * 60 * 60 * 1000) fail(back, t.errDecDeadlineInvalid);
    firstClosesAt = d;
  }
  // A or B keeps its two options: nobody adds a third.
  const anyoneCanAddOptions = voteType !== "ab" && formData.getAll("anyoneCanAddOptions").map(String).includes("on");
  const setsEventDates = format === "date" && formData.get("setsEventDates") === "on";
  // A or B settles in one round, so ranking never applies to it.
  const rankedFinal = voteType !== "ab" && formData.get("rankedFinal") === "on";
  const eligibilityScope: "all" | "adults" = formData.get("adultsOnly") === "on" ? "adults" : "all";
  let optionRows: { title: string; startsOn: string | null; endsOn: string | null }[];
  if (format === "date") {
    const parsed = cleanDateOptions(t, await getLocale(), formData.getAll("dateStart"), formData.getAll("dateEnd"));
    if (typeof parsed === "string") fail(back, parsed);
    optionRows = parsed;
  } else {
    optionRows = cleanOptions(formData.getAll("options"), format).map((t) => ({ title: t, startsOn: null, endsOn: null }));
  }

  const rule = optionCountRule(voteType, plan);
  if (optionRows.length < rule.min) fail(back, tooFewOptionsMessage(t, rule.min, format, voteType, plan));
  if (rule.max !== null && optionRows.length > rule.max) fail(back, voteType === "ab" ? t.errDecAbJustTwo : t.errDecTooManyOptions);

  const db = getDb();
  const decisionId = newId();
  let openedRound: Round | null = null;
  const openedAt = new Date();
  await db.transaction(async (tx) => {
    // Lock the event so concurrent creates can't read the same sibling count and collide on position.
    await tx.select({ id: schema.events.id }).from(schema.events).where(eq(schema.events.id, event.id)).for("update");
    const siblings = await tx.select({ id: schema.decisions.id }).from(schema.decisions).where(eq(schema.decisions.eventId, event.id));
    const [decision] = await tx
      .insert(schema.decisions)
      .values({ id: decisionId, eventId: event.id, title, position: siblings.length + 1, plan, format, voteType, picks, anonymous, roundHours, anyoneCanAddOptions, setsEventDates, rankedFinal, eligibilityScope, createdByMemberId: member.id })
      .returning();
    openedRound = await openRound(tx, decision, roundSequence(plan)[0], 1, openedAt, undefined, firstClosesAt);
    if (optionRows.length) {
      // An anonymous question's own options are anonymous too, or the bylines would name the asker.
      await tx.insert(schema.options).values(optionRows.map((o) => ({ id: newId(), decisionId, title: o.title, startsOn: o.startsOn, endsOn: o.endsOn, addedByMemberId: member.id, anonymous, addedInRoundId: openedRound!.id })));
    }
    const rounds = planRoundCount(plan);
    await logActivity(tx, {
      eventId: event.id,
      decisionId,
      kind: "decision_created",
      message: interpolate(t.errDecLogOpened, { actor: anonymous ? t.errDecActorSomeone : member.displayName, title, summary: rounds === 1 ? t.errDecQuickVoteLabel : interpolate(t.errDecRoundsCount, { count: rounds }) }),
      // The asker is still recorded on the decision; the log row stays unattributable.
      actorMemberId: anonymous ? null : member.id,
    });
  });
  if (openedRound) await maybeRemindOnRoundCreate(openedRound, new Date());
  revalidatePath(`/app/events/${event.id}`);
  redirect(`/app/decisions/${decisionId}`);
}

/**
 * "Ask again": clone a decision — its wording, format, vote type, plan, settings
 * and full option slate — into a fresh decision with round 1 open. No votes carry
 * over. Makes a recurring question (Friday dinner) one tap, with no scheduler.
 */
export async function duplicateDecision(formData: FormData) {
  const decisionId = z.string().parse(formData.get("decisionId"));
  const { member, decision } = await loadDecisionAndMembership(decisionId);
  const t = await getMessages();
  if (decision.event.status !== "planning") fail(`/app/events/${decision.eventId}`, t.errDecEventClosedAddDecisions);
  const db = getDb();
  const newDecisionId = newId();
  let openedRound: Round | null = null;
  const openedAt = new Date();
  await db.transaction(async (tx) => {
    // Lock the event so concurrent creates can't read the same sibling count and collide on position.
    await tx.select({ id: schema.events.id }).from(schema.events).where(eq(schema.events.id, decision.eventId)).for("update");
    const options = await tx.query.options.findMany({ where: eq(schema.options.decisionId, decision.id), orderBy: [asc(schema.options.createdAt)] });
    const siblings = await tx.select({ id: schema.decisions.id }).from(schema.decisions).where(eq(schema.decisions.eventId, decision.eventId));
    const [copy] = await tx
      .insert(schema.decisions)
      .values({
        id: newDecisionId,
        eventId: decision.eventId,
        title: decision.title,
        position: siblings.length + 1,
        plan: decision.plan,
        format: decision.format,
        voteType: decision.voteType,
        picks: decision.picks,
        advanceCount: decision.advanceCount,
        roundHours: decision.roundHours,
        anyoneCanAddOptions: decision.anyoneCanAddOptions,
        setsEventDates: decision.setsEventDates,
        anonymous: decision.anonymous,
        eligibilityScope: decision.eligibilityScope,
        rankedFinal: decision.rankedFinal,
        remindOrganizer: decision.remindOrganizer,
        createdByMemberId: member.id,
      })
      .returning();
    openedRound = await openRound(tx, copy, roundSequence(decision.plan)[0], 1, openedAt);
    if (options.length) {
      await tx.insert(schema.options).values(
        options.map((o) => ({
          id: newId(),
          decisionId: newDecisionId,
          title: o.title,
          note: o.note,
          startsOn: o.startsOn,
          endsOn: o.endsOn,
          addedByMemberId: member.id,
          anonymous: o.anonymous,
          addedInRoundId: openedRound!.id,
        })),
      );
    }
    await logActivity(tx, {
      eventId: decision.eventId,
      decisionId: newDecisionId,
      kind: "decision_created",
      message: interpolate(t.errDecLogAskedAgain, { actor: decision.anonymous ? t.errDecActorSomeone : member.displayName, title: decision.title }),
      actorMemberId: decision.anonymous ? null : member.id,
    });
  });
  if (openedRound) await maybeRemindOnRoundCreate(openedRound, new Date());
  revalidatePath(`/app/events/${decision.eventId}`);
  redirect(`/app/decisions/${newDecisionId}`);
}

export async function addOption(formData: FormData) {
  const decisionId = z.string().parse(formData.get("decisionId"));
  const memberId = z.string().parse(formData.get("memberId"));
  const found = await getDb().query.decisions.findFirst({ where: eq(schema.decisions.id, decisionId), with: { event: true } });
  if (!found) throw new Error("Decision not found.");
  const actor = await resolveBallotSeat(found.event.familyId, memberId, decisionPagePath("user", decisionId));
  const member = actor.seat;
  const decision = found;
  const t = await getMessages();
  const back = decisionPagePath(actor.mode, decisionId);
  if (!seatInScope(member, decision.eligibilityScope)) fail(back, t.errDecAdultsOnlySeat);
  let title = optionTitleFrom(formData, decision.format);
  let startsOn: string | null = null;
  let endsOn: string | null = null;
  const note = String(formData.get("note") ?? "").trim().slice(0, 140) || null;
  if (decision.format === "date") {
    const parsed = cleanDateOptions(t, await getLocale(), [formData.get("dateStart") ?? ""], [formData.get("dateEnd") ?? ""]);
    if (typeof parsed === "string") fail(back, parsed);
    if (parsed.length === 0) fail(back, t.errDecPickDatesFirst);
    ({ title, startsOn, endsOn } = parsed[0]);
  }
  if (!title) fail(back, t.errDecTypeIdeaFirst);
  if (decision.status !== "open") fail(back, t.errDecDecisionClosed);
  if (decision.event.status !== "planning") fail(back, t.errDecEventClosed);
  if (decision.voteType === "ab") fail(back, t.errDecAbKeepsTwoOptions);
  const organizer = member.role === "organizer" || decision.createdByMemberId === member.id;

  const db = getDb();
  let problem: string | null = null;
  await db.transaction(async (tx) => {
    const open = await tx.query.rounds.findFirst({ where: and(eq(schema.rounds.decisionId, decision.id), eq(schema.rounds.status, "open")) });
    const round = open ? await lockOpenRound(tx, open.id) : null;
    if (!round) return void (problem = t.errDecNoRoundOpenNow);
    if (!canAddIdeas({ open: round, voteType: decision.voteType, anyoneCanAddOptions: decision.anyoneCanAddOptions, organizer })) {
      const firstRound = round.number === 1;
      if (!firstRound && round.kind === "final") return void (problem = t.errDecNoAddDuringFinal);
      if (!firstRound && round.kind === "shortlist" && !organizer) return void (problem = t.errDecOnlyOrganizerAddShortlist);
      if (!decision.anyoneCanAddOptions && !organizer) return void (problem = t.errDecOrganizerCollectingIdeas);
      return void (problem = t.errDecNoRoundOpenNow);
    }
    const existing = await tx.query.options.findMany({ where: eq(schema.options.decisionId, decision.id) });
    if (existing.some((o) => o.title.toLowerCase() === title.toLowerCase())) return void (problem = t.errDecIdeaAlreadyListed);
    const firstRound = round.number === 1;
    const gated = (!firstRound && round.kind === "shortlist") || !decision.anyoneCanAddOptions;
    const anonymous = formData.get("anonymous") === "on" || (decision.anonymous && gated && member.role !== "organizer");
    await tx.insert(schema.options).values({ id: newId(), decisionId: decision.id, title, note, startsOn, endsOn, addedByMemberId: member.id, anonymous, addedInRoundId: round.id });
    await logActivity(tx, {
      eventId: decision.eventId,
      decisionId: decision.id,
      kind: "option_added",
      message: interpolate(t.errDecLogSuggested, { actor: anonymous ? t.errDecActorSomeone : member.displayName, title: clipTitle(title, decision.format) }),
      actorMemberId: anonymous ? null : member.id,
    });
  });
  if (problem) fail(back, problem);
  revalidateDecision(decision.id, decision.eventId);
}

async function resolveBallotSeat(familyId: string, memberId: string, back: string) {
  const t = await getMessages();
  const { userId } = await auth();
  const membership = userId ? await membershipFor(userId, familyId) : null;
  const clerkSeats = membership && userId ? await seatsForUser(familyId, userId) : null;
  const link = await memberBySeatSession();
  const cookieSeatId = link && link.familyId === familyId && isLinkSeat(link) ? link.id : null;
  const kind = ballotActorKind({
    memberId,
    clerkSeatIds: clerkSeats?.map((s) => s.id) ?? null,
    cookieSeatId,
  });
  if (kind === "user" && clerkSeats && membership) {
    const seat = clerkSeats.find((s) => s.id === memberId);
    if (seat) return { mode: "user" as const, user: await requireUser(), seat, seats: clerkSeats, family: membership.family };
  }
  if (kind === "seat" && link) {
    return { mode: "seat" as const, seat: link, family: link.family };
  }
  fail(back, t.errDecCantVoteFromSeat);
}

export async function castVote(formData: FormData) {
  const roundId = z.string().parse(formData.get("roundId"));
  const memberId = z.string().parse(formData.get("memberId"));
  const skip = formData.get("skip") === "1";
  // A hidden ballot: counted like any other, never shown by name.
  const hidden = formData.get("hidden") === "1";
  const optionIds = skip ? [] : [...new Set(formData.getAll("optionId").map(String))];
  const db = getDb();
  const round = await db.query.rounds.findFirst({ where: eq(schema.rounds.id, roundId) });
  if (!round) throw new Error("Round not found.");
  const decision = await db.query.decisions.findFirst({ where: eq(schema.decisions.id, round.decisionId), with: { event: true } });
  if (!decision) throw new Error("Decision not found.");
  const t = await getMessages();
  const voter = await resolveBallotSeat(decision.event.familyId, memberId, decisionPagePath("user", decision.id));
  const back = decisionPagePath(voter.mode, decision.id);
  const { family } = voter;
  const seat = voter.seat;
  const seats = voter.mode === "user" ? voter.seats : [voter.seat];
  const castByUserId = voter.mode === "user" ? voter.user.id : null;

  if (decision.status !== "open") fail(back, t.errDecAlreadySettled);
  if (decision.event.status !== "planning") fail(back, t.errDecEventClosed);
  if (!seatInScope(seat, decision.eligibilityScope)) fail(back, t.errDecAdultsOnlySeat);
  if (round.kind === "ideas") fail(back, t.errDecNoVoteIdeasRound);
  if (!skip && optionIds.length === 0) fail(back, t.errDecPickOneOrSkip);
  // A ranked final records the picks in order (rank 1..N) and lifts the pick cap; Set above kept insertion order.
  const ranked = decision.rankedFinal && round.kind === "final";

  // Deadlines are settled in their own committed transaction first, so a
  // redirect below can never roll a close back.
  await settleDueRounds(family.id);

  const now = new Date();
  let problem: string | null = null;
  let openedRound: Round | undefined;
  await db.transaction(async (tx) => {
    const fresh = await lockOpenRound(tx, roundId);
    if (!fresh || isPastDeadline(fresh.closesAt, now)) return void (problem = t.errDecRoundJustClosed);
    const alive = await tx.query.options.findMany({ where: and(eq(schema.options.decisionId, decision.id), isNull(schema.options.eliminatedInRoundId)) });
    const aliveIds = new Set(alive.map((o) => o.id));
    if (!optionIds.every((id) => aliveIds.has(id))) return void (problem = t.errDecOptionNoLongerRunning);
    // The cap depends on how many options are alive, so it is checked under the same
    // lock that addOption and removeOption take.
    const cap = effectivePicks(fresh.maxPicks, alive.length);
    if (!ranked && optionIds.length > cap) return void (problem = cap === 1 ? t.errDecPickOne : interpolate(t.errDecPickUpTo, { cap }));
    const before = await tx.select({ id: schema.votes.id }).from(schema.votes).where(and(eq(schema.votes.roundId, roundId), eq(schema.votes.memberId, memberId)));
    await tx.delete(schema.votes).where(and(eq(schema.votes.roundId, roundId), eq(schema.votes.memberId, memberId)));
    if (skip) {
      await tx.insert(schema.votes).values({ id: newId(), roundId, optionId: null, memberId, castByUserId, anonymous: hidden });
    } else {
      await tx.insert(schema.votes).values(optionIds.map((optionId, i) => ({ id: newId(), roundId, optionId, memberId, castByUserId, anonymous: hidden, rank: ranked ? i + 1 : null })));
    }
    if (voter.mode === "user" && seat.userId === null && !seat.linkSeat && before.length === 0) {
      const me = seats.find((s) => s.userId === voter.user.id);
      await logActivity(tx, { eventId: decision.eventId, decisionId: decision.id, kind: "proxy_vote", message: interpolate(t.errDecLogProxyVoted, { voter: me?.displayName ?? voter.user.name, seat: seat.displayName }), actorMemberId: me?.id ?? null });
    }
    const early = await maybeCloseEarly(tx, fresh, family.id, now);
    openedRound = early.openedRound;
  });
  if (problem) fail(back, problem);
  if (openedRound) await maybeRemindOnRoundCreate(openedRound, new Date());
  revalidateDecision(decision.id, decision.eventId);
  redirect(back);
}

/**
 * Organizer powers belong to organizers and to whoever asked the question. On
 * an anonymous decision nobody gets a byline for them: naming organizers while
 * veiling the asker would tell the family the asker is not an organizer. The
 * log rows carry no member id either, so no later join can name anyone.
 */
async function requireOrganizer(decisionId: string) {
  const { member, decision, family } = await loadDecisionAndMembership(decisionId);
  const t = await getMessages();
  const organizer = member.role === "organizer" || decision.createdByMemberId === member.id;
  if (!organizer) fail(`/app/decisions/${decisionId}`, t.errDecOnlyOrganizerOrAsker);
  const actorName = decision.anonymous ? t.errDecActorSomeone : member.displayName;
  const actorMemberId = decision.anonymous ? null : member.id;
  return { family, member, decision, actorName, actorMemberId };
}

export async function closeRoundNow(formData: FormData) {
  const decisionId = z.string().parse(formData.get("decisionId"));
  const { decision } = await requireOrganizer(decisionId);
  const t = await getMessages();
  const back = `/app/decisions/${decisionId}`;
  if (decision.status !== "open") fail(back, t.errDecAlreadySettled);
  const db = getDb();
  const now = new Date();
  let closed = false;
  let openedRound: Round | undefined;
  await db.transaction(async (tx) => {
    const open = await tx.query.rounds.findFirst({ where: and(eq(schema.rounds.decisionId, decision.id), eq(schema.rounds.status, "open")) });
    if (!open) return;
    const result = await closeRoundAndAdvance(tx, open.id, "organizer", now);
    closed = result !== null;
    openedRound = result?.openedRound;
  });
  if (!closed) fail(back, t.errDecNoRoundOpen);
  if (openedRound) await maybeRemindOnRoundCreate(openedRound, new Date());
  revalidateDecision(decision.id, decision.eventId);
  redirect(back);
}

/** Give the open round a fresh deadline. */
export async function extendRound(formData: FormData) {
  const decisionId = z.string().parse(formData.get("decisionId"));
  const { decision, actorName, actorMemberId } = await requireOrganizer(decisionId);
  const t = await getMessages();
  const back = `/app/decisions/${decisionId}`;
  if (decision.status !== "open") fail(back, t.errDecAlreadySettled);
  const db = getDb();
  const now = new Date();
  let extended = false;
  await db.transaction(async (tx) => {
    const open = await tx.query.rounds.findFirst({ where: and(eq(schema.rounds.decisionId, decision.id), eq(schema.rounds.status, "open")) });
    const round = open ? await lockOpenRound(tx, open.id) : null;
    if (!round) return;
    await tx.update(schema.rounds).set({ closesAt: closesAtFrom(now, decision.roundHours), reminderSentAt: null }).where(eq(schema.rounds.id, round.id));
    await logActivity(tx, { eventId: decision.eventId, decisionId: decision.id, kind: "round_extended", message: interpolate(t.errDecLogExtended, { actor: actorName, number: round.number }), actorMemberId });
    extended = true;
  });
  if (!extended) fail(back, t.errDecNoRoundToExtend);
  revalidateDecision(decision.id, decision.eventId);
  redirect(back);
}

/**
 * Organizer only: opt this decision's open rounds into (or out of) email
 * reminders. It only ever emails the organizer, and only when a mail provider
 * is configured; without one the toggle is stored but nothing is sent. Turning
 * reminders on also runs the creation-time path for an already-open short
 * round (new decisions default the flag off, so create alone would miss them).
 */
export async function setDecisionReminder(formData: FormData) {
  const decisionId = z.string().parse(formData.get("decisionId"));
  const { decision } = await requireOrganizer(decisionId);
  const remind = formData.get("remind") === "1";
  const db = getDb();
  await db.update(schema.decisions).set({ remindOrganizer: remind }).where(eq(schema.decisions.id, decision.id));
  if (remind) {
    // Lookup + send are best-effort; a failure must not skip revalidate/redirect
    // after the flag is already committed.
    try {
      const open = await db.query.rounds.findFirst({
        where: and(eq(schema.rounds.decisionId, decision.id), eq(schema.rounds.status, "open")),
      });
      if (open) await maybeRemindOnRoundCreate(open, new Date());
    } catch (err) {
      console.error("[reminders] opt-in creation-time send failed", err);
    }
  }
  revalidateDecision(decision.id, decision.eventId);
  redirect(`/app/decisions/${decisionId}`);
}

/**
 * Reopen the most recently closed round. A round that opened after it (the
 * auto-started next round) is discarded along with its votes, eliminations made
 * by the reopened round are undone, and any outcome is cleared.
 */
export async function reopenRound(formData: FormData) {
  const decisionId = z.string().parse(formData.get("decisionId"));
  const { decision, actorName, actorMemberId } = await requireOrganizer(decisionId);
  const t = await getMessages();
  const back = `/app/decisions/${decisionId}`;
  if (decision.event.status !== "planning") fail(back, t.errDecEventClosed);
  const db = getDb();
  const now = new Date();
  let problem: string | null = null;
  await db.transaction(async (tx) => {
    const all = await tx.select().from(schema.rounds).where(eq(schema.rounds.decisionId, decision.id)).orderBy(desc(schema.rounds.number)).for("update");
    const target = all.find((r) => r.status === "closed");
    if (!target) return void (problem = t.errDecNothingToReopen);
    const later = all.filter((r) => r.number > target.number);
    if (later.some((r) => r.status === "closed")) return void (problem = t.errDecOnlyLastClosedReopen);
    const laterIds = later.map((r) => r.id);
    if (laterIds.length) {
      await tx.update(schema.options).set({ addedInRoundId: target.id }).where(inArray(schema.options.addedInRoundId, laterIds));
      await tx.delete(schema.rounds).where(inArray(schema.rounds.id, laterIds));
    }
    await tx.update(schema.options).set({ eliminatedInRoundId: null }).where(eq(schema.options.eliminatedInRoundId, target.id));
    // A round that closed because everyone voted would close again on the next page
    // load, so its ballots are cleared and everyone votes afresh. Other closes keep them.
    const clearVotes = target.closeReason === "everyone_voted";
    if (clearVotes) await tx.delete(schema.votes).where(eq(schema.votes.roundId, target.id));
    await tx
      .update(schema.rounds)
      .set({ status: "open", closedAt: null, closeReason: null, tied: false, closesAt: closesAtFrom(now, decision.roundHours), reminderSentAt: null })
      .where(eq(schema.rounds.id, target.id));
    await tx.update(schema.decisions).set({ status: "open", outcomeOptionId: null, decidedAt: null }).where(eq(schema.decisions.id, decision.id));
    await logActivity(tx, {
      eventId: decision.eventId,
      decisionId: decision.id,
      kind: "round_reopened",
      message: interpolate(t.errDecLogReopened, { actor: actorName, number: target.number, clearedOutcome: decision.outcomeOptionId ? t.errDecReopenClearedOutcome : "", votesAgain: clearVotes ? t.errDecReopenVotesAgain : "" }),
      actorMemberId,
    });
  });
  if (problem) fail(back, problem);
  revalidateDecision(decision.id, decision.eventId);
  redirect(back);
}

/** The organizer settles it by hand: breaks a tie, or just calls it. */
export async function pickWinner(formData: FormData) {
  const decisionId = z.string().parse(formData.get("decisionId"));
  const optionId = z.string().parse(formData.get("optionId"));
  const { decision, actorName, actorMemberId } = await requireOrganizer(decisionId);
  const t = await getMessages();
  const back = `/app/decisions/${decisionId}`;
  if (decision.status !== "open") fail(back, t.errDecAlreadySettledReopen);
  const db = getDb();
  const now = new Date();
  let problem: string | null = null;
  await db.transaction(async (tx) => {
    const option = await tx.query.options.findFirst({
      where: and(eq(schema.options.id, optionId), eq(schema.options.decisionId, decision.id), isNull(schema.options.eliminatedInRoundId)),
    });
    if (!option) return void (problem = t.errDecOptionNotRunning);
    await tx
      .update(schema.rounds)
      .set({ status: "closed", closedAt: now, closeReason: "organizer", tied: false })
      .where(and(eq(schema.rounds.decisionId, decision.id), eq(schema.rounds.status, "open")));
    await tx.update(schema.rounds).set({ tied: false }).where(and(eq(schema.rounds.decisionId, decision.id), eq(schema.rounds.tied, true)));
    await tx.update(schema.decisions).set({ status: "decided", outcomeOptionId: optionId, decidedAt: now }).where(eq(schema.decisions.id, decision.id));
    await logActivity(tx, { eventId: decision.eventId, decisionId: decision.id, kind: "decided", message: interpolate(t.errDecLogDecided, { title: decision.title, option: clipTitle(option.title, decision.format), actor: actorName }), actorMemberId });
    await applyOutcome(tx, decision, optionId);
  });
  if (problem) fail(back, problem);
  revalidateDecision(decision.id, decision.eventId);
  redirect(back);
}

/** After a tied final: one more final, just between the tied options. */
export async function tiebreak(formData: FormData) {
  const decisionId = z.string().parse(formData.get("decisionId"));
  const { decision, actorName, actorMemberId } = await requireOrganizer(decisionId);
  const t = await getMessages();
  const back = `/app/decisions/${decisionId}`;
  if (decision.status !== "open") fail(back, t.errDecAlreadySettled);
  const db = getDb();
  const now = new Date();
  let problem: string | null = null;
  let openedRound: Round | null = null;
  await db.transaction(async (tx) => {
    const [last] = await tx.select().from(schema.rounds).where(eq(schema.rounds.decisionId, decision.id)).orderBy(desc(schema.rounds.number)).limit(1).for("update");
    if (!last || last.status !== "closed" || !last.tied) return void (problem = t.errDecNoTieToBreak);
    const alive = await tx.query.options.findMany({
      where: and(eq(schema.options.decisionId, decision.id), isNull(schema.options.eliminatedInRoundId)),
      orderBy: [asc(schema.options.createdAt)],
    });
    const votes = await tx.query.votes.findMany({ where: eq(schema.votes.roundId, last.id) });
    // The finalists carried into the tiebreak must match how the round was counted.
    const result = decision.rankedFinal
      ? resolveRankedFinal(rankedBallots(votes), alive.map((o) => o.id))
      : resolveFinal(tally(alive.map((o) => o.id), votes.filter((v): v is typeof v & { optionId: string } => v.optionId !== null)));
    if (result.tiedIds.length < 2) return void (problem = t.errDecNoTieToBreak);
    await tx.update(schema.rounds).set({ tied: false }).where(eq(schema.rounds.id, last.id));
    openedRound = await openRound(tx, decision, "final", last.number + 1, now, { optionIds: result.tiedIds, stampRoundId: last.id });
    await logActivity(tx, {
      eventId: decision.eventId,
      decisionId: decision.id,
      kind: "tiebreak",
      message: interpolate(t.errDecLogTiebreak, { actor: actorName, options: result.tiedIds.map((id) => clipTitle(alive.find((o) => o.id === id)?.title ?? t.errDecAnOption, decision.format)).join(t.errDecAndJoiner) }),
      actorMemberId,
    });
  });
  if (problem) fail(back, problem);
  if (openedRound) await maybeRemindOnRoundCreate(openedRound, new Date());
  revalidateDecision(decision.id, decision.eventId);
  redirect(back);
}

export async function skipDecision(formData: FormData) {
  const decisionId = z.string().parse(formData.get("decisionId"));
  const { decision, actorName, actorMemberId } = await requireOrganizer(decisionId);
  const t = await getMessages();
  if (decision.status !== "open") fail(`/app/decisions/${decisionId}`, t.errDecAlreadySettled);
  const db = getDb();
  const now = new Date();
  await db.transaction(async (tx) => {
    await tx
      .update(schema.rounds)
      .set({ status: "closed", closedAt: now, closeReason: "organizer", tied: false })
      .where(and(eq(schema.rounds.decisionId, decision.id), eq(schema.rounds.status, "open")));
    await tx.update(schema.decisions).set({ status: "skipped" }).where(eq(schema.decisions.id, decision.id));
    await logActivity(tx, { eventId: decision.eventId, decisionId: decision.id, kind: "skipped", message: interpolate(t.errDecLogSetAside, { actor: actorName, title: decision.title }), actorMemberId });
  });
  revalidateDecision(decision.id, decision.eventId);
  redirect(`/app/events/${decision.eventId}`);
}

/** Organizer only: drop an option (and its votes) while ideas or a shortlist are open. */
export async function removeOption(formData: FormData) {
  const decisionId = z.string().parse(formData.get("decisionId"));
  const optionId = z.string().parse(formData.get("optionId"));
  const { decision, actorName, actorMemberId } = await requireOrganizer(decisionId);
  const t = await getMessages();
  const back = `/app/decisions/${decisionId}`;
  if (decision.status !== "open") fail(back, t.errDecAlreadySettled);
  if (decision.voteType === "ab") fail(back, t.errDecAbKeepsTwoFixInstead);
  const db = getDb();
  let problem: string | null = null;
  await db.transaction(async (tx) => {
    const open = await tx.query.rounds.findFirst({ where: and(eq(schema.rounds.decisionId, decision.id), eq(schema.rounds.status, "open")) });
    const round = open ? await lockOpenRound(tx, open.id) : null;
    if (!round) return void (problem = t.errDecRemoveOnlyWhileOpen);
    if (round.number !== 1 && round.kind === "final") return void (problem = t.errDecNoRemoveDuringFinal);
    const option = await tx.query.options.findFirst({ where: and(eq(schema.options.id, optionId), eq(schema.options.decisionId, decision.id), isNull(schema.options.eliminatedInRoundId)) });
    if (!option) return void (problem = t.errDecOptionNotRunning);
    // Ballots are sealed while the round is open but participation is public. Letting
    // the votes cascade would move whoever picked only this option from "voted" to
    // "waiting on", which names them. Their emptied ballot becomes a skip instead
    // (same caster, same hidden flag), so nothing visible moves. A ballot that would
    // now approve every remaining option becomes a skip too.
    const aliveAfter = await tx.$count(schema.options, and(eq(schema.options.decisionId, decision.id), isNull(schema.options.eliminatedInRoundId), ne(schema.options.id, option.id)));
    const roundVotes = await tx.select().from(schema.votes).where(eq(schema.votes.roundId, round.id));
    const toSkip = ballotsToSkip(roundVotes, option.id, aliveAfter);
    if (toSkip.length) {
      const seatIds = toSkip.map((v) => v.memberId).filter((id): id is string => id !== null);
      await tx.delete(schema.votes).where(and(eq(schema.votes.roundId, round.id), inArray(schema.votes.memberId, seatIds)));
      await tx.insert(schema.votes).values(toSkip.map((v) => ({ id: newId(), roundId: round.id, optionId: null, memberId: v.memberId, castByUserId: v.castByUserId, anonymous: v.anonymous })));
    }
    await tx.delete(schema.options).where(eq(schema.options.id, option.id));
    await logActivity(tx, { eventId: decision.eventId, decisionId: decision.id, kind: "option_removed", message: interpolate(t.errDecLogRemoved, { actor: actorName, option: clipTitle(option.title, decision.format) }), actorMemberId });
  });
  if (problem) fail(back, problem);
  revalidateDecision(decision.id, decision.eventId);
  redirect(back);
}

export async function renameDecision(formData: FormData) {
  const decisionId = z.string().parse(formData.get("decisionId"));
  const { decision, actorName, actorMemberId } = await requireOrganizer(decisionId);
  const t = await getMessages();
  const back = `/app/decisions/${decisionId}`;
  const title = String(formData.get("title") ?? "").trim().slice(0, 100);
  if (!title) fail(back, t.errDecGiveTitle);
  const db = getDb();
  await db.transaction(async (tx) => {
    await tx.update(schema.decisions).set({ title }).where(eq(schema.decisions.id, decision.id));
    if (title !== decision.title) await logActivity(tx, { eventId: decision.eventId, decisionId: decision.id, kind: "decision_renamed", message: interpolate(t.errDecLogRenamed, { actor: actorName, oldTitle: decision.title, newTitle: title }), actorMemberId });
  });
  revalidateDecision(decision.id, decision.eventId);
  redirect(back);
}

/** Move a decision one step up or down in its event's order. */
export async function moveDecision(formData: FormData) {
  const decisionId = z.string().parse(formData.get("decisionId"));
  const direction = formData.get("direction") === "up" ? -1 : 1;
  const { decision } = await requireOrganizer(decisionId);
  const db = getDb();
  await db.transaction(async (tx) => {
    const siblings = await tx.select().from(schema.decisions).where(eq(schema.decisions.eventId, decision.eventId)).orderBy(asc(schema.decisions.position), asc(schema.decisions.createdAt)).for("update");
    const i = siblings.findIndex((d) => d.id === decision.id);
    const j = i + direction;
    if (i < 0 || j < 0 || j >= siblings.length) return;
    // Renumber the whole list so positions are always distinct and gapless.
    const order = siblings.map((d) => d.id);
    [order[i], order[j]] = [order[j], order[i]];
    for (let k = 0; k < order.length; k++) {
      await tx.update(schema.decisions).set({ position: k + 1 }).where(eq(schema.decisions.id, order[k]));
    }
  });
  revalidatePath(`/app/events/${decision.eventId}`);
  redirect(`/app/events/${decision.eventId}`);
}

/** Organizer only: delete a decision for good, behind a confirm. Its rounds, options, votes and log lines cascade away. */
export async function deleteDecision(formData: FormData) {
  const decisionId = z.string().parse(formData.get("decisionId"));
  const { decision } = await requireOrganizer(decisionId);
  const t = await getMessages();
  const back = `/app/decisions/${decisionId}`;
  if (formData.get("confirm") !== "on") fail(back, t.errDecTickToDelete);
  const db = getDb();
  const eventId = decision.eventId;
  await db.transaction(async (tx) => {
    await tx.delete(schema.decisions).where(eq(schema.decisions.id, decision.id));
    // Keep positions gapless after the gap the delete leaves.
    const rest = await tx.select().from(schema.decisions).where(eq(schema.decisions.eventId, eventId)).orderBy(asc(schema.decisions.position), asc(schema.decisions.createdAt));
    for (let k = 0; k < rest.length; k++) await tx.update(schema.decisions).set({ position: k + 1 }).where(eq(schema.decisions.id, rest[k].id));
  });
  revalidatePath(`/app/events/${eventId}`);
  revalidatePath("/app");
  redirect(`/app/events/${eventId}`);
}

/** Organizer only: bring a set-aside decision back by reopening its last round. */
export async function unskipDecision(formData: FormData) {
  const decisionId = z.string().parse(formData.get("decisionId"));
  const { decision, actorName, actorMemberId } = await requireOrganizer(decisionId);
  const t = await getMessages();
  const back = `/app/decisions/${decisionId}`;
  if (decision.status !== "skipped") fail(back, t.errDecNotSetAside);
  if (decision.event.status !== "planning") fail(back, t.errDecEventClosed);
  const db = getDb();
  const now = new Date();
  let problem: string | null = null;
  await db.transaction(async (tx) => {
    const [last] = await tx.select().from(schema.rounds).where(eq(schema.rounds.decisionId, decision.id)).orderBy(desc(schema.rounds.number)).limit(1).for("update");
    if (!last) return void (problem = t.errDecNoRoundToBringBack);
    await tx.update(schema.rounds).set({ status: "open", closedAt: null, closeReason: null, tied: false, closesAt: closesAtFrom(now, decision.roundHours), reminderSentAt: null }).where(eq(schema.rounds.id, last.id));
    await tx.update(schema.decisions).set({ status: "open" }).where(eq(schema.decisions.id, decision.id));
    await logActivity(tx, { eventId: decision.eventId, decisionId: decision.id, kind: "unskipped", message: interpolate(t.errDecLogBroughtBack, { actor: actorName, title: decision.title }), actorMemberId });
  });
  if (problem) fail(back, problem);
  revalidateDecision(decision.id, decision.eventId);
  redirect(back);
}

/** Organizer only: fix an option's title, note or dates in place (its id stays, so votes on it survive). */
export async function editOption(formData: FormData) {
  const decisionId = z.string().parse(formData.get("decisionId"));
  const optionId = z.string().parse(formData.get("optionId"));
  const { decision, actorName, actorMemberId } = await requireOrganizer(decisionId);
  const t = await getMessages();
  const back = `/app/decisions/${decisionId}`;
  let title = optionTitleFrom(formData, decision.format);
  const note = String(formData.get("note") ?? "").trim().slice(0, 140) || null;
  let startsOn: string | null = null;
  let endsOn: string | null = null;
  if (decision.format === "date") {
    const parsed = cleanDateOptions(t, await getLocale(), [formData.get("dateStart") ?? ""], [formData.get("dateEnd") ?? ""]);
    if (typeof parsed === "string") fail(back, parsed);
    if (parsed.length === 0) fail(back, t.errDecPickDatesFirst);
    ({ title, startsOn, endsOn } = parsed[0]);
  }
  if (!title) fail(back, t.errDecGiveOptionTitle);
  const db = getDb();
  let problem: string | null = null;
  await db.transaction(async (tx) => {
    const option = await tx.query.options.findFirst({ where: and(eq(schema.options.id, optionId), eq(schema.options.decisionId, decision.id)) });
    if (!option) return void (problem = t.errDecOptionNotHere);
    const others = await tx.query.options.findMany({ where: eq(schema.options.decisionId, decision.id) });
    if (others.some((o) => o.id !== option.id && o.title.toLowerCase() === title.toLowerCase())) return void (problem = t.errDecOptionNameTaken);
    await tx.update(schema.options).set({ title, note, startsOn, endsOn }).where(eq(schema.options.id, option.id));
    // If the fixed option is the one that set the event's dates, keep those in step.
    if (decision.setsEventDates && decision.outcomeOptionId === option.id) await applyOutcome(tx, decision, option.id);
    if (title !== option.title) await logActivity(tx, { eventId: decision.eventId, decisionId: decision.id, kind: "option_edited", message: interpolate(t.errDecLogOptionChanged, { actor: actorName, oldTitle: clipTitle(option.title, decision.format), newTitle: clipTitle(title, decision.format) }), actorMemberId });
  });
  if (problem) fail(back, problem);
  revalidateDecision(decision.id, decision.eventId);
  redirect(back);
}

/**
 * Poker's "show your hand": after a round has closed, a seat that voted hidden
 * can put its name back on its ballot. One way only; there is no re-hiding once
 * the round is over, because the reveal has already been seen.
 */
export async function revealVotes(formData: FormData) {
  const roundId = z.string().parse(formData.get("roundId"));
  const memberId = z.string().parse(formData.get("memberId"));
  const db = getDb();
  const round = await db.query.rounds.findFirst({ where: eq(schema.rounds.id, roundId) });
  if (!round) throw new Error("Round not found.");
  const found = await db.query.decisions.findFirst({ where: eq(schema.decisions.id, round.decisionId), with: { event: true } });
  if (!found) throw new Error("Decision not found.");
  const actor = await resolveBallotSeat(found.event.familyId, memberId, decisionPagePath("user", found.id));
  const t = await getMessages();
  const back = decisionPagePath(actor.mode, found.id);
  if (round.status !== "closed") fail(back, t.errDecShowHandAfterClose);
  await db.update(schema.votes).set({ anonymous: false }).where(and(eq(schema.votes.roundId, roundId), eq(schema.votes.memberId, memberId)));
  revalidateDecision(found.id, found.eventId);
  redirect(back);
}
