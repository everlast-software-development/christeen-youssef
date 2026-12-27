'use client';

import { motion, useMotionValue } from 'motion/react';
import { useLenis } from 'lenis/react';

/**
 * Scroll-progress bar pinned to the top of the viewport, standing in for
 * the hidden native scrollbar.
 *
 * Driven from Lenis rather than Motion's useScroll for two reasons: Lenis
 * already lerps its scroll position, so the raw value is smooth without a
 * spring that would have to unwind on navigation; and Lenis recalculates its
 * own `limit` when content height changes, so the bar stays correct after a
 * route swap to a page of a different length.
 */
export function ScrollProgress() {
  const progress = useMotionValue(0);

  useLenis((lenis) => {
    // Lenis returns progress 1 when limit is 0 ("all content seen"), which
    // would paint a full bar on any page too short to scroll. An empty
    // bar is the correct reading there.
    progress.set(lenis.limit > 0 ? lenis.progress : 0);
  });

  return (
    <motion.div
      aria-hidden
      style={{ scaleX: progress }}
      className="fixed inset-x-0 top-0 z-60 h-0.5 origin-left bg-eosin print:hidden"
    />
  );
}
