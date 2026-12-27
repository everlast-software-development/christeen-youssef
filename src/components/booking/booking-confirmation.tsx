'use client';

import { useEffect, useRef } from 'react';
import {
  CALM,
  TensionField,
  type TensionState,
} from '@/components/brand/tension-field';
import { CLEAR_OF_HEADER } from '@/components/layout/clear-of-header';
import { useReveals } from '@/components/motion/use-reveals';
import { SHEET } from '@/components/booking/sheet-shape';
import { useBringUp } from '@/components/booking/use-bring-up';
import { CtaPill } from '@/components/ui/cta-pill';
import { schedule } from '@/data/schedule';
import { useMediaQuery } from '@/hooks/use-media-query';
import { describeBooking, type BookingRequest } from '@/lib/booking';
import { CLINIC_TEL } from '@/lib/clinic';
import { SITE_NAME } from '@/lib/site';
import { cn } from '@/lib/utils';

const TITLE = 'Booking request sent';
const TAB_TITLE = `${TITLE} | ${SITE_NAME}`;

const TEXT_LINK = `${CLEAR_OF_HEADER} inline-block cursor-pointer py-2 underline decoration-mount/30 underline-offset-[0.35em] transition-colors duration-300 hover:decoration-eosin-light`;

/**
 * What the form turns into once it is sent. It opens from its middle over the
 * sheet, in the ink of the footer below, so the page closes the way every other
 * page does.
 */
export function BookingConfirmation({
  request,
  onAgain,
}: {
  request: BookingRequest;
  onAgain: () => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const field = useRef<TensionState>({ ...CALM, alpha: 0.4 });
  // Beside the rose column the header stays rose. Below that it is all ink.
  const beside = useMediaQuery('(min-width: 1024px)');
  useReveals(rootRef);

  useBringUp(headingRef);

  // The tab says so too, for anyone who has gone to another one meanwhile.
  useEffect(() => {
    const before = document.title;
    document.title = TAB_TITLE;
    return () => {
      // Left alone if the next page has already put its own up.
      if (document.title === TAB_TITLE) document.title = before;
    };
  }, []);

  const { booking, person, message } = describeBooking(request);
  const rows = [...booking, ...person, ...(message ? [{ label: 'Message', value: message }] : [])];

  return (
    <div
      ref={rootRef}
      data-header-surface={beside ? 'rose' : 'dark'}
      className="text-mount [&_:is(a,button):focus-visible]:outline-eosin-light"
    >
      <div data-reveal="part" className={cn(SHEET, 'overflow-hidden bg-ink')}>
        <TensionField
          state={field}
          line="#efb3c0"
          accent="#e0507a"
          density={30}
          weight={0.9}
          className="[mask-image:linear-gradient(to_bottom,#000_8%,transparent_36%)]"
        />
      </div>

      <div>
        <h2
          ref={headingRef}
          tabIndex={-1}
          data-reveal="lines"
          className="max-w-[12ch] text-display-md outline-none!"
        >
          {TITLE}
        </h2>
        <p
          data-reveal="rise"
          className="mt-6 max-w-[44ch] text-[1.1875rem]/[1.6] text-mount/85"
        >
          The clinic will contact you to confirm a time.
        </p>
      </div>

      <div data-reveal="rise" className="mt-14 lg:mt-16">
        <h3 className="font-body text-[1.0625rem] font-medium tracking-normal text-eosin-light">
          What you sent
        </h3>
        <dl className="mt-4 border-b border-mount/15 text-[1.0625rem]/[1.5]">
          {rows.map(({ label, value }) => (
            <div
              key={label}
              className="grid gap-x-6 border-t border-mount/15 py-3 sm:grid-cols-[10rem_minmax(0,1fr)]"
            >
              <dt className="text-mount/65">{label}</dt>
              <dd dir="auto" className="whitespace-pre-line [overflow-wrap:anywhere]">
                {value}
              </dd>
            </div>
          ))}
        </dl>

        <p className="mt-8 text-[1.0625rem]/[1.6] text-mount/85">
          If anything here is wrong, call{' '}
          <a href={CLINIC_TEL} className={TEXT_LINK}>
            {schedule.phone}
          </a>
          .
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3 text-[1.0625rem]">
          <CtaPill href="/treatments" label="Read about the treatments" variant="quiet" onDark />
          <button type="button" onClick={onAgain} className={TEXT_LINK}>
            Send another request
          </button>
        </div>
      </div>
    </div>
  );
}
