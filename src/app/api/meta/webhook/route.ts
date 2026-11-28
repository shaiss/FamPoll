import { NextResponse } from "next/server";
import { env, hasDatabase, hasMetaAppSecret, hasMetaVerifyToken } from "@/lib/env";
import { parsePageMessagingEvents } from "@/lib/meta/events";
import { processMessagingEvents } from "@/lib/meta/persist";
import { verifyMetaHubChallenge, verifyMetaSignature } from "@/lib/meta/signature";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Meta Page webhook (no-send scaffold).
 *
 * GET — verification handshake: return hub.challenge only when mode=subscribe
 * and hub.verify_token matches META_VERIFY_TOKEN (timing-safe). Fail closed
 * when the env var is unset.
 *
 * POST — read the raw body, verify X-Hub-Signature-256 against META_APP_SECRET,
 * then record messaging events for idempotency and optional PSID→seat opt-in.
 * Never calls the Send API or Graph API. Stores no message text and no PII
 * beyond the page-scoped id (PSID).
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const challenge = verifyMetaHubChallenge({
    mode: url.searchParams.get("hub.mode"),
    verifyToken: url.searchParams.get("hub.verify_token"),
    challenge: url.searchParams.get("hub.challenge"),
    expectedToken: hasMetaVerifyToken ? env.metaVerifyToken : null,
  });
  if (challenge === null) {
    return new NextResponse("Forbidden", { status: 403 });
  }
  return new NextResponse(challenge, {
    status: 200,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

export async function POST(req: Request) {
  if (!hasMetaAppSecret) {
    return NextResponse.json({ ok: false, error: "not configured" }, { status: 403 });
  }

  const signature = req.headers.get("x-hub-signature-256");
  const rawBody = await req.text();
  if (!verifyMetaSignature(rawBody, signature, env.metaAppSecret)) {
    return NextResponse.json({ ok: false, error: "invalid signature" }, { status: 401 });
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody) as unknown;
  } catch {
    // Valid signature but unparseable — acknowledge so Meta does not retry forever.
    return NextResponse.json({ ok: true, ignored: "invalid json" });
  }

  const events = parsePageMessagingEvents(parsed);
  if (events.length === 0 || !hasDatabase) {
    return NextResponse.json({ ok: true, claimed: 0, linked: 0, skipped: 0 });
  }

  try {
    const result = await processMessagingEvents(events, { refSecret: env.metaRefSecret });
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    // Log type only — never dump the body (could contain message text).
    console.error("[meta webhook] process failed", err instanceof Error ? err.message : "unknown");
    // Still 200 after a valid signature so Meta does not disable the subscription
    // on a transient DB blip; events can be retried by Meta if we return 5xx,
    // but duplicates are handled by event_key.
    return NextResponse.json({ ok: false, error: "process failed" }, { status: 500 });
  }
}
