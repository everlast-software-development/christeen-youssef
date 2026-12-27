'use client';

import { useSyncExternalStore } from 'react';
import { clinicStatus } from '@/lib/clinic';
import { cn } from '@/lib/utils';

const subscribe = (notify: () => void) => {
  const timer = window.setInterval(notify, 30_000);
  return () => window.clearInterval(timer);
};

// Minute resolution: a snapshot has to be stable between renders.
const minute = () => Math.floor(Date.now() / 60_000);

/**
 * "Open now, until 6pm". Rendered on the client only, since the server's answer
 * would be frozen at build time. The space is held so nothing shifts.
 */
export function ClinicStatus({ className }: { className?: string }) {
  const now = useSyncExternalStore<number | null>(subscribe, minute, () => null);
  const status = now === null ? null : clinicStatus(new Date(now * 60_000));

  return (
    <p className={cn('flex min-h-[1.5em] items-center gap-2.5', className)}>
      {status && (
        <>
          <span
            aria-hidden
            className={cn(
              'size-2 shrink-0 rounded-full',
              status.open ? 'bg-eosin' : 'border border-current opacity-60',
            )}
          />
          {status.text}
        </>
      )}
    </p>
  );
}
