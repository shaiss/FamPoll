import Link from "next/link";

/**
 * Privacy / Terms / data-deletion links for public shells (marketing home,
 * sign-in, personal-link and seat flows). Touch targets ≥44px.
 */
export function LegalFooter({ className = "" }: { className?: string }) {
  const linkClass =
    "inline-flex min-h-11 items-center justify-center px-2 text-xs font-semibold text-ink-3 underline-offset-2 hover:text-ink hover:underline";
  return (
    <footer className={`flex flex-wrap items-center justify-center gap-x-1 gap-y-1 pt-4 ${className}`}>
      <Link href="/privacy" className={linkClass}>
        Privacy
      </Link>
      <span className="text-ink-3" aria-hidden="true">
        ·
      </span>
      <Link href="/terms" className={linkClass}>
        Terms
      </Link>
      <span className="text-ink-3" aria-hidden="true">
        ·
      </span>
      <Link href="/privacy#data-deletion" className={linkClass}>
        Delete your data
      </Link>
    </footer>
  );
}
