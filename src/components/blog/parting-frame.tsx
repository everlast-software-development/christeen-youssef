'use client';

import { useRef, useState, type ReactNode } from 'react';
import { usePageTransition } from '@/components/providers/page-transition';
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap';
import { cn } from '@/lib/utils';

/**
 * A picture at the top of a page, parting as `data-reveal="part"` does but on
 * arrival rather than on sight. Going back to the list lands partway down this
 * picture, and a closed one whose top edge is off the screen never counts as
 * seen.
 */
export function PartingFrame({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const { phase } = usePageTransition();
  // Arriving through the curtain: let it open first.
  const [delay] = useState(() => (phase === 'idle' ? 0 : 0.45));

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap.fromTo(
        frameRef.current,
        { opacity: 1, clipPath: 'ellipse(72% 0% at 50% 50%)' },
        {
          clipPath: 'ellipse(72% 72% at 50% 50%)',
          duration: 1.35,
          delay,
          ease: 'power3.inOut',
          clearProps: 'clipPath',
        },
      );
      gsap.fromTo(
        'img',
        { scale: 1.12 },
        { scale: 1, duration: 1.8, delay, clearProps: 'scale,transform' },
      );
    },
    { scope: frameRef },
  );

  return (
    <div
      ref={frameRef}
      data-intro
      className={cn('motion-safe:opacity-0', className)}
    >
      {children}
    </div>
  );
}
