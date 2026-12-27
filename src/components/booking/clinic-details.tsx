'use client';

import { useRef, type ReactNode } from 'react';
import {
  CALM,
  TensionField,
  type TensionState,
} from '@/components/brand/tension-field';
import { CLEAR_OF_HEADER } from '@/components/layout/clear-of-header';
import { ClinicStatus } from '@/components/ui/clinic-status';
import { schedule } from '@/data/schedule';
import {
  CLINIC_DIRECTIONS,
  CLINIC_EMAIL,
  CLINIC_HOURS,
  CLINIC_TEL,
  whatsappLink,
} from '@/lib/clinic';
import { cn } from '@/lib/utils';

// Padded inside the link rather than the row, so the target is a full 44px.
const ROW_LINK = `${CLEAR_OF_HEADER} block w-fit max-w-full py-3 underline decoration-ink/30 underline-offset-[0.3em] transition-colors duration-300 hover:decoration-ink`;

const [emailName, emailHost] = CLINIC_EMAIL.split('@');

/**
 * Every other way to reach the clinic, for anyone who would rather not fill in
 * a form. It is held in view beside it, and the lines run under it from the edge
 * of the screen to the edge of the sheet.
 *
 * Only from lg. Below that it would come after the form, straight above a footer
 * that lists the same five things, so the phone and WhatsApp are in the opening
 * instead.
 */
export function ClinicDetails({
  title,
  className,
}: {
  title: string;
  className?: string;
}) {
  const field = useRef<TensionState>({ ...CALM, alpha: 0.4 });

  return (
    <section
      aria-labelledby="clinic-title"
      className={cn('hidden min-h-[calc(100svh-7rem)] flex-col lg:flex', className)}
    >
      <h2 id="clinic-title" className="text-display-xs">
        {title}
      </h2>

      <dl className="mt-6 border-b border-ink/20 text-[1.0625rem]/[1.5]">
        <Row label="Phone">
          <a href={CLINIC_TEL} className={ROW_LINK}>
            {schedule.phone}
          </a>
        </Row>
        <Row label="WhatsApp">
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            className={ROW_LINK}
          >
            Start a chat
          </a>
        </Row>
        <Row label="Email">
          <a href={`mailto:${CLINIC_EMAIL}`} className={ROW_LINK}>
            {emailName}
            <wbr />@{emailHost}
          </a>
        </Row>
        <Row label="Hours">
          <div className="py-3">
            <p>{CLINIC_HOURS}</p>
            <ClinicStatus />
          </div>
        </Row>
        <Row label="Address">
          <a
            href={CLINIC_DIRECTIONS}
            target="_blank"
            rel="noopener noreferrer"
            className={ROW_LINK}
          >
            {schedule.clinicName}, {schedule.address}
          </a>
        </Row>
      </dl>

      <div className="relative -mr-12 -ml-10 flex-1 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent_8%,#000_60%)] xl:-mr-20 xl:-ml-[calc(4rem+max(0px,(100vw-90rem)/2))]">
        {/* Density counts lines to the canvas, so on a short screen the canvas
            keeps its height and is cut off, or the lines would bunch up. */}
        <TensionField
          state={field}
          density={18}
          weight={0.9}
          className="top-auto h-[max(100%,28rem)]"
        />
      </div>
    </section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-x-4 border-t border-ink/20">
      <dt className="py-3 text-ink/80">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
