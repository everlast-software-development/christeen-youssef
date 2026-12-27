'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useLenis } from 'lenis/react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';

/** The two edges meeting. */
const COVER_S = 0.62;
/** Shortest time the seam stays shut, so a prefetched route never flickers. */
const HOLD_MIN_MS = 140;
/** If a route is this slow, open again rather than hang shut. */
const SAFETY_MS = 4000;
/** The least a section's heading is kept clear of the header when a link lands on it. */
const CLEARANCE = 24;

type Phase = 'idle' | 'covering' | 'loading' | 'revealing';

type TransitionValue = {
  navigate: (href: string) => void;
  phase: Phase;
  /**
   * How many times a link has led to the page it was already on. A page that has
   * moved on from how it opened watches this, and goes back to it.
   */
  repeats: number;
};

const TransitionContext = createContext<TransitionValue | null>(null);

export function usePageTransition() {
  const ctx = useContext(TransitionContext);
  if (!ctx) {
    throw new Error('usePageTransition must be used inside <PageTransition>');
  }
  return ctx;
}

/**
 * The curtain's shape, in a 100x100 box stretched over the viewport.
 *
 * `edge` is where each half meets the sides of the screen and `bow` is the
 * control point in the middle. Moving them at different speeds is what makes
 * the opening a lens rather than a slot: the same shape a cut makes in skin,
 * and the same one the wound in the healing section takes.
 */
const OPEN = { edge: -12, bow: -70 };
const SHUT = { edge: 50.4, bow: 50.4 };

const upper = ({ edge, bow }: typeof OPEN) =>
  `M0 -1H100V${edge}Q50 ${bow} 0 ${edge}Z`;
const lower = ({ edge, bow }: typeof OPEN) =>
  `M0 101H100V${100 - edge}Q50 ${100 - bow} 0 ${100 - edge}Z`;

/** What a section is read from, and where focus belongs when a link opens it. */
const headingOf = (section: HTMLElement) =>
  section.querySelector<HTMLElement>('h1, h2, h3') ?? section;

/**
 * Where the page should stop for a link to this section.
 *
 * At the section's own scroll-margin, like any other jump on the site, unless
 * that would leave its heading underneath the header.
 */
function restingPlace(section: HTMLElement) {
  const header = document.querySelector('header')?.offsetHeight ?? 0;
  const margin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;

  return (
    window.scrollY +
    Math.min(
      section.getBoundingClientRect().top - margin,
      headingOf(section).getBoundingClientRect().top - header - CLEARANCE,
    )
  );
}

/**
 * Focus goes where the page has gone. Left alone it stays on the link, and after
 * a link in the footer the next Tab would drag the new page back down to it.
 */
function moveFocus(section: HTMLElement | null) {
  const place = section ? headingOf(section) : document.getElementById('main');
  if (!place) return;

  if (!place.hasAttribute('tabindex')) {
    place.tabIndex = -1;
    // A ring round a whole page says nothing about where you are in it.
    place.style.outline = 'none';
  }
  place.focus({ preventScroll: true });
}

export function PageTransition({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();

  const [phase, setPhase] = useState<Phase>('idle');
  const [repeats, setRepeats] = useState(0);

  const curtainRef = useRef<HTMLDivElement>(null);
  const upperRef = useRef<SVGPathElement>(null);
  const lowerRef = useRef<SVGPathElement>(null);
  const seamRef = useRef<HTMLDivElement>(null);

  const shape = useRef({ ...OPEN });
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const target = useRef<{ pathname: string; hash: string } | null>(null);
  const shutAt = useRef(0);
  const timers = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  }, []);

  const after = useCallback((ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  useEffect(
    () => () => {
      clearTimers();
      timeline.current?.kill();
    },
    [clearTimers],
  );

  // Back or Forward, while a slow page is still on its way: the reader has gone
  // somewhere else, so it is no longer waited for. The browser places the scroll.
  useEffect(() => {
    const forget = () => {
      if (!timers.current.length) target.current = null;
    };
    window.addEventListener('popstate', forget);
    return () => window.removeEventListener('popstate', forget);
  }, []);

  const paint = useCallback(() => {
    upperRef.current?.setAttribute('d', upper(shape.current));
    lowerRef.current?.setAttribute('d', lower(shape.current));
  }, []);

  const reveal = useCallback(() => {
    setPhase('revealing');
    timeline.current?.kill();
    timeline.current = gsap
      .timeline({
        onUpdate: paint,
        onComplete: () => {
          gsap.set(curtainRef.current, { autoAlpha: 0 });
          setPhase('idle');
        },
      })
      .to(seamRef.current, { scaleX: 0, duration: 0.4, ease: 'power2.in' }, 0)
      // The middle gives first and the edges follow it out.
      .to(shape.current, { bow: OPEN.bow, duration: 0.95, ease: 'power3.inOut' }, 0.12)
      .to(shape.current, { edge: OPEN.edge, duration: 0.8, ease: 'power3.inOut' }, 0.3);
  }, [paint]);

  /** Lands on a section if the link named one, and at the top if it did not. */
  const settle = useCallback(
    (hash: string, immediate: boolean) => {
      const section = hash
        ? document.getElementById(decodeURIComponent(hash.slice(1)))
        : null;

      const top = section ? restingPlace(section) : 0;

      if (lenis) {
        lenis.resize();
        lenis.scrollTo(top, { immediate, force: true });
      } else {
        window.scrollTo(0, top);
      }
      moveFocus(section);
    },
    [lenis],
  );

  const navigate = useCallback(
    (href: string) => {
      const url = new URL(href, window.location.href);
      const here = window.location;

      // Same page. Nothing to cover, so the curtain stays out of it: a new hash
      // scrolls, a new query is pushed, and a link to exactly here goes to the top.
      if (url.pathname === here.pathname) {
        if (url.search !== here.search) {
          router.push(href, { scroll: false });
        } else if (url.hash !== here.hash) {
          // Pushed, because assigning a hash makes the browser jump there before
          // the scroll has begun. A push is silent, so the event is sent by hand:
          // the journal's filter listens for it.
          const oldURL = here.href;
          window.history.pushState(null, '', url);
          window.dispatchEvent(
            new HashChangeEvent('hashchange', { oldURL, newURL: url.href }),
          );
        }
        if (!url.hash) setRepeats((count) => count + 1);
        // A frame later, so that a menu closing on this click has let go of the
        // scroll by then.
        requestAnimationFrame(() => settle(url.hash, false));
        return;
      }

      clearTimers();
      target.current = { pathname: url.pathname, hash: url.hash };

      // `scroll: false` on both of these: placing the scroll is settle's job.
      if (prefersReducedMotion()) {
        router.push(href, { scroll: false });
        return;
      }

      setPhase('covering');
      gsap.set(curtainRef.current, { autoAlpha: 1 });

      timeline.current?.kill();
      timeline.current = gsap
        .timeline({
          onUpdate: paint,
          onComplete: () => {
            setPhase('loading');
            shutAt.current = Date.now();
            router.push(href, { scroll: false });
          },
        })
        .to(shape.current, { edge: SHUT.edge, duration: COVER_S * 0.82, ease: 'power3.inOut' }, 0)
        .to(shape.current, { bow: SHUT.bow, duration: COVER_S, ease: 'power3.inOut' }, 0)
        .to(seamRef.current, { scaleX: 1, duration: 0.5, ease: 'power3.out' }, COVER_S * 0.7);

      // The page may still arrive after this, so the target is kept: whenever it
      // does, the scroll and the focus have to be placed.
      after(COVER_S * 1000 + SAFETY_MS, () => {
        clearTimers();
        shutAt.current = 0;
        reveal();
      });
    },
    [router, clearTimers, after, paint, reveal, settle],
  );

  // The route has rendered. Place the scroll while still covered, then open. With
  // reduced motion there was no curtain, and after the safety timer it is open
  // again already, so there is nothing to open.
  //
  // Compared by pathname, never by the whole href. A link to `/blog#research` or
  // `/reach-me?treatment=…` arrives as a bare pathname here, and matching on the
  // full string left those routes shut until the safety timer let them go.
  useEffect(() => {
    if (!target.current || target.current.pathname !== pathname) return;

    const { hash } = target.current;
    target.current = null;
    clearTimers();
    settle(hash, true);

    if (!shutAt.current) return;
    after(Math.max(0, HOLD_MIN_MS - (Date.now() - shutAt.current)), reveal);
    shutAt.current = 0;
  }, [pathname, clearTimers, after, reveal, settle]);

  const covered = phase === 'covering' || phase === 'loading';

  return (
    <TransitionContext.Provider value={{ navigate, phase, repeats }}>
      {children}

      {/* `fixed inset-0`, not a viewport unit: a phone's toolbars retract as you
          scroll, and svh would leave a strip of page showing along the bottom. */}
      <div
        ref={curtainRef}
        aria-hidden
        className={`invisible fixed inset-0 z-[200] overflow-hidden ${
          covered ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full fill-ink"
        >
          <path ref={upperRef} d={upper(OPEN)} />
          <path ref={lowerRef} d={lower(OPEN)} />
        </svg>
        <div
          ref={seamRef}
          className="absolute inset-x-0 top-1/2 h-px origin-center scale-x-0 bg-eosin"
        />
      </div>

      <p role="status" className="sr-only">
        {phase === 'loading' ? 'Loading page' : ''}
      </p>
    </TransitionContext.Provider>
  );
}
