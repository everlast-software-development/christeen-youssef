'use client';

import { useRef, type ComponentPropsWithoutRef } from 'react';
import { useReveals } from './use-reveals';

/** `useReveals` for server components: wrap the markup and mark what moves. */
export function Reveals(props: ComponentPropsWithoutRef<'div'>) {
  const ref = useRef<HTMLDivElement>(null);
  useReveals(ref);

  return <div ref={ref} {...props} />;
}
