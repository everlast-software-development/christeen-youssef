'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Near the bottom edge of the header (h-20), so it changes as a section arrives
 * under it. The header itself is in the way there, and carries no surface of its
 * own, so the probe looks through it.
 */
const PROBE_Y = 76;

/** The fields a section can sit on. The header tints itself to match. */
export type HeaderSurface = 'light' | 'rose' | 'dark';

/**
 * Which surface the header is currently over.
 *
 * Read with `elementFromPoint` rather than an IntersectionObserver on the
 * sections themselves, because on this site a section's box being on screen
 * says nothing about whether it is the thing you can see: the hero on the home
 * page is sticky, and the introduction travels up over it. An observer can only
 * report boxes and would call the hero visible while it sits behind another
 * panel. elementFromPoint asks the browser what actually painted at that pixel,
 * which is the real question.
 *
 * Surfaces opt in with `data-header-surface="dark"` or `"rose"`. Anything
 * unmarked — and any gap between marked sections — reads as light, which is the
 * page default.
 *
 * @param paused Freeze the current reading. The open menu covers the probe point,
 *   so without this the header would change behind it.
 * @param revalidateKey Any value that should force a fresh reading when it
 *   changes. The header passes the page-transition phase, so a route change
 *   re-reads the moment the new page commits instead of waiting for a scroll.
 */
export function useHeaderSurface(
  paused = false,
  revalidateKey?: unknown,
): HeaderSurface {
  const [surface, setSurface] = useState<HeaderSurface>('light');
  const pathname = usePathname();

  useEffect(() => {
    if (paused) return;

    let frame = 0;

    const probe = () => {
      frame = 0;

      // elementsFromPoint, plural: the single-element version returns whatever
      // is on top, and during a route change that is the page-transition
      // curtain — a fixed, full-viewport panel with no surface of its own. It
      // read as "no marker found", defaulted to light, and stayed light until
      // something else triggered a re-read. Walking the stack top-down and
      // taking the first entry that actually belongs to a marked surface skips
      // the curtain, and any other overlay, without having to know about them.
      const stack = document.elementsFromPoint(window.innerWidth / 2, PROBE_Y);

      for (const element of stack) {
        // closest(), not the element itself: the pixel at that point usually
        // belongs to a scrim, a bloom layer or an image inside the section, not
        // to the section carrying the attribute.
        const marked = element.closest<HTMLElement>('[data-header-surface]');

        if (marked) {
          setSurface(marked.dataset.headerSurface as HeaderSurface);
          return;
        }
      }

      // Nothing marked under the header: the page default is light.
      setSurface('light');
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(probe);
    };

    // One frame late on purpose: on a fresh route the probe would otherwise run
    // against a layout that has not been painted yet.
    schedule();

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [paused, pathname, revalidateKey]);

  return surface;
}
