import { NextResponse } from "next/server";
import { brand } from "@/lib/brand";
import { env, hasDatabase, hasMetaAppSecret, hasMetaVerifyToken } from "@/lib/env";
import { parsePageMessagingEvents } from "@/lib/meta/events";
import { logMeta } from "@/lib/meta/log";
import { processMessagingEvents } from "@/lib/meta/persist";
import { verifyMetaHubChallenge, verifyMetaSignature } from "@/lib/meta/signature";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Meta Page webhook.
 *
 * GET — verification handshake: return hub.challenge only when mode=subscribe
 * and hub.verify_token matches META_VERIFY_TOKEN (timing-safe). Fail closed
 * when the env var is unset.
 *
 * POST — verify X-Hub-Signature-256 against the raw body bytes + META_APP_SECRET.
 * On success: claim events (idempotent), optional PSID→seat opt-in, and for
 * inbound user messages a single user-initiated RESPONSE reply (no tags,
 * no proactive sends). Status after a valid signature:
 * - 200 when every event transaction commits or is a duplicate
 * - 500 when a DB transaction fails/rolls back (Meta retries; event_key dedupes)
 * - Send API failures after commit → 200 (logged statically; not retried inline)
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
  // Raw bytes — avoid UTF-8/BOM re-decoding skewing the HMAC.
  const rawBody = Buffer.from(await req.arrayBuffer());
  if (!verifyMetaSignature(rawBody, signature, env.metaAppSecret)) {
    return NextResponse.json({ ok: false, error: "invalid signature" }, { status: 401 });
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody.toString("utf8")) as unknown;
  } catch {
    return NextResponse.json({ ok: true, ignored: "invalid json" });
  }

  // Signature OK. Without META_PAGE_ID we acknowledge but do no claim/link/send.
  if (!env.metaPageId.trim()) {
    logMeta("page id unset; skip processing");
    return NextResponse.json({ ok: true, claimed: 0, linked: 0, skipped: 0, replied: 0 });
  }

  const events = parsePageMessagingEvents(parsed);
  if (events.length === 0 || !hasDatabase) {
    return NextResponse.json({ ok: true, claimed: 0, linked: 0, skipped: 0, replied: 0 });
  }

  try {
    const result = await processMessagingEvents(events, {
      refSecret: env.metaRefSecret,
      pageToken: env.metaPageToken,
      pageIdEnv: env.metaPageId,
      appBase: env.appUrl || "https://quorum.family",
      brandName: brand.name,
    });
    if (result.txnFailed) {
      return NextResponse.json({ ok: false, error: "process failed", ...result }, { status: 500 });
    }
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    logMeta("process failed", err);
    return NextResponse.json({ ok: false, error: "process failed" }, { status: 500 });
  }
}
