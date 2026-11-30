import type { Metadata } from "next";
import Link from "next/link";
import { LegalFooter } from "@/components/legal-footer";
import { Wordmark } from "@/components/wordmark";
import { brand } from "@/lib/brand";
import { LEGAL_CONTACT_EMAIL, LEGAL_TERMS_UPDATED } from "@/lib/legal";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Terms",
  robots: { index: true, follow: true },
  description: `Terms of use for ${brand.name}, a family voting product.`,
};

const h2 = "mt-8 font-display text-xl font-bold text-ink";
const p = "mt-3 text-[15px] leading-relaxed text-ink-2";

export default function TermsPage() {
  const name = brand.name;
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-10 pt-10">
      <Wordmark href="/" />
      <h1 className="mt-8 font-display text-[32px] font-bold leading-tight tracking-[-0.02em] text-ink">
        Terms of use
      </h1>
      <p className={p}>
        These terms cover your use of {name} at{" "}
        <a className="font-semibold underline underline-offset-2" href="https://quorum.family">
          quorum.family
        </a>
        . They are written for a small family voting product — not legal advice.
      </p>

      <h2 className={h2}>The service</h2>
      <p className={p}>
        {name} helps families put decisions under events and settle them in voting rounds. You get a
        seat in one or more groups, cast ballots, and see results after a round closes. Features may
        change as the product evolves.
      </p>

      <h2 className={h2}>Acceptable use</h2>
      <p className={p}>
        Use {name} for ordinary family planning. Do not try to break the service, scrape or harass
        others, spam invites, impersonate people in a group, or use it for anything illegal. We may
        suspend access that harms the product or other families.
      </p>

      <h2 className={h2}>Family and organizer responsibility</h2>
      <p className={p}>
        Organizers choose who to invite — by invite link, by adding someone who already shares another
        group, by creating a proxy seat, or by minting a personal voting link. Your group is
        responsible for who sees its events and ballots. If you invite someone, you are responsible
        for that invitation.
      </p>

      <h2 className={h2}>No warranty</h2>
      <p className={p}>
        {name} is provided as-is. We work to keep it running, but we do not promise uninterrupted
        service, perfect tallies under every edge case, or that a particular decision will close when
        you expect. Use outcomes as a family tool, not as a formal legal or financial record.
      </p>

      <h2 className={h2}>Limitation of liability</h2>
      <p className={p}>
        To the fullest extent allowed by law, we are not liable for indirect or consequential losses
        from using {name} (for example, a trip plan that falls through because a round closed
        differently than someone hoped). Our responsibility for direct losses is limited to what you
        paid us for the service in the three months before the claim — which may be zero.
      </p>

      <h2 className={h2}>Messenger and Meta</h2>
      <p className={p}>
        Facebook Messenger and related Meta products are separate services. If you message the {name}{" "}
        Page or use Messenger features with {name}, Meta&apos;s own terms and policies also apply.{" "}
        {name} does not post into consumer Messenger groups; any Messenger link is one-to-one with the
        Page when that integration is enabled.
      </p>

      <h2 className={h2}>Changes</h2>
      <p className={p}>
        We may update these terms. The &quot;Last updated&quot; date below will change when we do. Continued
        use after an update means you accept the revised terms.
      </p>

      <h2 className={h2}>Contact</h2>
      <p className={p}>
        Questions about these terms:{" "}
        <a className="font-semibold underline underline-offset-2" href={`mailto:${LEGAL_CONTACT_EMAIL}`}>
          {LEGAL_CONTACT_EMAIL}
        </a>
        . See also our{" "}
        <Link href="/privacy" className="font-semibold underline underline-offset-2">
          Privacy
        </Link>{" "}
        page, including{" "}
        <Link href="/privacy#data-deletion" className="font-semibold underline underline-offset-2">
          how to delete your data
        </Link>
        .
      </p>

      <p className="mt-8 text-xs text-ink-3">Last updated: {LEGAL_TERMS_UPDATED}</p>

      <div className="mt-8 flex flex-col gap-3 border-t border-line pt-6">
        <Link href="/" className="text-sm font-semibold text-ink-2 underline-offset-2 hover:underline">
          ← Back home
        </Link>
        <LegalFooter />
      </div>
    </main>
  );
}
