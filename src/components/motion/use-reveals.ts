'use client';

import { useState, type RefObject } from 'react';
import { gsap, SplitText, useGSAP, prefersReducedMotion } from '@/lib/gsap';
import { usePageTransition } from '@/components/providers/page-transition';

/**
 * How things arrive on this site. One hook, three gestures, so no page has to
 * invent its own:
 *
 *   data-reveal="lines"  a heading, line by line, up out of its own baseline
 *   data-reveal="rise"   copy, lists, controls
 *   data-reveal="part"   a picture, opening from its middle like the curtain
 *
 * Put the attribute on the element and call `useReveals(rootRef)` once in the
 * section. In a server component, wrap the content in <Reveals> instead.
 *
 * Anything above the fold on a fresh load should also carry `data-intro` and
 * `motion-safe:opacity-0`, or it will be visible for a moment before hydration.
 *
 * Built on IntersectionObserver rather than ScrollTrigger on purpose. During a
 * page change the new route mounts while the old scroll position still stands,
 * and ScrollTrigger would play every reveal above that point behind the closed
 * curtain. The observer reports after layout, once the scroll has been placed.
 */
export function useReveals(scope: RefObject<HTMLElement | null>) {
  const { phase } = usePageTransition();
  // Arriving through the curtain: let it open before anything moves.
  const [wait] = useState(() => (phase === 'idle' ? 0 : 0.45));

  useGSAP(
    (_context, contextSafe) => {
      const root = scope.current;
      if (!root || !contextSafe || prefersReducedMotion()) return;

      const items = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
      if (!items.length) return;

      const splits = new Set<SplitText>();

      // Pictures wait unseen rather than clipped shut. The observer measures what
      // is left after clipping, so a closed one is a line at its own top edge, and
      // coming up from below, that line is the last part to reach the screen.
      gsap.set(items, { opacity: 0 });

      const show = contextSafe((item: HTMLElement) => {
        gsap.set(item, { opacity: 1 });
      });

      const play = contextSafe((item: HTMLElement, delay: number) => {
        if (item.dataset.reveal === 'lines') {
          const split = SplitText.create(item, {
            type: 'lines',
            mask: 'lines',
            linesClass: 'reveal-line',
          });
          splits.add(split);
          gsap.set(item, { opacity: 1 });
          gsap.fromTo(
            split.lines,
            { yPercent: 112 },
            {
              yPercent: 0,
              duration: 1.15,
              stagger: 0.09,
              delay,
              ease: 'power4.out',
              // Put the heading back as it was, so it can rewrap on resize.
              onComplete: () => {
                split.revert();
                splits.delete(split);
              },
            },
          );
          return;
        }

        if (item.dataset.reveal === 'part') {
          gsap.fromTo(
            item,
            { opacity: 1, clipPath: 'ellipse(72% 0% at 50% 50%)' },
            {
              clipPath: 'ellipse(72% 72% at 50% 50%)',
              duration: 1.35,
              delay,
              ease: 'power3.inOut',
              clearProps: 'clipPath',
            },
          );
          const media = item.querySelector('img, video');
          if (media) {
            gsap.fromTo(
              media,
              { scale: 1.12 },
              { scale: 1, duration: 1.8, delay, clearProps: 'scale,transform' },
            );
          }
          return;
        }

        gsap.fromTo(
          item,
          { y: 26, opacity: 0 },
          { y: 0, opacity: 1, duration: 1, delay, clearProps: 'transform' },
        );
      });

      let first = true;
      const observer = new IntersectionObserver(
        (entries) => {
          const base = first ? wait : 0;
          first = false;
          let order = 0;

          for (const entry of entries) {
            const item = entry.target as HTMLElement;

            if (entry.isIntersecting) {
              play(item, base + order * 0.08);
              order += 1;
            } else if (entry.boundingClientRect.bottom < 0) {
              // Already scrolled past, by landing on a hash. Nothing to perform.
              show(item);
            } else {
              continue;
            }

            observer.unobserve(item);
          }
        },
        { rootMargin: '0px 0px -8% 0px' },
      );

      let cancelled = false;
      // Lines are measured, so wait for the face they will be set in.
      document.fonts.ready.then(() => {
        if (!cancelled) items.forEach((item) => observer.observe(item));
      });

      return () => {
        cancelled = true;
        observer.disconnect();
        splits.forEach((split) => split.revert());
      };
    },
    { scope },
  );
}
