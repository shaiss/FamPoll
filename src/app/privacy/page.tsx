import type { Metadata } from "next";
import Link from "next/link";
import { LegalFooter } from "@/components/legal-footer";
import { Wordmark } from "@/components/wordmark";
import { brand } from "@/lib/brand";
import { LEGAL_CONTACT_EMAIL, LEGAL_PRIVACY_UPDATED } from "@/lib/legal";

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
        ) stores and how that data is used.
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

      <h2 className={h2}>Who uses {name}</h2>
      <p className={p}>
        {name} is used by organizers and the people they invite. Organizers can create seats for
        guests — including personal-link seats for people who vote without signing in — and enter a
        display name for each seat. Votes cast from those seats are stored like any other ballot.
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
          organizer, guest flags, and personal-link seats (a personal-link token plus the{" "}
          <code className="text-[13px]">fp_seat</code> cookie after claim) that organizers mint so
          people can vote without signing in.
        </li>
        <li>
          <strong className="font-semibold text-ink">Events, decisions, rounds, and ballots.</strong>{" "}
          Titles, options, round settings, votes (including optional hidden ballots and ranks), activity
          log lines, and related timestamps that organizers and voters create while using the app.
        </li>
        <li>
          <strong className="font-semibold text-ink">Cookies.</strong>{" "}
          <code className="text-[13px]">fp_seat</code> (HttpOnly, about two years) remembers a claimed
          personal-link seat; <code className="text-[13px]">fp_group</code> (HttpOnly, about one year)
          remembers which group is active; Clerk sets its own auth cookies for signed-in sessions.
        </li>
        <li>
          <strong className="font-semibold text-ink">Organizer email for reminders.</strong> If reminder
          email is configured and an organizer opts a decision into reminders, we email that
          organizer&apos;s stored address about open rounds. Those emails list who still needs to vote
          (by display name) and may include personal <code className="text-[13px]">/p/</code> voting
          links for pending personal-link seats. Family members are not emailed.
        </li>
        <li>
          <strong className="font-semibold text-ink">Payments.</strong> Optional payment flows (when
          enabled) are processed by Stripe. Card details are handled by Stripe; we do not store full
          card numbers in our database.
        </li>
        <li>
          <strong className="font-semibold text-ink">Optional feedback.</strong> If you submit in-app
          feedback, we store the sanitized message and, for abuse response only, a link to your account
          and group. When the feedback-to-GitHub path is configured and an owner approves a submission,
          a public GitHub issue is created without your name or email.
        </li>
      </ul>

      <h2 className={h2}>Public pages anyone with the link can open</h2>
      <ul className={ul}>
        <li>
          <strong className="font-semibold text-ink">Event share summary (<code className="text-[13px]">/s/…</code>).</strong>{" "}
          Anyone with the share link can see the family name, event details, decision titles and
          outcomes, activity-log lines (which often include member display names), and a join link that
          carries the group&apos;s invite code.
        </li>
        <li>
          <strong className="font-semibold text-ink">Invite page (<code className="text-[13px]">/join/…</code>).</strong>{" "}
          Anyone with the invite link can see the group name and the display names of seats already in
          the group.
        </li>
      </ul>

      <h2 className={h2}>Messenger</h2>
      <p className={p}>
        When Messenger is enabled for the {name} Facebook Page, messaging the Page can create a link
        between your Messenger identity and a family seat so we can reply with your ballot link. In
        that case we receive and may store your Page-scoped ID (PSID), the Page ID, message IDs (or
        equivalent event keys), timestamps, and the seat the opt-in is linked to. We do not receive or
        store phone numbers from that flow, and we do not keep message text — only the delivery
        identifiers needed to avoid duplicates and to link a seat. We delete records of individual
        Messenger deliveries automatically, about once a day, after 30 days; email us if you want
        them removed sooner. The link between your Messenger account and your seat stays until you
        leave the group, an organizer removes your seat, or you email us to remove it. This applies
        when the Messenger integration is turned on; until then that Messenger data is not collected.
      </p>

      <h2 className={h2}>Why we use data</h2>
      <p className={p}>
        We use this data to run family voting: authenticate people, show who is in a group, record
        ballots and results, email organizers about open rounds when they ask for reminders, optionally
        share recent event titles, decision titles, and share URLs with a family dashboard when that
        integration is configured, process optional payments through Stripe, and — when Messenger is
        enabled — deliver a ballot link in chat. We do not sell personal data.
      </p>

      <h2 className={h2}>Processors</h2>
      <ul className={ul}>
        <li>
          <strong className="font-semibold text-ink">Clerk</strong> — sign-in and account identity.
        </li>
        <li>
          <strong className="font-semibold text-ink">Vercel</strong> — hosting and application runtime
          (including ordinary request logs for the deployment).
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
          <strong className="font-semibold text-ink">GitHub</strong> — public issues created from
          approved feedback, when that bridge is configured.
        </li>
        <li>
          <strong className="font-semibold text-ink">Meta</strong> — Messenger delivery to the Page,
          when Messenger is enabled.
        </li>
      </ul>
      <p className={p}>
        When the family dashboard integration is configured, recent event titles, decision titles, and
        event share links are shared with it.
      </p>

      <h2 className={h2}>Retention and security</h2>
      <p className={p}>
        We keep account, group, event, and ballot data while the group and product need it to show a
        coherent voting history. Leaving a group or having an organizer remove your seat deletes the
        seat and any ballots still in open rounds; ballots in closed rounds stay (with the seat link
        cleared) so settled counts do not change — unless you are the only signed-in member of the
        group, in which case leaving deletes the whole group and its history. If a group is deleted,
        sanitized feedback already submitted from that group is kept (without linking it back to the
        group). We protect access with Clerk sessions and the cookies above, limit organizer-only
        actions in the app, and keep secrets out of the client. We do not claim specific certifications
        on this page.
      </p>

      <h2 id="data-deletion" className={h2}>
        How to delete your data
      </h2>
      <ol className="mt-3 list-decimal space-y-2 pl-5 text-[15px] leading-relaxed text-ink-2">
        <li>
          <strong className="font-semibold text-ink">In the app.</strong> You can leave a group, or an
          organizer can remove your seat (including a personal-link or guest seat). That deletes the
          seat and removes that seat&apos;s ballots in rounds that are still open. Ballots already in
          closed rounds stay on file without naming the seat, so past results do not shift — unless you
          are the only signed-in member of the group, in which case leaving deletes the whole group,
          including its closed-round ballots.           While the group remains, names already in the activity log (shown on the public share
          page) and any events or options you created stay unless you email us to have them
          removed. Leaving or removing a seat does not by itself delete your signed-in account.
        </li>
        <li>
          <strong className="font-semibold text-ink">By email (manual).</strong> Email{" "}
          <a className="font-semibold underline underline-offset-2" href={`mailto:${LEGAL_CONTACT_EMAIL}`}>
            {LEGAL_CONTACT_EMAIL}
          </a>{" "}
          from the address on your {name} account (or, for a personal-link seat, ask your organizer or
          email us with the family / group name) and ask us to delete your {name} account, seats, and
          any linked Messenger ID. An operator handles that request by hand — there is no automated
          account-wipe button — then confirms by email when it is done.
        </li>
        <li>
          To stop further Messenger messages from the Page, block or turn off messages from the Page
          in Messenger. Deleting the conversation only removes the thread from your view; it does not
          stop the Page from messaging you later. Separately email us if you also want the stored
          PSID↔seat link removed from {name}.
        </li>
      </ol>

      <h2 className={h2}>Contact</h2>
      <p className={p}>
        Privacy and deletion requests:{" "}
        <a className="font-semibold underline underline-offset-2" href={`mailto:${LEGAL_CONTACT_EMAIL}`}>
          {LEGAL_CONTACT_EMAIL}
        </a>
        .
      </p>

      <p className="mt-8 text-xs text-ink-3">Last updated: {LEGAL_PRIVACY_UPDATED}</p>

      <div className="mt-8 flex flex-col gap-3 border-t border-line pt-6">
        <Link href="/" className="text-sm font-semibold text-ink-2 underline-offset-2 hover:underline">
          ← Back home
        </Link>
        <LegalFooter />
      </div>
    </main>
  );
}
