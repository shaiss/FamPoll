# Messenger vote bot

1:1 Page↔PSID webhook with **user-initiated RESPONSE replies only**. The app verifies Meta webhooks, dedupes events, records PSID→seat opt-in via signed m.me `ref` tokens, and may reply once to an inbound user message (disclosure + optional personal `/p/` button). No message tags, no proactive/bulk sends, no group behavior.

## Routes

- `GET /api/meta/webhook` — Meta verification handshake. Returns `hub.challenge` as plain text when `hub.mode=subscribe` and `hub.verify_token` matches `META_VERIFY_TOKEN` (timing-safe). Fail closed if unset → **403**.
- `POST /api/meta/webhook` — Verifies `X-Hub-Signature-256` against the **raw body bytes** and `META_APP_SECRET`. Missing/invalid signature or unset secret → **401/403**, no work.

### Status codes after a valid signature

| Outcome | Status |
|---------|--------|
| Event transaction commits, or event is a duplicate (`event_key` already claimed) | **200** |
| DB transaction fails / rolls back | **500** (Meta retries; `event_key` dedupe keeps retries safe) |
| Send API failure **after** a successful commit | **200** (logged with a static string; send is **not** retried inline) |

## Inbound processing

1. Parse `object === "page"` messaging events (skip echoes, Page-self, delivery/read, events with no reliable key).
2. **Page gate:** only `entry.id === META_PAGE_ID` is processed. Foreign Page ids are skipped (static log, no IDs). If `META_PAGE_ID` is unset, return **200** after signature verify and process nothing.
3. Per matching event, **one DB transaction**: claim `meta_webhook_events` → optional seat link on optin/postback/referral `ref` → for `message` events, mark `outbound_at` when a reply is committed.
4. After commit, call Graph `POST /{META_PAGE_ID}/messages` with `messaging_type: RESPONSE` to that event’s sender PSID only (24h window). Send requires **both** `META_PAGE_TOKEN` and `META_PAGE_ID`; either missing → skip send (fail safe). The Send URL always uses the env Page id, never a foreign `entry.id`.

### Reply content

- Always: short bot disclosure (`I'm the {brand} bot.`).
- If PSID is linked to a live named seat with a personal link: URL button to `https://quorum.family/p/<token>` (that seat only).
- If not linked: ask them to get their **Messenger opt-in (m.me) link** from their organizer — never a `/p/` voting URL (cookie only; does not link PSID), never guess a seat, no public name picker.

## Tables

- `meta_webhook_events` — idempotency: `event_key` (message `mid`, or hash of **page_id+psid+timestamp+kind**), `page_id`, `psid`, `kind`, `received_at`, `outbound_at`. No message text. Rows older than **30 days** are pruned on `GET /api/tick`.
- `messenger_links` — PSID→seat (`members.id` FK), `page_id`, one-time `ref_nonce`, unique on `(psid, page_id)`, `(member_id, page_id)`, and `ref_nonce`.

## Opt-in `ref` tokens

Meta-safe charset (alphanumeric + `-` / `_` / `=` only): `v1-<memberId>-<exp>-<nonceHex>-<hmacHex>`.

- `createMessengerRefToken` / `verifyMessengerRefToken` / `buildMessengerOptInUrl` / `mintMessengerOptInLink`
- Organizers mint per named (link) seat from the People roster (`mintMessengerOptIn` server action). Default TTL 30 minutes. Fail closed when `META_REF_SECRET` or `META_PAGE_USERNAME` is unset (Preview has neither).
- REPL mint (ops only): `buildMessengerOptInUrl({ pageHandle: process.env.META_PAGE_USERNAME!, memberId, secret: process.env.META_REF_SECRET! })`

## Env (names only — set in Vercel by humans)

| Name | Role |
|------|------|
| `META_VERIFY_TOKEN` | Webhook verify handshake |
| `META_APP_SECRET` | `X-Hub-Signature-256` |
| `META_REF_SECRET` | Signed m.me `ref` tokens |
| `META_PAGE_USERNAME` | Page handle for m.me URLs |
| `META_PAGE_ID` | Allowed Page id (webhook gate) and Graph Send path `/{META_PAGE_ID}/messages` |
| `META_PAGE_TOKEN` | Page access token for RESPONSE sends (**server-only**, never `NEXT_PUBLIC_`) |

## What this is not

- No group Messenger bots (unsupported on consumer Send API).
- No casting binding votes inside Messenger — Quorum ballot remains source of truth.
- No message tags, marketing blasts, or proactive outreach.
- No in-app “Connect Facebook Page” flow — Page subscription + token are configured by the owner in App Dashboard / Graph API Explorer.
