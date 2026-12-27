'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { useLenis } from 'lenis/react';

/** The strip the fixed header needs, in pixels. */
const HEADER = 104;

/**
 * For when what is on the sheet has just been replaced. The form is several
 * screens tall and its answer is one, so the reader can be left a long way below
 * it. This brings them to the top of the sheet, then puts the focus on its
 * heading.
 */
export function useBringUp(headingRef: RefObject<HTMLElement | null>, active = true) {
  const lenis = useLenis();
  const placed = useRef(!active);

  useEffect(() => {
    const heading = headingRef.current;
    const sheet = heading?.closest('[data-sheet]');
    if (!heading || !sheet || placed.current) return;
    placed.current = true;

    const top = Math.max(
      0,
      sheet.getBoundingClientRect().top + window.scrollY - HEADER,
    );
    if (lenis) {
      lenis.resize();
      lenis.scrollTo(top, { immediate: true, force: true });
    } else {
      window.scrollTo(0, top);
    }
    heading.focus({ preventScroll: true });
  }, [lenis, headingRef]);
}
