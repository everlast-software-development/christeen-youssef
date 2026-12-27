'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import { useLenis } from 'lenis/react';
import { SkinCanvas, type SkinView } from '@/components/healing/skin-canvas';
import { scrollAt, useHeldPlace } from '@/components/healing/use-held-place';
import { useReveals } from '@/components/motion/use-reveals';
import { TransitionLink } from '@/components/ui/transition-link';
import { useMediaQuery } from '@/hooks/use-media-query';
import { useTallScreen } from '@/hooks/use-tall-screen';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { cn } from '@/lib/utils';
import { healingClock, healingStages, type HealingLabel } from '@/data/healing';

/** Where the drawing stands when the stage locks, then after each quarter. */
const REST = [0.55, 1, 2, 3, 4];
/** How much of each quarter the tissue spends changing. The rest is for reading. */
const CHANGING = 0.66;
/** How far below the fold the cut is made, as a share of the screen. */
const APPROACH = 0.7;

/** Below this many pixels the copy leaves the drawing no room, so list it instead. */
const MIN_HEIGHT = 600;

const ease = gsap.parseEase('sine.inOut');

/** Pixels scrolled since the cut, to a stage of healing and a place in the four. */
function read(scrolled: number, approach: number, runway: number) {
  if (scrolled < approach) {
    return { stage: REST[0] * ease(Math.max(0, scrolled / approach)), place: 0 };
  }
  const place = Math.min(3.9999, ((scrolled - approach) / runway) * 4);
  const index = Math.floor(place);
  const t = ease(Math.min(1, (place - index) / CHANGING));
  return { stage: REST[index] + (REST[index + 1] - REST[index]) * t, place };
}

/**
 * A cut in skin, seen in cross section and stained the way she sees it, healing
 * as the page scrolls. The clock on the left is the time since the cut.
 *
 * Held with CSS sticky inside a tall runway rather than a ScrollTrigger pin: it
 * behaves the same under a thumb as under a wheel, and wraps nothing in a spacer
 * React does not know about.
 *
 * With reduced motion, without WebGL 2, or on a screen too short to hold both the
 * copy and the drawing, the runway collapses and the same four stages are a list,
 * each with its own picture.
 */
export function HealingSection() {
  const rootRef = useRef<HTMLElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const clockRef = useRef<HTMLParagraphElement>(null);

  const progress = useRef({ stage: 0 });
  const view = useRef<SkinView>({ x: 0, y: 0, unit: 0, reach: 0.42, bottom: 0 });

  const [active, setActive] = useState(0);
  const [drawable, setDrawable] = useState(true);
  const onUnavailable = useCallback(() => setDrawable(false), []);
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const tall = useTallScreen(MIN_HEIGHT);
  const live = drawable && tall && !reduced;
  const lenis = useLenis();
  const hold = useHeldPlace(runwayRef, listRef, live);
  useReveals(rootRef);

  // The drawing takes whatever height the longest copy leaves it, so the two can
  // never meet, and the labels are hung from the same three numbers.
  useEffect(() => {
    const stage = stageRef.current;
    const copy = copyRef.current;
    const rail = railRef.current;
    if (!live || !stage || !copy || !rail) return;

    const measure = () => {
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      const wide = width >= 1024;
      const bottom = height - rail.offsetHeight;
      const scale = (surface: number) => {
        const depth = Math.max(0, bottom - surface);
        return wide
          ? Math.min(Math.max(depth / 0.9, 300), 680)
          : Math.min(Math.max(depth / 0.98, 250), width / 1.2);
      };

      // The scab stands proud of the surface, more so the larger the drawing.
      const floor = copy.offsetTop + copy.offsetHeight;
      const clear = Math.max(wide ? 72 : 46, 24 + 0.12 * scale(floor));
      const y = Math.max(floor + clear, height * (wide ? 0.4 : 0.36));
      const unit = scale(y);
      const x = width * (wide ? 0.56 : 0.5);

      view.current = { x, y, unit, reach: wide ? 0.42 : 0.33, bottom };
      stage.style.setProperty('--x', `${x}px`);
      stage.style.setProperty('--y', `${y}px`);
      stage.style.setProperty('--u', `${unit}px`);
    };

    measure();
    const observer = new ResizeObserver(measure);
    for (const element of [stage, copy, rail]) observer.observe(element);
    return () => observer.disconnect();
  }, [live]);

  useGSAP(
    () => {
      const runway = runwayRef.current;
      if (!runway || !live) return;

      const labels = gsap.utils.toArray<HTMLElement>('[data-label]');
      const fills = gsap.utils.toArray<HTMLElement>('[data-fill]');

      const show = () => {
        const { stage } = progress.current;
        if (clockRef.current) clockRef.current.textContent = healingClock(stage);
        for (const label of labels) {
          // A name appears once the thing it names has arrived.
          const at = Number(label.dataset.label);
          label.toggleAttribute('data-on', stage > at - 0.16 && stage < at + 0.12);
        }
      };

      // Lenis has already smoothed the wheel. This only takes the edge off a
      // jump, such as a click on the rail or a flick on a phone.
      const heal = gsap.quickTo(progress.current, 'stage', {
        duration: 0.45,
        ease: 'power2.out',
        onUpdate: show,
      });

      const update = (self: ScrollTrigger) => {
        const approach = window.innerHeight * APPROACH;
        const length = self.end - self.start;
        const travelled = self.progress * length;
        const { stage, place } = read(travelled, approach, length - approach);
        hold(
          travelled > approach && self.progress < 1
            ? (travelled - approach) / (length - approach)
            : null,
        );
        heal(stage);
        setActive(Math.floor(place));
        fills.forEach((fill, index) => {
          fill.style.scale = `${gsap.utils.clamp(0, 1, place - index)} 1`;
        });
      };

      ScrollTrigger.create({
        trigger: runway,
        start: () => `top ${APPROACH * 100}%`,
        end: 'bottom bottom',
        onUpdate: update,
        onRefresh: update,
      });
    },
    { scope: rootRef, dependencies: [live, hold], revertOnUpdate: true },
  );

  /** Scrolls to where a stage has finished arriving. */
  const go = useCallback(
    (index: number) => {
      const runway = runwayRef.current;
      // In the list version every stage is already where it belongs.
      if (!runway || !live) return;
      const target = scrollAt(runway, (index + 0.82) / 4);
      if (lenis) lenis.scrollTo(target, { duration: 1.5 });
      else window.scrollTo({ top: target });
    },
    [lenis, live],
  );

  return (
    <section
      ref={rootRef}
      id="healing"
      aria-labelledby="healing-title"
      data-header-surface="light"
      // Switches every `live:` and `still:` class below. See globals.css.
      data-live={live ? '' : undefined}
      data-still={live ? undefined : ''}
      className="relative bg-mount text-ink"
    >
      <div className="shell grid gap-6 pt-24 pb-10 lg:grid-cols-12 lg:items-end lg:gap-x-8 lg:pt-36 lg:pb-14">
        <h2
          id="healing-title"
          data-reveal="lines"
          className="text-display-lg lg:col-span-7"
        >
          How skin closes
        </h2>
        <p
          data-reveal="rise"
          className="max-w-[46ch] text-[1.0625rem]/[1.6] text-ink-soft lg:col-span-5"
        >
          A cut through the skin heals in four stages, drawn here in cross
          section and in the colours of a stained slide. Much of Dr. Christeen’s
          research is about changing how the later ones go.
        </p>
      </div>

      <div ref={runwayRef} className="live:h-[520svh]">
        <div
          ref={stageRef}
          className="relative isolate live:sticky live:top-0 live:h-svh live:overflow-hidden"
        >
          {live && (
            <SkinCanvas
              progress={progress}
              view={view}
              onUnavailable={onUnavailable}
              className="-z-10"
            />
          )}

          <div
            ref={copyRef}
            className="live:shell live:pt-20 md:live:pt-24 lg:live:grid lg:live:grid-cols-12 lg:live:gap-x-8 lg:live:pt-32"
          >
            <p
              ref={clockRef}
              aria-hidden
              className="hidden font-display text-[clamp(3.25rem,6.6vw,6.5rem)]/[0.95] whitespace-nowrap max-lg:[@media(max-height:44rem)]:text-[2.5rem] text-eosin-deep lining-nums tabular-nums live:block lg:col-span-5"
            >
              0 seconds
            </p>

            <ol
              ref={listRef}
              className="live:mt-5 max-lg:[@media(max-height:44rem)]:live:mt-2 live:grid lg:col-span-7 lg:live:mt-0"
            >
              {healingStages.map((stage, index) => {
                const current = index === active;

                return (
                  <li
                    key={stage.name}
                    // The stages share one spot. A link inside a hidden one can
                    // still take focus, so bring its stage to it.
                    onFocus={() => {
                      if (!current) go(index);
                    }}
                    className={cn(
                      'scroll-mt-24 still:pb-16',
                      'live:[grid-area:1/1] live:transition-opacity live:duration-500',
                      !current &&
                        'live:pointer-events-none live:opacity-0',
                    )}
                  >
                    <div className="grid gap-4 max-lg:[@media(max-height:44rem)]:gap-2 still:shell md:grid-cols-2 md:gap-x-8 lg:grid-cols-7">
                      <div className="lg:col-span-4">
                        <h3 className="text-display-sm max-lg:[@media(max-height:44rem)]:text-display-xs">{stage.name}</h3>
                        <p className="mt-1 text-eosin-deep live:sr-only">
                          {stage.time}
                        </p>
                        <p className="mt-3 max-w-[42ch] text-[1.0625rem]/[1.5] max-lg:[@media(max-height:44rem)]:mt-1 lg:text-[1.1875rem]/[1.5]">
                          {stage.body}
                        </p>
                      </div>
                      <div className="max-w-[46ch] text-[0.95rem]/[1.55] text-ink-soft md:pt-2.5 lg:col-span-3">
                        <p>{stage.work}</p>
                        {stage.link && (
                          <TransitionLink
                            href={stage.link.href}
                            className="mt-1 inline-flex min-h-11 items-center font-medium text-eosin-deep underline decoration-eosin/40 underline-offset-4 transition-colors duration-300 hover:decoration-eosin-deep"
                          >
                            {stage.link.label}
                          </TransitionLink>
                        )}
                      </div>
                    </div>

                    {/* What the drawing shows, for anyone who cannot see it. */}
                    <p className="sr-only still:hidden">{stage.alt}</p>
                    <Image
                      src={stage.still}
                      alt={stage.alt}
                      sizes="100vw"
                      className="mt-8 h-[clamp(15rem,32vw,28rem)] w-full object-cover object-[60%_30%] live:hidden"
                    />

                    {stage.labels.map((label) => (
                      <Label key={label.text} at={index + 1} {...label} />
                    ))}
                  </li>
                );
              })}
            </ol>
          </div>

          <nav
            ref={railRef}
            aria-label="Stages of healing"
            className="absolute inset-x-0 bottom-0 hidden bg-mount live:block"
          >
            <div className="shell flex gap-1 min-[24rem]:gap-2 lg:grid lg:grid-cols-4 lg:gap-8">
              {healingStages.map((stage, index) => (
                <button
                  key={stage.name}
                  type="button"
                  aria-current={index === active ? 'step' : undefined}
                  onClick={() => go(index)}
                  className={cn(
                    'relative flex min-h-14 flex-auto flex-col justify-center text-left text-[0.95rem]/[1.3] transition-colors duration-300 hover:text-ink max-[22.4rem]:text-[0.8125rem] lg:min-h-[4.75rem]',
                    index === active ? 'text-ink' : 'text-dusk',
                  )}
                >
                  <span aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-ink/12">
                    <span
                      data-fill
                      className="block h-full origin-left scale-x-0 bg-eosin-deep"
                    />
                  </span>
                  <span className="font-medium">{stage.name}</span>
                  <span className="hidden lg:block">{stage.time}</span>
                </button>
              ))}
            </div>
          </nav>
        </div>
      </div>
    </section>
  );
}

/** A name on a white plate, a hairline, and a ring on the thing it names. */
function Label({
  at,
  text,
  x,
  y,
  side,
  reach,
  wide,
  phoneX = x,
}: HealingLabel & { at: number }) {
  const right = side === 'right';

  return (
    <span
      aria-hidden
      data-label={at}
      style={
        {
          '--at': x,
          '--at-phone': phoneX,
          top: `calc(var(--y) + ${y} * var(--u))`,
          '--reach': `calc(${reach} * var(--u))`,
        } as CSSProperties
      }
      className={cn(
        'pointer-events-none absolute left-[calc(var(--x)+var(--at-phone)*var(--u))] hidden items-center opacity-0 lg:left-[calc(var(--x)+var(--at)*var(--u))] transition-opacity duration-300 data-on:opacity-100 data-on:duration-500',
        right ? '-translate-y-1/2' : '-translate-x-full -translate-y-1/2 flex-row-reverse',
        wide
          ? 'lg:live:flex'
          : 'live:flex',
      )}
    >
      <span
        className={cn(
          'size-2.5 shrink-0 rounded-full border-2 border-ink bg-mount',
          right ? '-ml-[5px]' : '-mr-[5px]',
        )}
      />
      <span className="h-px w-5 shrink-0 max-[22.4rem]:w-3 bg-ink lg:w-(--reach)" />
      <span className="rounded-[3px] bg-mount px-2.5 py-1 text-[0.95rem]/[1.3] font-medium whitespace-nowrap max-[22.4rem]:px-1.5 max-[22.4rem]:text-[0.875rem] text-ink">
        {text}
      </span>
    </span>
  );
}
