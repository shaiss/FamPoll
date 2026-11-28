import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  eventKeyForMessaging,
  parsePageMessagingEvents,
  takeUnseenEvents,
} from "./events";

describe("eventKeyForMessaging", () => {
  it("uses the message mid when present", () => {
    assert.equal(
      eventKeyForMessaging({ kind: "message", psid: "U1", timestamp: 1, mid: "m.abc" }),
      "mid:m.abc",
    );
  });

  it("hashes psid+timestamp+kind for postbacks and optins", () => {
    const a = eventKeyForMessaging({ kind: "postback", psid: "U1", timestamp: 99 });
    const b = eventKeyForMessaging({ kind: "postback", psid: "U1", timestamp: 99 });
    const c = eventKeyForMessaging({ kind: "optin", psid: "U1", timestamp: 99 });
    assert.equal(a, b);
    assert.match(a, /^h:[0-9a-f]{64}$/);
    assert.notEqual(a, c);
  });
});

describe("parsePageMessagingEvents", () => {
  it("extracts page messaging events without message text", () => {
    const events = parsePageMessagingEvents({
      object: "page",
      entry: [
        {
          id: "PAGE1",
          messaging: [
            {
              sender: { id: "PSID1" },
              timestamp: 1000,
              message: { mid: "mid.1", text: "SECRET TEXT MUST NOT LEAK" },
            },
            {
              sender: { id: "PSID2" },
              timestamp: 2000,
              optin: { ref: "v1.seat.1.n.sig" },
            },
          ],
        },
      ],
    });
    assert.equal(events.length, 2);
    assert.deepEqual(
      events.map((e) => ({ pageId: e.pageId, psid: e.psid, kind: e.kind, eventKey: e.eventKey, ref: e.ref })),
      [
        { pageId: "PAGE1", psid: "PSID1", kind: "message", eventKey: "mid:mid.1", ref: null },
        {
          pageId: "PAGE1",
          psid: "PSID2",
          kind: "optin",
          eventKey: eventKeyForMessaging({ kind: "optin", psid: "PSID2", timestamp: 2000 }),
          ref: "v1.seat.1.n.sig",
        },
      ],
    );
    assert.ok(!JSON.stringify(events).includes("SECRET TEXT"));
  });

  it("ignores non-page objects and echo messages", () => {
    assert.deepEqual(parsePageMessagingEvents({ object: "user", entry: [] }), []);
    assert.deepEqual(
      parsePageMessagingEvents({
        object: "page",
        entry: [
          {
            id: "PAGE1",
            messaging: [{ sender: { id: "PSID1" }, timestamp: 1, message: { mid: "m", is_echo: true } }],
          },
        ],
      }),
      [],
    );
  });

  it("reads ref from postback referral and referral events", () => {
    const events = parsePageMessagingEvents({
      object: "page",
      entry: [
        {
          id: "PAGE1",
          messaging: [
            {
              sender: { id: "A" },
              timestamp: 1,
              postback: { payload: "GET_STARTED", referral: { ref: "ref-a" } },
            },
            {
              sender: { id: "B" },
              timestamp: 2,
              referral: { ref: "ref-b", source: "SHORTLINK", type: "OPEN_THREAD" },
            },
          ],
        },
      ],
    });
    assert.equal(events[0]?.ref, "ref-a");
    assert.equal(events[0]?.kind, "postback");
    assert.equal(events[1]?.ref, "ref-b");
    assert.equal(events[1]?.kind, "referral");
  });
});

describe("takeUnseenEvents (duplicate → no-op)", () => {
  it("drops events whose keys were already seen", () => {
    const e1 = {
      eventKey: "mid:1",
      pageId: "P",
      psid: "U",
      kind: "message" as const,
      ref: null,
      timestamp: 1,
    };
    const e2 = { ...e1, eventKey: "mid:2", timestamp: 2 };
    const seen = new Set<string>();
    const first = takeUnseenEvents([e1, e2, e1], seen);
    assert.deepEqual(
      first.map((e) => e.eventKey),
      ["mid:1", "mid:2"],
    );
    const second = takeUnseenEvents([e1, e2], seen);
    assert.deepEqual(second, []);
  });
});
