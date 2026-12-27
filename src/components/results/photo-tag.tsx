import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * "Before" and "After", in the corner of a photograph. The alt text says the
 * same thing, so this one is only for the eye.
 */
export function PhotoTag({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'pointer-events-none absolute top-3 rounded-full bg-ink/75 px-3.5 py-1.5 text-[0.9375rem]/none font-medium text-mount sm:top-4',
        className,
      )}
    >
      {children}
    </span>
  );
}
