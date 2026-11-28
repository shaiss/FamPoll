/**
 * Safe Meta logging: static message + Error name/class only.
 * Never log err.message (Drizzle binds PSIDs / page ids / tokens into it),
 * never log META_PAGE_TOKEN, request bodies, or PSIDs.
 */
export function logMeta(staticMessage: string, err?: unknown): void {
  if (err === undefined) {
    console.error(`[meta] ${staticMessage}`);
    return;
  }
  const name = err instanceof Error ? err.name : typeof err;
  console.error(`[meta] ${staticMessage}`, name);
}
