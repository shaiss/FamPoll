import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  closesBeforeNextDailyTick,
  DAILY_TICK_HOUR_UTC,
  deliverReminders,
  nextDailyTickUtc,
  shouldRemindOnCreate,
  type ReminderIO,
} from "./reminders";
import type { ReminderTarget } from "./queries";

describe("nextDailyTickUtc", () => {
  it("returns today's 08:00 UTC when now is before that hour", () => {
    const now = new Date("2026-11-30T07:59:59.999Z");
    assert.equal(nextDailyTickUtc(now).toISOString(), "2026-11-30T08:00:00.000Z");
  });

  it("returns tomorrow's 08:00 UTC when now is exactly the tick", () => {
    const now = new Date("2026-11-30T08:00:00.000Z");
    assert.equal(nextDailyTickUtc(now).toISOString(), "2026-12-01T08:00:00.000Z");
  });

  it("returns tomorrow's 08:00 UTC when now is after today's tick", () => {
    const now = new Date("2026-11-30T08:00:00.001Z");
    assert.equal(nextDailyTickUtc(now).toISOString(), "2026-12-01T08:00:00.000Z");
  });
});

describe("closesBeforeNextDailyTick / shouldRemindOnCreate", () => {
  it("needs a creation reminder when close is just before the next 08:00 UTC", () => {
    const now = new Date("2026-11-30T15:00:00.000Z");
    const closesAt = new Date("2026-12-01T07:59:59.999Z");
    assert.equal(closesBeforeNextDailyTick(closesAt, now), true);
    assert.equal(shouldRemindOnCreate({ closesAt, kind: "final" }, now), true);
  });

  it("does not need a creation reminder when close is just after the next 08:00 UTC", () => {
    const now = new Date("2026-11-30T15:00:00.000Z");
    const closesAt = new Date("2026-12-01T08:00:00.001Z");
    assert.equal(closesBeforeNextDailyTick(closesAt, now), false);
    assert.equal(shouldRemindOnCreate({ closesAt, kind: "final" }, now), false);
  });

  it("needs a creation reminder when close is exactly the next 08:00 UTC (sweep would miss equality)", () => {
    const now = new Date("2026-11-30T15:00:00.000Z");
    const closesAt = new Date("2026-12-01T08:00:00.000Z");
    assert.equal(closesBeforeNextDailyTick(closesAt, now), true);
    assert.equal(shouldRemindOnCreate({ closesAt, kind: "final" }, now), true);
  });

  it("treats a round created exactly at the tick as needing a reminder if it closes at or before tomorrow's tick", () => {
    const now = new Date("2026-11-30T08:00:00.000Z");
    assert.equal(nextDailyTickUtc(now, DAILY_TICK_HOUR_UTC).toISOString(), "2026-12-01T08:00:00.000Z");
    const beforeTomorrow = new Date("2026-12-01T07:00:00.000Z");
    const exactlyTomorrow = new Date("2026-12-01T08:00:00.000Z");
    const afterTomorrow = new Date("2026-12-01T09:00:00.000Z");
    assert.equal(shouldRemindOnCreate({ closesAt: beforeTomorrow, kind: "shortlist" }, now), true);
    assert.equal(shouldRemindOnCreate({ closesAt: exactlyTomorrow, kind: "shortlist" }, now), true);
    assert.equal(shouldRemindOnCreate({ closesAt: afterTomorrow, kind: "shortlist" }, now), false);
  });

  it("skips ideas rounds and already-closed rounds", () => {
    const now = new Date("2026-11-30T15:00:00.000Z");
    const closesAt = new Date("2026-12-01T07:00:00.000Z");
    assert.equal(shouldRemindOnCreate({ closesAt, kind: "ideas" }, now), false);
    assert.equal(shouldRemindOnCreate({ closesAt, kind: "final", status: "closed" }, now), false);
  });

  it("skips rounds that already closed relative to now", () => {
    const now = new Date("2026-11-30T15:00:00.000Z");
    const closesAt = new Date("2026-11-30T14:00:00.000Z");
    assert.equal(closesBeforeNextDailyTick(closesAt, now), false);
  });
});

function sampleTarget(over: Partial<ReminderTarget> = {}): ReminderTarget {
  return {
    roundId: "round-1",
    decisionId: "decision-1",
    eventId: "event-1",
    decisionTitle: "Where to eat",
    eventTitle: "Friday dinner",
    closesAt: new Date("2026-12-01T07:00:00.000Z"),
    pendingNames: ["Alex"],
    pendingVoters: [{ displayName: "Alex", personalLinkToken: null }],
    organizers: [{ email: "organizer@example.com", name: "Org" }],
    ...over,
  };
}

function memoryIO(): ReminderIO & { sent: string[]; claimed: Set<string> } {
  const claimed = new Set<string>();
  const sent: string[] = [];
  return {
    claimed,
    sent,
    appUrl: "https://example.test",
    claim: async (roundId) => {
      if (claimed.has(roundId)) return false;
      claimed.add(roundId);
      return true;
    },
    release: async (roundId) => {
      claimed.delete(roundId);
    },
    mail: async (to) => {
      sent.push(to);
      return true;
    },
  };
}

describe("deliverReminders idempotency", () => {
  it("sends once on creation-style deliver, then the later tick cannot double-send", async () => {
    const now = new Date("2026-11-30T15:00:00.000Z");
    const target = sampleTarget();
    const io = memoryIO();

    const first = await deliverReminders([target], now, io);
    assert.equal(first.sent, 1);
    assert.equal(first.claimed, 1);
    assert.deepEqual(io.sent, ["organizer@example.com"]);
    assert.ok(io.claimed.has(target.roundId));

    // Later daily tick sees the same round still in its candidate list, but claim fails.
    const second = await deliverReminders([target], new Date("2026-12-01T08:00:00.000Z"), io);
    assert.equal(second.sent, 0);
    assert.equal(second.claimed, 0);
    assert.deepEqual(io.sent, ["organizer@example.com"]);
  });

  it("releases the claim when every mail attempt fails so a later tick can retry", async () => {
    const now = new Date("2026-11-30T15:00:00.000Z");
    const target = sampleTarget();
    const claimed = new Set<string>();
    const io: ReminderIO = {
      appUrl: "https://example.test",
      claim: async (roundId) => {
        if (claimed.has(roundId)) return false;
        claimed.add(roundId);
        return true;
      },
      release: async (roundId) => {
        claimed.delete(roundId);
      },
      mail: async () => false,
    };
    const first = await deliverReminders([target], now, io);
    assert.equal(first.sent, 0);
    assert.equal(claimed.has(target.roundId), false);

    const retryIO: ReminderIO = {
      ...io,
      mail: async () => true,
    };
    const second = await deliverReminders([target], now, retryIO);
    assert.equal(second.sent, 1);
  });

  it("keeps the claim when one organizer mail succeeds even if another rejects", async () => {
    const now = new Date("2026-11-30T15:00:00.000Z");
    const target = sampleTarget({
      organizers: [
        { email: "a@example.com", name: "A" },
        { email: "b@example.com", name: "B" },
      ],
    });
    const claimed = new Set<string>();
    let calls = 0;
    const io: ReminderIO = {
      appUrl: "https://example.test",
      claim: async (roundId) => {
        if (claimed.has(roundId)) return false;
        claimed.add(roundId);
        return true;
      },
      release: async (roundId) => {
        claimed.delete(roundId);
      },
      mail: async () => {
        calls++;
        if (calls === 1) return true;
        throw new Error("smtp down");
      },
    };
    const result = await deliverReminders([target], now, io);
    assert.equal(result.sent, 1);
    assert.equal(claimed.has(target.roundId), true);
  });
});
