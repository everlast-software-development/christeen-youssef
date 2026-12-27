'use client';

import { useCallback, useEffect, useRef, type RefObject } from 'react';
import { prefersReducedMotion, ScrollTrigger } from '@/lib/gsap';

/** The scroll position at a fraction of the way through the runway. */
export function scrollAt(runway: HTMLElement, place: number) {
  const top = runway.getBoundingClientRect().top + window.scrollY;
  return top + place * (runway.offsetHeight - window.innerHeight);
}

/**
 * Keeps the reader at the same stage when the section changes shape under them.
 *
 * The runway is measured in screens, so turning a tablet makes it a different
 * length, and turning a phone swaps it for the list. Either way the same scroll
 * position is somewhere else in the story.
 *
 * Returns a function to call with how far through the runway the reader is, from
 * 0 to 1, or null when they are not in it.
 */
export function useHeldPlace(
  runwayRef: RefObject<HTMLElement | null>,
  listRef: RefObject<HTMLElement | null>,
  live: boolean,
) {
  const held = useRef<number | null>(null);
  const turning = useRef(false);
  const laidOut = useRef(live);

  const hold = useCallback(
    (place: number | null) => {
      // While the layout is changing, the old place is the one to go back to.
      // Asking for less motion collapses the runway in CSS before React knows.
      const changing =
        turning.current || laidOut.current !== live || (live && prefersReducedMotion());
      if (!changing) held.current = place;
    },
    [live],
  );

  // The same layout at a new width.
  useEffect(() => {
    if (!live) return;
    let width = window.innerWidth;
    let frame = 0;
    let settled: ReturnType<typeof setTimeout> | undefined;

    const onResize = () => {
      // Not the height: a phone's address bar changes that on every scroll.
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      const place = held.current;
      if (place === null) return;

      turning.current = true;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (runwayRef.current) window.scrollTo(0, scrollAt(runwayRef.current, place));
      });
      clearTimeout(settled);
      // Longer than ScrollTrigger waits before it measures again.
      settled = setTimeout(() => {
        turning.current = false;
      }, 400);
    };

    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(frame);
      clearTimeout(settled);
      turning.current = false;
    };
  }, [live, runwayRef]);

  // In the list, the stage in the middle of the screen is the one being read.
  useEffect(() => {
    if (live) return;
    const onScroll = () => {
      const middle = window.innerHeight / 2;
      const index = Array.from(listRef.current?.children ?? []).findIndex((item) => {
        const { top, bottom } = item.getBoundingClientRect();
        return top <= middle && bottom > middle;
      });
      hold(index < 0 ? null : (index + 0.82) / 4);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [live, listRef, hold]);

  // From one layout to the other. Everything below moves by several screens too.
  useEffect(() => {
    if (laidOut.current === live) return;
    ScrollTrigger.refresh();
    const place = held.current;
    const runway = runwayRef.current;
    if (place !== null && runway) {
      if (live) window.scrollTo(0, scrollAt(runway, place));
      else listRef.current?.children[Math.min(3, Math.floor(place * 4))]?.scrollIntoView();
    }
    laidOut.current = live;
  }, [live, runwayRef, listRef]);

  return hold;
}
