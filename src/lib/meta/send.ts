import { brand } from "@/lib/brand";

/** Graph API version for Page Send (user-initiated RESPONSE only). */
export const META_GRAPH_VERSION = "v27.0";

/** Per-PSID throttle window for outbound replies. */
export const OUTBOUND_THROTTLE_MS = 10_000;

/** Meta user-initiated RESPONSE messaging window (24 hours). */
export const MESSAGING_WINDOW_MS = 24 * 60 * 60 * 1000;

/** Allowed inbound timestamp skew into the future (clock drift). */
export const MAX_CLOCK_SKEW_MS = 5 * 60 * 1000;

/**
 * True when a RESPONSE send is still allowed for an inbound message timestamp
 * (Meta event `timestamp`, milliseconds). Fail closed on missing/invalid,
 * timestamps older than 24h, or more than MAX_CLOCK_SKEW_MS in the future.
 * Exactly 24h or older is outside the window.
 */
export function isWithinResponseWindow(
  inboundTimestampMs: number | null | undefined,
  nowMs: number,
): boolean {
  if (typeof inboundTimestampMs !== "number" || !Number.isFinite(inboundTimestampMs) || inboundTimestampMs <= 0) {
    return false;
  }
  if (!Number.isFinite(nowMs)) return false;
  if (inboundTimestampMs > nowMs + MAX_CLOCK_SKEW_MS) return false;
  return nowMs - inboundTimestampMs < MESSAGING_WINDOW_MS;
}

export type MessengerButtonMessage = {
  attachment: {
    type: "template";
    payload: {
      template_type: "button";
      text: string;
      buttons: Array<{ type: "web_url"; url: string; title: string }>;
    };
  };
};

export type MessengerTextMessage = { text: string };

export type MessengerSendBody = {
  recipient: { id: string };
  messaging_type: "RESPONSE";
  message: MessengerTextMessage | MessengerButtonMessage;
};

/**
 * Build the user-initiated reply body. Linked seats get disclosure + a URL
 * button to their own `/p/<token>` only. Unlinked: disclosure + ask organizer
 * for the Messenger opt-in (m.me) link — never a name picker, another seat's
 * data, or a `/p/` voting URL (that only sets a browser cookie and does not
 * create a PSID↔seat link).
 */
export function buildInboundReplyMessage(args: {
  personalVoteUrl: string | null;
  brandName?: string;
}): MessengerTextMessage | MessengerButtonMessage {
  const name = args.brandName ?? brand.name;
  const disclosure = `I'm the ${name} bot.`;
  if (args.personalVoteUrl) {
    return {
      attachment: {
        type: "template",
        payload: {
          template_type: "button",
          text: `${disclosure} Open your ballot to vote.`,
          buttons: [{ type: "web_url", url: args.personalVoteUrl, title: "Open your ballot" }],
        },
      },
    };
  }
  return {
    text: `${disclosure} Ask your organizer for your Messenger opt-in link, open it here, then message again.`,
  };
}

export function graphMessagesUrl(pageId: string): string {
  return `https://graph.facebook.com/${META_GRAPH_VERSION}/${encodeURIComponent(pageId)}/messages`;
}

export type SendPageMessageArgs = {
  pageId: string;
  pageToken: string;
  recipientPsid: string;
  message: MessengerTextMessage | MessengerButtonMessage;
  /** Injectable for tests. */
  fetchImpl?: typeof fetch;
};

/**
 * Send a RESPONSE message to the inbound sender. Never logs the token, body,
 * or PSID. Returns whether the Graph call succeeded.
 */
export async function sendPageMessage(args: SendPageMessageArgs): Promise<"sent" | "failed"> {
  const body: MessengerSendBody = {
    recipient: { id: args.recipientPsid },
    messaging_type: "RESPONSE",
    message: args.message,
  };
  const fetchImpl = args.fetchImpl ?? fetch;
  try {
    const res = await fetchImpl(graphMessagesUrl(args.pageId), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${args.pageToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10000),
    });
    return res.ok ? "sent" : "failed";
  } catch {
    return "failed";
  }
}
