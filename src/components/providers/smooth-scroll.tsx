'use client';

import { useEffect } from 'react';
import { ReactLenis, useLenis } from 'lenis/react';
import { useMediaQuery } from '@/hooks/use-media-query';
import { gsap, ScrollTrigger } from '@/lib/gsap';

/**
 * Drives Lenis from GSAP's ticker instead of its own RAF loop.
 *
 * This has to be a child of ReactLenis rather than a sibling effect: ReactLenis
 * creates the Lenis instance inside an effect and holds it in state, so the
 * imperative ref still reads `undefined` when a parent effect runs. Reading it
 * through useLenis() means this re-runs once the instance actually exists —
 * which matters a lot, because with autoRaf disabled nothing else calls raf()
 * and the page would not scroll at all.
 */
function LenisGsapBridge() {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;

    // One RAF loop for both, so Lenis moves the scroll position and
    // ScrollTrigger reads it in the same frame. That is what stops pinned
    // sections from jittering.
    lenis.on('scroll', ScrollTrigger.update);

    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Back and Forward put the page where it was left. A glide still running from
    // the wheel would carry on over the top of that, so it is dropped first.
    const settle = () => {
      if (lenis.isStopped) return;
      lenis.stop();
      lenis.start();
    };
    window.addEventListener('popstate', settle);

    // Crossing a breakpoint, as a tablet does when it is turned, makes GSAP
    // rebuild its triggers from the top of the page and then scroll back. It
    // forgets where to if one of those triggers was made inside matchMedia, and
    // the reader is left at the top, so remember it here.
    let place = 0;
    const keep = () => {
      place = window.scrollY;
    };
    const putBack = () => {
      if (window.scrollY !== place) window.scrollTo(0, place);
    };
    ScrollTrigger.addEventListener('revert', keep);
    ScrollTrigger.addEventListener('matchMedia', putBack);

    return () => {
      ScrollTrigger.removeEventListener('revert', keep);
      ScrollTrigger.removeEventListener('matchMedia', putBack);
      window.removeEventListener('popstate', settle);
      lenis.off('scroll', ScrollTrigger.update);
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33);
    };
  }, [lenis]);

  return null;
}

/**
 * Lenis is mounted for everyone, so the tree is the same on the server and in
 * every browser. A reader who asks for less motion gets the browser's own wheel,
 * and Lenis itself makes their jumps instant.
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');

  return (
    <ReactLenis
      root
      options={{
        autoRaf: false,
        // Longer settle + a damped wheel put a ceiling on how fast the page
        // can travel, so a hard flick cannot outrun the scroll-driven
        // sections. wheelMultiplier is the real limiter: it caps the distance
        // one wheel tick can throw the page no matter how hard it is spun.
        duration: 1.35,
        wheelMultiplier: 0.7,
        smoothWheel: !reduced,
        // Touch devices keep native scrolling — smoothing it feels laggy.
        syncTouch: false,
      }}
    >
      <LenisGsapBridge />
      {children}
    </ReactLenis>
  );
}
