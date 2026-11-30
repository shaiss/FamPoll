"use client";

import { useState, useSyncExternalStore, useTransition } from "react";
import { CopyButton } from "@/components/copy-button";
import { useLocale, useMessages } from "@/components/locale-provider";
import { Button } from "@/components/ui";
import { mintMessengerOptIn } from "@/lib/actions/messenger";
import { deadlineShort, formatDate } from "@/lib/format";

const noop = () => () => {};
const useIsClient = () => useSyncExternalStore(noop, () => true, () => false);

/**
 * Organizer control: mint a short-lived m.me opt-in link for a named seat.
 * Shows the URL with copy + expiry only — never auto-opens Messenger.
 */
export function MessengerOptIn({
  familyId,
  memberId,
}: {
  familyId: string;
  memberId: string;
}) {
  const t = useMessages();
  const locale = useLocale();
  const isClient = useIsClient();
  const [pending, startTransition] = useTransition();
  const [url, setUrl] = useState<string | null>(null);
  const [expIso, setExpIso] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function mint() {
    setError(null);
    startTransition(async () => {
      const result = await mintMessengerOptIn(familyId, memberId);
      if (!result.ok) {
        setUrl(null);
        setExpIso(null);
        setError(result.message);
        return;
      }
      setUrl(result.url);
      setExpIso(new Date(result.exp * 1000).toISOString());
    });
  }

  const expDate = expIso ? new Date(expIso) : null;
  const expiryLabel = expDate
    ? isClient
      ? formatDate(expDate, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }, locale)
      : deadlineShort(expDate, undefined, locale)
    : null;

  return (
    <div className="flex flex-col gap-2 border-t border-line pt-2">
      <p className="text-xs text-ink-3">{t.familyMessengerOptInExplain}</p>
      <Button type="button" variant="secondary" size="sm" disabled={pending} onClick={mint}>
        {pending ? t.familyMessengerOptInPending : url ? t.familyMessengerOptInRefresh : t.familyMessengerOptInMint}
      </Button>
      {error ? <p className="text-sm font-semibold text-accent-deep">{error}</p> : null}
      {url && expIso && expiryLabel ? (
        <>
          <code className="break-all rounded-[10px] bg-sand px-3 py-2 text-[13px]">{url}</code>
          <CopyButton text={url} />
          <p className="text-xs text-ink-3">
            {t.familyMessengerOptInExpiresPrefix} {expiryLabel}
          </p>
        </>
      ) : null}
    </div>
  );
}
