/**
 * Environment helpers. The app is designed to deploy green with no secrets set:
 * every integration is optional at build time and lights up when its variables exist.
 */
export const env = {
  clerkPublishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "",
  clerkSecretKey: process.env.CLERK_SECRET_KEY ?? "",
  databaseUrl: process.env.DATABASE_URL ?? "",
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "",
  // Optional organizer-reminder email. Absent by default; the whole path is a no-op without these.
  resendApiKey: process.env.RESEND_API_KEY ?? "",
  resendFromEmail: process.env.RESEND_FROM_EMAIL ?? "",
  // Shared secret an external pinger passes to /api/tick to run the reminder sweep.
  cronSecret: process.env.CRON_SECRET ?? "",
  // Shared secret famdash (or any FeedClient) passes to GET /api/feed/recent.
  // Server-only. Absent → every feed request is 401.
  fampollApiKey: process.env.FAMPOLL_API_KEY ?? "",
  // Feedback → GitHub issues. Server-only: a fine-grained PAT (Issues:write on the
  // one repo, under a dedicated machine account) and the target "owner/repo".
  // Never NEXT_PUBLIC_ — that would inline the token into the client bundle.
  githubFeedbackToken: process.env.GITHUB_FEEDBACK_TOKEN ?? "",
  githubFeedbackRepo: process.env.GITHUB_FEEDBACK_REPO ?? "",
  githubFeedbackLabels: process.env.GITHUB_FEEDBACK_LABELS ?? "",
  // Who may open the feedback review queue: a comma-separated allowlist of emails.
  // Empty means no one — the review page stays closed until an owner is named.
  feedbackAdminEmails: process.env.FEEDBACK_ADMIN_EMAILS ?? "",
  // Stripe (Vercel Marketplace). Optional: smoke checkout and webhook stay inert
  // until these are present. Never commit real keys — only placeholders in .env.example.
  stripeSecretKey: process.env.STRIPE_SECRET_KEY ?? "",
  stripePublishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? "",
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET ?? "",
  // Explicit smoke gate for /app/billing/smoke. Must be exactly "1"; unset in
  // production so Marketplace Stripe keys alone cannot expose the smoke UI.
  stripeSmokeEnabled: process.env.STRIPE_SMOKE_ENABLED ?? "",
  // Meta Messenger Page webhook + user-initiated RESPONSE replies. All optional
  // at boot: unset → GET verify fails closed (403), POST signature check fails
  // closed (403/401); missing META_PAGE_TOKEN skips Send (fail safe).
  // Never commit values — names only in .env.example; set in Vercel by humans.
  // META_PAGE_TOKEN is server-only (never NEXT_PUBLIC_).
  metaVerifyToken: process.env.META_VERIFY_TOKEN ?? "",
  metaAppSecret: process.env.META_APP_SECRET ?? "",
  /** HMAC secret for short-lived m.me `ref` tokens (PSID→seat opt-in). */
  metaRefSecret: process.env.META_REF_SECRET ?? "",
  /** Page username used when building https://m.me/<handle>?ref=… links. */
  metaPageUsername: process.env.META_PAGE_USERNAME ?? "",
  /** Page id for Graph Send URL (and optional m.me handle fallback). */
  metaPageId: process.env.META_PAGE_ID ?? "",
  /** Page access token for user-initiated RESPONSE sends. Server-only. */
  metaPageToken: process.env.META_PAGE_TOKEN ?? "",
};

export const hasClerk = Boolean(env.clerkPublishableKey && env.clerkSecretKey);
export const hasClerkPublishable = Boolean(env.clerkPublishableKey);
export const hasDatabase = Boolean(env.databaseUrl);
export const isConfigured = hasClerk && hasDatabase;
/** Organizer reminders can send only when a mail provider and sender are set. */
export const hasMailer = Boolean(env.resendApiKey && env.resendFromEmail);
/** The reminder sweep endpoint accepts a ping only when a secret is set to guard it. */
export const hasReminderCron = Boolean(env.cronSecret);
/** Famdash feed is served only when an API key is set to guard it. */
export const hasFampollApiKey = Boolean(env.fampollApiKey);

/** The feedback bridge is live only when both the token and the target repo are set. */
export const hasGithubFeedback = Boolean(env.githubFeedbackToken && env.githubFeedbackRepo);

/** Server Stripe SDK can run when the secret key is present. */
export const hasStripe = Boolean(env.stripeSecretKey);
/** Embedded Checkout can mount when the publishable key is present. */
export const hasStripePublishable = Boolean(env.stripePublishableKey);
/** Webhook signature verification is live when the signing secret is present. */
export const hasStripeWebhook = Boolean(env.stripeWebhookSecret);
/** Smoke billing UI + checkout route are reachable only when STRIPE_SMOKE_ENABLED=1. */
export const hasStripeSmokeEnabled = env.stripeSmokeEnabled === "1";

/** Meta webhook GET verify is live only when META_VERIFY_TOKEN is set. */
export const hasMetaVerifyToken = Boolean(env.metaVerifyToken);
/** Meta webhook POST signature check is live only when META_APP_SECRET is set. */
export const hasMetaAppSecret = Boolean(env.metaAppSecret);
/** m.me opt-in refs can be minted only when META_REF_SECRET is set. */
export const hasMetaRefSecret = Boolean(env.metaRefSecret);
/** Page handle for m.me links when META_PAGE_USERNAME is set. */
export const hasMetaPageUsername = Boolean(env.metaPageUsername);
/** Graph Send can run when META_PAGE_TOKEN is set (server-only). */
export const hasMetaPageToken = Boolean(env.metaPageToken);
/** Page id present for Graph path / m.me. */
export const hasMetaPageId = Boolean(env.metaPageId);

/** The owner allowlist, normalized. Never returns the raw string. */
export function feedbackAdminEmails(): string[] {
  return env.feedbackAdminEmails
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

/** True when `email` is on the review-queue allowlist (case-insensitive). */
export function isFeedbackAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return feedbackAdminEmails().includes(email.trim().toLowerCase());
}

export type SetupStatus = {
  clerkPublishableKey: boolean;
  clerkSecretKey: boolean;
  databaseUrl: boolean;
  appUrl: boolean;
  mailer: boolean;
  reminderCron: boolean;
  fampollApiKey: boolean;
  githubFeedbackToken: boolean;
  githubFeedbackRepo: boolean;
  feedbackAdminEmails: boolean;
};

/** Presence only. Never returns the values themselves. */
export function setupStatus(): SetupStatus {
  return {
    clerkPublishableKey: Boolean(env.clerkPublishableKey),
    clerkSecretKey: Boolean(env.clerkSecretKey),
    databaseUrl: Boolean(env.databaseUrl),
    appUrl: Boolean(env.appUrl),
    mailer: hasMailer,
    reminderCron: hasReminderCron,
    fampollApiKey: hasFampollApiKey,
    githubFeedbackToken: Boolean(env.githubFeedbackToken),
    githubFeedbackRepo: Boolean(env.githubFeedbackRepo),
    feedbackAdminEmails: Boolean(env.feedbackAdminEmails),
  };
}
