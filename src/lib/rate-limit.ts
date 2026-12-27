/**
 * A small limit on how often one address may post the booking form.
 *
 * Held in this process's memory, so it only counts what this instance has seen:
 * run two and each allows the full number, and a restart forgets everything.
 * That is enough to stop one script filling the clinic's inbox. A second
 * instance would need a shared store instead.
 */
const WINDOW_MS = 10 * 60_000;
const LIMIT = 8;
/** A flood of made-up addresses pushes out the oldest rather than growing this. */
const MAX_ADDRESSES = 2000;

const seen = new Map<string, number[]>();

/** Counts one request. Returns 0 if it may go ahead, or the seconds to wait. */
export function secondsToWait(address: string, now = Date.now()): number {
  const recent = (seen.get(address) ?? []).filter((at) => now - at < WINDOW_MS);

  if (recent.length >= LIMIT) {
    return Math.ceil((recent[0] + WINDOW_MS - now) / 1000);
  }

  recent.push(now);
  // Deleted first so this address becomes the newest entry in the map.
  seen.delete(address);
  if (seen.size >= MAX_ADDRESSES) {
    const oldest = seen.keys().next().value;
    if (oldest !== undefined) seen.delete(oldest);
  }
  seen.set(address, recent);

  return 0;
}

/**
 * Who is asking. Cloudflare sits in front of the site and states the address
 * itself, overwriting anything the caller put there. The other two can be made
 * up by anyone who reaches the origin directly.
 */
export function clientAddress(headers: Headers): string | null {
  return (
    headers.get('cf-connecting-ip') ??
    headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    headers.get('x-real-ip')
  );
}
