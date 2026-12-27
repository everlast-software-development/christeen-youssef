'use client';

import { useRef } from 'react';
import {
  CALM,
  TensionField,
  type TensionState,
} from '@/components/brand/tension-field';
import { CLEAR_OF_HEADER } from '@/components/layout/clear-of-header';
import { useReveals } from '@/components/motion/use-reveals';
import { ClinicStatus } from '@/components/ui/clinic-status';
import { CtaPill } from '@/components/ui/cta-pill';
import { bookingLink } from '@/data/navigation';
import { schedule } from '@/data/schedule';
import { bookingHref } from '@/data/treatments';
import { CLINIC_HOURS, CLINIC_TEL, whatsappLink } from '@/lib/clinic';
import { cn } from '@/lib/utils';

type BookingBandProps = {
  title?: string;
  body?: string;
  /** A treatment slug. Opens the booking form with it already chosen. */
  treatment?: string;
};

/** The whole row is the target, so it is as easy to hit with a thumb as a button. */
const ROW = cn(
  CLEAR_OF_HEADER,
  'group flex min-h-14 items-center justify-between gap-6 border-b border-mount/15 py-3',
);
const VALUE =
  'text-right underline decoration-mount/30 underline-offset-[0.35em] transition-colors duration-300 group-hover:decoration-eosin-light';

/**
 * How every page ends: the lines at rest, and the way in.
 *
 * It runs straight into the footer, which is the same ink, so the two read as
 * one closing field. Three routes for three readers: the form, the phone for
 * anyone who would rather talk, and WhatsApp for anyone who would rather not.
 */
export function BookingBand({
  // The space holds the last two words together, so neither ends up alone.
  title = 'Start with a\u00a0consultation',
  body = 'It is where the plan is made: around your skin, your history and what you want from treatment.',
  treatment,
}: BookingBandProps) {
  const rootRef = useRef<HTMLElement>(null);
  const field = useRef<TensionState>({ ...CALM, alpha: 0.4 });
  useReveals(rootRef);

  return (
    <section
      ref={rootRef}
      aria-labelledby="booking-band-title"
      data-header-surface="dark"
      className="relative isolate overflow-hidden bg-ink text-mount"
    >
      <TensionField
        state={field}
        line="#efb3c0"
        accent="#e0507a"
        density={30}
        weight={0.9}
        interactive
        className="-z-10 [mask-image:linear-gradient(to_bottom,#000_30%,transparent_92%)]"
      />

      <div className="shell grid gap-12 pt-28 pb-24 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:gap-20 lg:pt-44 lg:pb-32">
        <h2
          id="booking-band-title"
          data-reveal="lines"
          className="max-w-[12ch] text-display-lg"
        >
          {title}
        </h2>

        <div className="max-w-[34rem] lg:pb-2">
          <p data-reveal="rise" className="text-[1.1875rem]/[1.6] text-mount/85">
            {body}
          </p>

          <div data-reveal="rise" className="mt-9">
            <CtaPill
              href={bookingHref(treatment)}
              label={bookingLink.label}
              onDark
            />
          </div>

          <div data-reveal="rise" className="mt-12 text-[1.0625rem]/[1.5]">
            <ul className="border-t border-mount/15">
              <li>
                <a href={CLINIC_TEL} className={ROW}>
                  Call the clinic
                  <span className={VALUE}>{schedule.phone}</span>
                </a>
              </li>
              <li>
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={ROW}
                >
                  Write to the clinic
                  <span className={VALUE}>WhatsApp</span>
                </a>
              </li>
            </ul>
            <div className="mt-5 flex flex-wrap justify-between gap-x-6 gap-y-1 text-[1rem] text-mount/65">
              <p>{CLINIC_HOURS}</p>
              <ClinicStatus />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
