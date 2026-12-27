import { NextResponse } from 'next/server';
import { headers } from 'next/headers';

// Reads request headers, so it must never be cached or prerendered.
export const dynamic = 'force-dynamic';

/** How long a browser may reuse its own answer. Nobody changes country mid-visit. */
const CLIENT_TTL = 60 * 60 * 24;

/**
 * The visitor's country, to choose the dial code on the booking form.
 *
 * Cloudflare works it out at its edge and puts it in a header. Without that
 * header the answer is null and the form stays on the UAE. No lookup service is
 * asked instead: it would be sent the address of someone about to write to a
 * doctor, and picking a dial code is not worth that.
 */
export async function GET() {
  const country = (await headers()).get('cf-ipcountry');

  return NextResponse.json(
    { countryCode: country?.length === 2 ? country.toUpperCase() : null },
    {
      headers: {
        // `private`, not `public`: this is derived from the caller's own address
        // and must never be held in a shared cache and handed to someone else.
        'cache-control': `private, max-age=${CLIENT_TTL}`,
      },
    },
  );
}
