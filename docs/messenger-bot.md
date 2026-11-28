# Messenger vote bot (no-send scaffold)

1:1 Page↔PSID webhook only. **No Send API / Graph API calls** in this scaffold — the app receives Meta webhooks, verifies them, dedupes events, and can record a PSID→seat opt-in. Outbound Messenger messages are intentionally absent until App Review grants `pages_messaging` Advanced Access and a follow-up ships the Send path.

## Routes

- `GET /api/meta/webhook` — Meta verification handshake. Returns `hub.challenge` as plain text when `hub.mode=subscribe` and `hub.verify_token` matches `META_VERIFY_TOKEN` (timing-safe). Fail closed if the env var is unset → **403**.
- `POST /api/meta/webhook` — Reads the **raw** body, verifies `X-Hub-Signature-256` (`sha256=<hex>` HMAC-SHA256 with `META_APP_SECRET`) via `crypto.timingSafeEqual` (+ length check). Missing/invalid signature or unset secret → **401/403**, no work. On success, parses `object === "page"` messaging events, inserts into `meta_webhook_events` (`ON CONFLICT DO NOTHING` on `event_key`), and may link a seat when an opt-in/postback/referral carries a valid `ref`.

Node runtime only (`runtime = "nodejs"`).

## Tables

- `meta_webhook_events` — idempotency: `event_key` (message `mid`, or hash of psid+timestamp+kind), `page_id`, `psid`, `kind`, `received_at`. No message text.
- `messenger_links` — PSID→seat (`members.id` FK), `page_id`, one-time `ref_nonce`, unique on `(psid, page_id)`, `(member_id, page_id)`, and `ref_nonce`.

## Opt-in `ref` tokens

Helpers in `src/lib/meta/ref-token.ts`:

- `createMessengerRefToken` / `verifyMessengerRefToken` — HMAC over seat id + expiry + nonce with `META_REF_SECRET`.
- `buildMessengerOptInUrl` — `https://m.me/<META_PAGE_USERNAME>?ref=<token>`.

Expired, forged, or replayed (same nonce) tokens are rejected. Organizer “copy m.me link” UI is deferred; mint via the helper when needed.

## Env (names only — set in Vercel)

| Name | Role |
|------|------|
| `META_VERIFY_TOKEN` | Webhook verify handshake |
| `META_APP_SECRET` | `X-Hub-Signature-256` |
| `META_REF_SECRET` | Signed m.me `ref` tokens |
| `META_PAGE_USERNAME` | Page handle for m.me URLs |

## What this is not

- No group Messenger bots (unsupported on consumer Send API).
- No casting binding votes inside Messenger yet — Quorum ballot remains source of truth.
- No outbound DMs from this PR.
