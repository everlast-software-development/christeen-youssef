'use client';

import { useState } from 'react';
import { ClinicDetails } from '@/components/booking/clinic-details';
import { BookingSheet } from '@/components/booking/sheet';
import { CLEAR_OF_HEADER } from '@/components/layout/clear-of-header';
import { Reveals } from '@/components/motion/reveals';
import { usePageTransition } from '@/components/providers/page-transition';
import { ClinicStatus } from '@/components/ui/clinic-status';
import { schedule } from '@/data/schedule';
import type { BookingRequest } from '@/lib/booking';
import { CLINIC_TEL, whatsappLink } from '@/lib/clinic';

const INTRO = 'pt-32 pb-12 lg:pt-44';
const INTRO_COPY = 'mt-6 max-w-[36ch] text-[1.1875rem]/[1.55]';

// Padded to a 44px target, with the padding taken back out of the line.
const LINK = `${CLEAR_OF_HEADER} -my-2.5 inline-block py-2.5 underline decoration-ink/30 underline-offset-[0.3em] transition-colors duration-300 hover:decoration-ink`;

/**
 * A sheet of paper on the rose field. The form takes the larger side and runs
 * off the edge of the screen; the clinic's details keep pace beside it.
 *
 * Whether the request has gone is known here, because both columns change with
 * it: the form becomes the confirmation, and what stands beside it stops asking
 * for what has just been done.
 */
export function BookingDesk() {
  const [sent, setSent] = useState<BookingRequest | null>(null);
  const [again, setAgain] = useState(false);
  const startAgain = () => {
    setSent(null);
    setAgain(true);
  };

  // "Book a consultation" in the header, followed from the confirmation, asks for
  // the same thing as the button there.
  const { repeats } = usePageTransition();
  const [seen, setSeen] = useState(repeats);
  if (seen !== repeats) {
    setSeen(repeats);
    if (sent) startAgain();
  }

  return (
    <div className="shell grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.85fr)] lg:grid-rows-[auto_1fr] lg:gap-x-12 xl:gap-x-20">
      {sent ? (
        <Reveals key="sent" className={INTRO}>
          <h1 data-reveal="lines" className="text-display-sm">
            What happens next
          </h1>
          <p data-reveal="rise" className={INTRO_COPY}>
            Nothing is booked yet. The appointment is yours once you and the clinic
            have agreed a time.
          </p>
        </Reveals>
      ) : (
        <Reveals key="form" className={INTRO}>
          <h1
            data-reveal="lines"
            data-intro
            className="text-display-md motion-safe:opacity-0"
          >
            Book a consultation
          </h1>
          <div data-reveal="rise" data-intro className="motion-safe:opacity-0">
            <p className={INTRO_COPY}>
              Say what you would like Dr. Christeen Youssef’s help with, and when
              suits you. The clinic will contact you to confirm a time.
            </p>
            {/* Beside the form there is a whole column for this. */}
            <div className="mt-4 text-[1.0625rem]/[1.6] lg:hidden">
              <p>
                Rather talk?{' '}
                <a href={CLINIC_TEL} className={LINK}>
                  Call {schedule.phone}
                </a>{' '}
                or write on{' '}
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={LINK}
                >
                  WhatsApp
                </a>
                .
              </p>
              <ClinicStatus className="mt-1.5" />
            </div>
          </div>
        </Reveals>
      )}

      <BookingSheet
        sent={sent}
        again={again}
        onSent={setSent}
        onAgain={startAgain}
        className="pt-12 pb-16 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-26 lg:pt-18 lg:pb-24 lg:pl-12 xl:pl-20"
      />

      <ClinicDetails
        title={sent ? 'Contact the clinic' : 'Or contact the clinic directly'}
        className="sticky top-28 self-start"
      />
    </div>
  );
}
