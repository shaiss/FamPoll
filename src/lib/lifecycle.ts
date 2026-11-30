import { and, asc, eq, inArray, isNull } from "drizzle-orm";
import { getDb, schema, type Db } from "./db";
import {
  closesAtFrom,
  cutAdvancing,
  hasQuorum,
  isPastDeadline,
  nextStep,
  nominalPicks,
  rankedBallots,
  resolveFinal,
  resolveRankedFinal,
  roundSequence,
  seatsInScope,
  seatsVoted,
  shouldAutoClose,
  tally,
  type EligibilityScope,
  type NextStep,
  type RoundKind,
} from "./engine/rounds";
import { clipTitle } from "./format";
import { newId } from "./ids";
import type { Decision, Round } from "./db/schema";

export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];
export type CloseReason = "deadline" | "everyone_voted" | "organizer" | "no_quorum";
export type CloseAdvanceResult = { step: NextStep; openedRound?: Round };

export async function logActivity(
  tx: Tx | Db,
  input: { eventId: string; decisionId?: string | null; kind: string; message: string; actorMemberId?: string | null },
) {
  await tx.insert(schema.activity).values({
    id: newId(),
    eventId: input.eventId,
    decisionId: input.decisionId ?? null,
    kind: input.kind,
    message: input.message,
    actorMemberId: input.actorMemberId ?? null,
  });
}

/**
 * Lock a round row for the rest of the transaction and return it only if it is
 * still open. Every path that closes a round, counts votes to close it early,
 * or writes votes into it goes through this lock, so two requests can never
 * settle the same round twice or miss an "everyone voted" close.
 */
export async function lockOpenRound(tx: Tx, roundId: string): Promise<Round | null> {
  const [round] = await tx.select().from(schema.rounds).where(eq(schema.rounds.id, roundId)).for("update");
  if (!round || round.status !== "open") return null;
  return round;
}

/**
 * Opens the next round. For a tiebreak, `only` restricts the ballot to the tied
 * options; the others are stamped as eliminated in `stampRoundId` (the round
 * that tied), so a later reopen of that round brings them back correctly.
 * The round stores the decision's nominal picks; the live cap is effectivePicks().
 */
export async function openRound(
  tx: Tx | Db,
  decision: Decision,
  kind: RoundKind,
  number: number,
  now: Date,
  only?: { optionIds: string[]; stampRoundId: string },
  closesAt?: Date,
) {
  const [round] = await tx
    .insert(schema.rounds)
    .values({
      id: newId(),
      decisionId: decision.id,
      number,
      kind,
      status: "open",
      maxPicks: nominalPicks(kind, decision.voteType, decision.picks),
      openedAt: now,
      closesAt: closesAt ?? closesAtFrom(now, decision.roundHours),
    })
    .returning();
  if (only) {
    await tx
      .update(schema.options)
      .set({ eliminatedInRoundId: only.stampRoundId })
      .where(and(eq(schema.options.decisionId, decision.id), isNull(schema.options.eliminatedInRoundId)));
    await tx.update(schema.options).set({ eliminatedInRoundId: null }).where(inArray(schema.options.id, only.optionIds));
  }
  return round;
}

/**
 * Closes a round and applies what follows: eliminate, advance, decide, or tie.
 * Takes the round id and locks it itself, so it is safe from any caller.
 * Returns null when the round was already closed by someone else. When the
 * next stage opens, `openedRound` is set so the caller can fire a creation-time
 * reminder after the transaction commits.
 */
export async function closeRoundAndAdvance(tx: Tx, roundId: string, reason: CloseReason, now: Date): Promise<CloseAdvanceResult | null> {
  const round = await lockOpenRound(tx, roundId);
  if (!round) return null;
  const decision = await tx.query.decisions.findFirst({ where: eq(schema.decisions.id, round.decisionId) });
  if (!decision) throw new Error("Decision not found");

  const alive = await tx.query.options.findMany({
    where: and(eq(schema.options.decisionId, decision.id), isNull(schema.options.eliminatedInRoundId)),
    orderBy: [asc(schema.options.createdAt)],
  });
  const votes = await tx.query.votes.findMany({ where: eq(schema.votes.roundId, round.id) });
  const picks = votes.filter((v): v is typeof v & { optionId: string } => v.optionId !== null);
  const rows = tally(
    alive.map((o) => o.id),
    picks.map((v) => ({ optionId: v.optionId })),
  );

  // A deadline with too few seats heard from does not decide anything. On an
  // adults-only decision, only adult seats count toward the quorum.
  if (reason === "deadline" && round.kind !== "ideas") {
    const event = await tx.query.events.findFirst({ where: eq(schema.events.id, decision.eventId), columns: { familyId: true } });
    const eligibleIds = event ? await eligibleSeatIds(tx, event.familyId, decision.eligibilityScope) : new Set<string>();
    const distinct = [...seatsVoted(votes)].filter((id) => eligibleIds.has(id)).length;
    const eligible = eligibleIds.size;
    if (!hasQuorum(distinct, eligible)) {
      await tx.update(schema.rounds).set({ status: "closed", closedAt: now, closeReason: "no_quorum", tied: false }).where(eq(schema.rounds.id, round.id));
      await tx.insert(schema.activity).values({
        id: newId(),
        eventId: decision.eventId,
        decisionId: decision.id,
        kind: "no_quorum",
        message: `${decision.title}: time ran out with only ${distinct} of ${eligible} voting, so nothing was decided. The organizer can give it more time or call it.`,
      });
      return { step: { kind: "stalled", reason: "Not enough people voted." } };
    }
  }

  let aliveIds = alive.map((o) => o.id);
  let finalResult: ReturnType<typeof resolveFinal> | undefined;

  if (round.kind === "shortlist") {
    const cut = cutAdvancing(rows, decision.advanceCount);
    if (cut.eliminated.length > 0) {
      await tx.update(schema.options).set({ eliminatedInRoundId: round.id }).where(inArray(schema.options.id, cut.eliminated));
    }
    aliveIds = cut.advancing;
  } else if (round.kind === "final") {
    // A ranked final is settled by instant-runoff; both resolvers return the same shape.
    finalResult = decision.rankedFinal ? resolveRankedFinal(rankedBallots(votes), aliveIds) : resolveFinal(rows);
  }

  const step = nextStep(decision.plan, round.kind, aliveIds, decision.advanceCount, finalResult);

  await tx
    .update(schema.rounds)
    .set({ status: "closed", closedAt: now, closeReason: reason, tied: step.kind === "tie" })
    .where(eq(schema.rounds.id, round.id));

  const titleOf = (id: string) => clipTitle(alive.find((o) => o.id === id)?.title ?? "an option", decision.format);
  const why = reason === "everyone_voted" ? "everyone voted" : reason === "deadline" ? "time was up" : reason === "no_quorum" ? "time was up" : "the organizer closed it";
  const log = (kind: string, message: string) =>
    tx.insert(schema.activity).values({ id: newId(), eventId: decision.eventId, decisionId: decision.id, kind, message });

  let openedRound: Round | undefined;
  switch (step.kind) {
    case "round": {
      openedRound = await openRound(tx, decision, step.round, round.number + 1, now);
      const seq = roundSequence(decision.plan);
      const label = step.round === "final" ? "the final" : step.round === "shortlist" ? "the shortlist" : "ideas";
      const skipped = round.kind === "ideas" && step.round === "final" && seq.includes("shortlist") ? " Few enough ideas, so the shortlist was skipped." : "";
      await log("round_advanced", `Round ${round.number} closed because ${why}. On to ${label}.${skipped}`);
      break;
    }
    case "decided": {
      await tx
        .update(schema.decisions)
        .set({ status: "decided", outcomeOptionId: step.optionId, decidedAt: now })
        .where(eq(schema.decisions.id, decision.id));
      await applyOutcome(tx, decision, step.optionId);
      const detail =
        round.kind === "final" && decision.rankedFinal
          ? ` ${titleOf(step.optionId)} won the ranked vote.`
          : round.kind === "final" && rows.length > 1
            ? ` ${titleOf(step.optionId)} won ${rows[0].count}–${rows[1].count}.`
            : ` ${titleOf(step.optionId)} was the only idea left.`;
      await log("decided", `${decision.title} decided: ${titleOf(step.optionId)}.${detail}`);
      break;
    }
    case "tie": {
      await log("tie", `${decision.title}: the final tied between ${step.tiedIds.map(titleOf).join(" and ")}. The organizer breaks the tie.`);
      break;
    }
    case "stalled": {
      await log("stalled", `${decision.title}: round ${round.number} closed but nothing could advance. ${step.reason}`);
      break;
    }
  }
  return { step, openedRound };
}

/**
 * What a decided outcome changes beyond the decision itself. Today: a dates
 * decision writes the winning range onto the event.
 */
export async function applyOutcome(tx: Tx | Db, decision: Decision, optionId: string) {
  if (!decision.setsEventDates) return;
  const option = await tx.query.options.findFirst({ where: eq(schema.options.id, optionId) });
  if (!option || !option.startsOn) return;
  // Only a still-planning event takes the winning dates: a stale request or a
  // lazily-settled due round must not overwrite dates once the event is done or
  // archived. Log only when a row actually changed.
  const [event] = await tx
    .update(schema.events)
    .set({ startsOn: option.startsOn, endsOn: option.endsOn ?? option.startsOn })
    .where(and(eq(schema.events.id, decision.eventId), eq(schema.events.status, "planning")))
    .returning({ id: schema.events.id });
  if (!event) return;
  await tx.insert(schema.activity).values({
    id: newId(),
    eventId: decision.eventId,
    decisionId: decision.id,
    kind: "event_dates_set",
    message: `The event's dates are now ${option.title}.`,
  });
}

/**
 * The seats that may vote in this family under a decision's scope: every seat
 * for "all", account seats only for "adults" (proxy/kid seats are advisory).
 */
export async function eligibleSeatIds(tx: Tx | Db, familyId: string, scope: EligibilityScope = "all"): Promise<Set<string>> {
  const rows = await tx.select({ id: schema.members.id, userId: schema.members.userId }).from(schema.members).where(eq(schema.members.familyId, familyId));
  return new Set(seatsInScope(rows, scope).map((r) => r.id));
}

/** How many seats may vote in this family under the given scope. */
export async function eligibleSeatCount(tx: Tx | Db, familyId: string, scope: EligibilityScope = "all"): Promise<number> {
  return (await eligibleSeatIds(tx, familyId, scope)).size;
}

/**
 * Closes any open round whose deadline passed, and repairs a missed
 * "everyone voted" close. Runs lazily on page loads, so the app needs no
 * scheduler. Idempotent: the row lock means a round closes exactly once.
 */
export async function settleDueRounds(familyId: string, now = new Date()): Promise<number> {
  const db = getDb();
  const open = await db
    .select({ round: schema.rounds })
    .from(schema.rounds)
    .innerJoin(schema.decisions, eq(schema.decisions.id, schema.rounds.decisionId))
    .innerJoin(schema.events, eq(schema.events.id, schema.decisions.eventId))
    .where(and(eq(schema.events.familyId, familyId), eq(schema.rounds.status, "open"), eq(schema.decisions.status, "open")));
  let closed = 0;
  const openedForReminder: Round[] = [];
  for (const { round } of open) {
    const due = isPastDeadline(round.closesAt, now);
    try {
      let openedRound: Round | undefined;
      let closedThisRound = false;
      await db.transaction(async (tx) => {
        const fresh = await lockOpenRound(tx, round.id);
        if (!fresh) return;
        if (due) {
          const result = await closeRoundAndAdvance(tx, fresh.id, "deadline", now);
          if (result) {
            closedThisRound = true;
            openedRound = result.openedRound;
          }
          return;
        }
        const early = await maybeCloseEarly(tx, fresh, familyId, now);
        if (early.result) {
          closedThisRound = true;
          openedRound = early.openedRound;
        }
      });
      // Count only after the transaction commits — a failed commit must not inflate `closed`.
      if (closedThisRound) closed++;
      if (openedRound) openedForReminder.push(openedRound);
    } catch (err) {
      console.error("[settle] round settle failed", err);
    }
  }
  // Remind only after every due close has been attempted — never block later
  // settlements on Resend I/O. Dynamic import avoids a reminders→queries→lifecycle cycle.
  if (openedForReminder.length > 0) {
    const { maybeRemindOnRoundCreate } = await import("./reminders");
    const remindAt = new Date();
    for (const opened of openedForReminder) {
      await maybeRemindOnRoundCreate(opened, remindAt);
    }
  }
  return closed;
}

/** With the round locked: close it early when every eligible seat has voted. */
export async function maybeCloseEarly(
  tx: Tx,
  round: Round,
  familyId: string,
  now: Date,
): Promise<{ result: boolean; openedRound?: Round }> {
  const decision = await tx.query.decisions.findFirst({ where: eq(schema.decisions.id, round.decisionId), columns: { eligibilityScope: true } });
  const votes = await tx.select({ memberId: schema.votes.memberId }).from(schema.votes).where(eq(schema.votes.roundId, round.id));
  const eligibleIds = await eligibleSeatIds(tx, familyId, decision?.eligibilityScope ?? "all");
  const distinct = [...seatsVoted(votes)].filter((id) => eligibleIds.has(id)).length;
  if (shouldAutoClose(round.kind, distinct, eligibleIds.size)) {
    const advanced = await closeRoundAndAdvance(tx, round.id, "everyone_voted", now);
    if (!advanced) return { result: false };
    return { result: true, openedRound: advanced.openedRound };
  }
  return { result: false };
}

