import Link from "next/link";

const PRIVACY_MARKER = "{privacy}";

/**
 * Homepage / join blurb: plain text with `{privacy}` turned into an accessible
 * link to `/privacy`. Falls back to plain text if the marker is missing.
 */
export function NoPasswordsNote({
  text,
  linkLabel,
  className = "text-xs text-ink-3",
}: {
  text: string;
  linkLabel: string;
  className?: string;
}) {
  const i = text.indexOf(PRIVACY_MARKER);
  if (i < 0) {
    return <p className={className}>{text}</p>;
  }
  const before = text.slice(0, i);
  const after = text.slice(i + PRIVACY_MARKER.length);
  return (
    <p className={className}>
      {before}
      <Link
        href="/privacy"
        className="font-semibold underline underline-offset-2 hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {linkLabel}
      </Link>
      {after}
    </p>
  );
}
