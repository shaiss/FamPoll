import type { Metadata } from "next";
import Link from "next/link";
import { LegalFooter } from "@/components/legal-footer";
import { Wordmark } from "@/components/wordmark";
import { brand } from "@/lib/brand";
import { LEGAL_CONTACT_EMAIL, LEGAL_LAST_UPDATED } from "@/lib/legal";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Privacy",
  robots: { index: true, follow: true },
  description: `How ${brand.name} handles account, family voting, and related data.`,
};

const h2 = "mt-8 font-display text-xl font-bold text-ink";
const p = "mt-3 text-[15px] leading-relaxed text-ink-2";
const ul = "mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-ink-2";

export default function PrivacyPage() {
  const name = brand.name;
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-10 pt-10">
      <Wordmark href="/" />
      <h1 className="mt-8 font-display text-[32px] font-bold leading-tight tracking-[-0.02em] text-ink">
        Privacy
      </h1>
      <p className={p}>
        This page describes what {name} (at{" "}
        <a className="font-semibold underline underline-offset-2" href="https://quorum.family">
          quorum.family
        </a>
        ) stores and how that data is used. It is written to match the product as built — not a
        marketing claim.
      </p>

      <h2 className={h2}>Who we are</h2>
      <p className={p}>
        {name} is a small family voting product: decisions grouped under events, settled in rounds.
        The service is operated from quorum.family. For questions about this policy, email{" "}
        <a className="font-semibold underline underline-offset-2" href={`mailto:${LEGAL_CONTACT_EMAIL}`}>
          {LEGAL_CONTACT_EMAIL}
        </a>
        .
      </p>

      <h2 className={h2}>What we collect</h2>
      <ul className={ul}>
        <li>
          <strong className="font-semibold text-ink">Account.</strong> When you sign in, Clerk
          provides an account identifier; we store your display name, optional profile photo URL, and
          email address in our database so your family can see who voted and so organizers can receive
          reminders.
        </li>
        <li>
          <strong className="font-semibold text-ink">Family groups and seats.</strong> Group names,
          invite codes, seat display names, roles (organizer or member), proxy seats managed by an
          adult, guest flags, and personal-link seats (token and session cookie) that organizers mint
          so relatives can vote without signing in.
        </li>
        <li>
          <strong className="font-semibold text-ink">Events, decisions, rounds, and ballots.</strong>{" "}
          Titles, options, round settings, votes (including optional hidden ballots and ranks), activity
          log lines, and related timestamps that organizers and voters create while using the app.
        </li>
        <li>
          <strong className="font-semibold text-ink">Organizer email for reminders.</strong> If reminder
          email is configured and an organizer opts a decision into reminders, we email that
          organizer&apos;s stored address about open rounds. Family members are not emailed.
        </li>
        <li>
          <strong className="font-semibold text-ink">Payments.</strong> Optional payment flows (when
          enabled) are processed by Stripe. Card details are handled by Stripe; we do not store full
          card numbers in our database.
        </li>
        <li>
          <strong className="font-semibold text-ink">Optional feedback.</strong> If you submit in-app
          feedback, we store the sanitized message and, for abuse response only, a link to your account
          and group. Public GitHub issues created from feedback do not include your name or email.
        </li>
      </ul>

      <h2 className={h2}>Messenger</h2>
      <p className={p}>
        When Messenger is enabled for the {name} Facebook Page, messaging the Page can create a link
        between your Messenger identity and a family seat so we can reply with your ballot link. In
        that case we receive and may store your Page-scoped ID (PSID), the Page ID, message IDs (or
        equivalent event keys), timestamps, and the seat the opt-in is linked to. We do not receive or
        store phone numbers from that flow, and we do not keep message text — only delivery identifiers
        needed for idempotency and linking. This applies when the Messenger integration is turned on;
        until then those tables and webhooks are inactive.
      </p>

      <h2 className={h2}>Why we use data</h2>
      <p className={p}>
        We use this data to run family voting: authenticate people, show who is in a group, record
        ballots and results, email organizers about open rounds when they ask for reminders, process
        optional payments through Stripe, and — when Messenger is enabled — deliver a ballot link in
        chat. We do not sell personal data.
      </p>

      <h2 className={h2}>Processors</h2>
      <ul className={ul}>
        <li>
          <strong className="font-semibold text-ink">Clerk</strong> — sign-in and account identity.
        </li>
        <li>
          <strong className="font-semibold text-ink">Vercel</strong> — hosting and application runtime.
        </li>
        <li>
          <strong className="font-semibold text-ink">Postgres database host</strong> — stores the app
          data described above.
        </li>
        <li>
          <strong className="font-semibold text-ink">Resend</strong> — organizer reminder email, when
          mail is configured.
        </li>
        <li>
          <strong className="font-semibold text-ink">Stripe</strong> — optional payments, when enabled.
        </li>
        <li>
          <strong className="font-semibold text-ink">Meta</strong> — Messenger delivery to the Page,
          when Messenger is enabled.
        </li>
      </ul>

      <h2 className={h2}>Retention and security</h2>
      <p className={p}>
        We keep account, group, event, and ballot data while the group and product need it to show a
        coherent voting history. When someone leaves a group, open-round ballots for that seat are
        removed; closed-round ballots may stay with the seat link cleared so settled counts do not
        change. We protect access with signed-in sessions (and seat cookies for personal links),
        limit organizer-only actions in the app, and keep secrets out of the client. We do not claim
        specific certifications on this page.
      </p>

      <h2 id="data-deletion" className={h2}>
        How to delete your data
      </h2>
      <ol className="mt-3 list-decimal space-y-2 pl-5 text-[15px] leading-relaxed text-ink-2">
        <li>
          Email{" "}
          <a className="font-semibold underline underline-offset-2" href={`mailto:${LEGAL_CONTACT_EMAIL}`}>
            {LEGAL_CONTACT_EMAIL}
          </a>{" "}
          from the address on your {name} account, and ask us to delete your {name} account, seats, and
          any linked Messenger ID.
        </li>
        <li>
          If you only use a personal voting link (no sign-in), ask your group&apos;s organizer to remove
          your seat, or email us from any address and include the family / group name so we can find
          the seat.
        </li>
        <li>
          We will delete or de-identify the data we hold for you and confirm by email when that is
          done.
        </li>
        <li>
          To stop further Messenger messages from the Page, block or turn off messages from the Page
          in Messenger. Deleting the conversation only removes the thread from your view; it does not
          stop the Page from messaging you later. Separately email us if you also want the stored
          PSID↔seat link removed from {name}.
        </li>
      </ol>

      <h2 className={h2}>Children</h2>
      {/* TODO(Shai): decide product stance on children's accounts / COPPA before claiming a kids policy */}
      <p className={p}>
        {name} is used inside family groups. Organizers can create seats for relatives who do not sign
        in themselves. We have not published a separate children&apos;s privacy policy on this page.
      </p>

      <h2 className={h2}>Contact</h2>
      <p className={p}>
        Privacy and deletion requests:{" "}
        <a className="font-semibold underline underline-offset-2" href={`mailto:${LEGAL_CONTACT_EMAIL}`}>
          {LEGAL_CONTACT_EMAIL}
        </a>
        .
      </p>

      <p className="mt-8 text-xs text-ink-3">Last updated: {LEGAL_LAST_UPDATED}</p>

      <div className="mt-8 flex flex-col gap-3 border-t border-line pt-6">
        <Link href="/" className="text-sm font-semibold text-ink-2 underline-offset-2 hover:underline">
          ← Back home
        </Link>
        <LegalFooter />
      </div>
    </main>
  );
}
