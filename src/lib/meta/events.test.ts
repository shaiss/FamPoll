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
      eventKeyForMessaging({ kind: "message", pageId: "P1", psid: "U1", timestamp: 1, mid: "m.abc" }),
      "mid:m.abc",
    );
  });

  it("returns null for messages without a mid", () => {
    assert.equal(
      eventKeyForMessaging({ kind: "message", pageId: "P1", psid: "U1", timestamp: 1, mid: null }),
      null,
    );
  });

  it("hashes page_id+psid+timestamp+kind for postbacks and optins", () => {
    const a = eventKeyForMessaging({ kind: "postback", pageId: "P1", psid: "U1", timestamp: 99 });
    const b = eventKeyForMessaging({ kind: "postback", pageId: "P1", psid: "U1", timestamp: 99 });
    const otherPage = eventKeyForMessaging({ kind: "postback", pageId: "P2", psid: "U1", timestamp: 99 });
    const c = eventKeyForMessaging({ kind: "optin", pageId: "P1", psid: "U1", timestamp: 99 });
    assert.equal(a, b);
    assert.match(a!, /^h:[0-9a-f]{64}$/);
    assert.notEqual(a, otherPage);
    assert.notEqual(a, c);
  });

  it("returns null when timestamp is missing or zero", () => {
    assert.equal(eventKeyForMessaging({ kind: "optin", pageId: "P1", psid: "U1", timestamp: 0 }), null);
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
              optin: { ref: "v1-seat-1-n-sig" },
            },
          ],
        },
      ],
    });
    assert.equal(events.length, 2);
    assert.equal(events[0]?.eventKey, "mid:mid.1");
    assert.equal(events[1]?.kind, "optin");
    assert.equal(events[1]?.ref, "v1-seat-1-n-sig");
    assert.ok(!JSON.stringify(events).includes("SECRET TEXT"));
  });

  it("ignores non-page objects, echoes, page-self, delivery/read, and null entries", () => {
    assert.deepEqual(parsePageMessagingEvents({ object: "user", entry: [] }), []);
    assert.deepEqual(
      parsePageMessagingEvents({
        object: "page",
        entry: [
          null,
          {
            id: "PAGE1",
            messaging: [
              null,
              { sender: { id: "PSID1" }, timestamp: 1, message: { mid: "m", is_echo: true } },
              { sender: { id: "PAGE1" }, timestamp: 2, message: { mid: "m2" } },
              { sender: { id: "PSID2" }, timestamp: 3, delivery: { watermark: 1 } },
              { sender: { id: "PSID3" }, timestamp: 4, read: { watermark: 1 } },
              { sender: { id: "PSID4" }, timestamp: 5, message: { text: "no mid" } },
            ],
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
