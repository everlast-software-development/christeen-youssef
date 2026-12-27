'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { CtaPill } from '@/components/ui/cta-pill';
import { usePageTransition } from '@/components/providers/page-transition';
import {
  CALM,
  TensionField,
  type Figure,
  type TensionState,
} from '@/components/brand/tension-field';
import {
  gsap,
  ScrollTrigger,
  useGSAP,
  prefersReducedMotion,
  MOTION_OK,
} from '@/lib/gsap';
import { useMediaQuery } from '@/hooks/use-media-query';
import { bookingLink } from '@/data/navigation';
import { PRACTISING_SINCE, profile } from '@/data/profile';
import portrait from '@/assets/hero-portrait.webp';

/** `lg:landscape:` in the classes below: one held screen, with everything on it. */
const WIDE = '(min-width: 1024px) and (orientation: landscape)';

/**
 * Where the lines part, given how much of the stage she takes up: a tall
 * ellipse centred low on her, so what shows is the arch over her head and
 * shoulders.
 */
const around = (her: number, stage: DOMRect): Figure => ({
  x: 0.5,
  y: 1 - (0.34 * her) / stage.height,
  rx: (0.475 * her * (portrait.width / portrait.height)) / stage.width,
  ry: (0.66 * her) / stage.height,
});

/**
 * The opening. Her name is set as one line, then it parts, the lines part with
 * it, and she is standing in the gap. Everything after it on the site — the page
 * transition, the image reveals, the buttons — opens the same way.
 *
 * The layout follows the shape of the screen. Upright, the name is two lines and
 * she stands under it. On its side, the name is one line and she stands in the
 * middle of it. Either way her height is `--her`, and the name is placed and
 * sized from the same measures, so it cannot slide behind her.
 */
export function HeroSection() {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const herRef = useRef<HTMLDivElement>(null);
  const field = useRef<TensionState>({ ...CALM, alpha: 0 });
  const [figure, setFigure] = useState<Figure>();
  const wide = useMediaQuery(WIDE);
  const { phase } = usePageTransition();
  // Arriving from another page: let the curtain open before the lines do.
  const [wait] = useState(() => (phase === 'idle' ? 0 : 0.45));

  useEffect(() => {
    const stage = stageRef.current;
    const her = herRef.current;
    if (!stage || !her) return;

    const observer = new ResizeObserver(() =>
      setFigure(around(her.offsetHeight, stage.getBoundingClientRect())),
    );
    observer.observe(stage);
    observer.observe(her);
    return () => observer.disconnect();
  }, []);

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        Object.assign(field.current, { part: 1, alpha: 0.7 });
        return;
      }

      // What she does and the way to book are not part of the show, so they do
      // not wait for the photograph.
      gsap.fromTo(
        '[data-copy]',
        { y: 26, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, stagger: 0.06, delay: wait + 0.1 },
      );

      const tl = gsap.timeline({ paused: true });

      tl.to(field.current, { alpha: 0.7, duration: 0.9, ease: 'power1.out' }, 0)
        .to(field.current, { part: 1, duration: 2, ease: 'power3.inOut' }, 0)
        // The name is on the page from the first paint, held together by the
        // `translate` in its class. It only has to be let go.
        .to('[data-name]', { x: 0, duration: 1.6, ease: 'power3.inOut' }, 0.05)
        .set('[data-portrait]', { opacity: 1 }, 0.2)
        .fromTo(
          '[data-portrait]',
          { clipPath: 'inset(38% 0% 62% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.5,
            ease: 'power3.inOut',
            clearProps: 'clipPath',
          },
          0.2,
        );

      // Hold the parting until there is someone to part around: on a slow
      // connection it would otherwise open onto an empty space. Capped, so a
      // stalled image cannot hold her name together for ever.
      const photo = rootRef.current?.querySelector('img');
      let started = false;
      let opening = 0;
      const start = () => {
        if (started) return;
        started = true;
        opening = window.setTimeout(() => tl.play(), wait * 1000);
      };
      const cap = window.setTimeout(start, 1400);
      photo?.decode().then(start, start);

      return () => {
        started = true;
        window.clearTimeout(cap);
        window.clearTimeout(opening);
      };
    },
    { scope: rootRef },
  );

  // Leaving. The next section rides up over this one, which stays where it is.
  useGSAP(
    () => {
      // Looked up on the document: inside useGSAP a selector string is scoped to
      // this section, and the thing doing the covering is its neighbour.
      const cover = document.querySelector('#introduction');
      const lines = rootRef.current?.querySelector<HTMLElement>('[data-lines]');
      if (!cover || !lines) return;

      const mm = gsap.matchMedia();

      mm.add(WIDE, () => {
        // Covered is not off screen, so the field would go on drawing behind the
        // next section for as long as that lasts.
        const show = (on: boolean) => () => {
          lines.style.display = on ? '' : 'none';
        };
        ScrollTrigger.create({
          trigger: cover,
          start: 'top top',
          onEnter: show(false),
          onLeaveBack: show(true),
        });
        return show(true);
      });

      // The parting widens as it is covered.
      mm.add(`${WIDE} and ${MOTION_OK}`, () => {
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: cover,
              start: 'top bottom',
              end: 'top top',
              scrub: true,
            },
          })
          .to('[data-drift="left"]', { xPercent: -14 }, 0)
          .to('[data-drift="right"]', { xPercent: 14 }, 0)
          .to('[data-lift]', { yPercent: -7 }, 0)
          .to('[data-leave]', { opacity: 0, duration: 0.3 }, 0);
      });

      return () => mm.revert();
    },
    { scope: rootRef },
  );

  return (
    <section
      ref={rootRef}
      aria-label="Introduction"
      data-header-surface="rose"
      className="relative isolate overflow-hidden bg-rose text-ink lg:landscape:sticky lg:landscape:top-0 lg:landscape:h-svh lg:landscape:min-h-[42rem]"
    >
      {/* Upright, the stage leaves room under it for the first line and the
          booking button, and she gets what the two lines of the name leave her. */}
      <div
        ref={stageRef}
        className="relative h-[clamp(30rem,100svh_-_11rem,26rem_+_62vw)] [--her:calc(100%_-_5.75rem_-_34vw)] landscape:h-[min(100svh,42rem)] landscape:[--her:min(82%,52.5vw,47.25rem)] lg:landscape:absolute lg:landscape:inset-0 lg:landscape:h-auto"
      >
        <div data-lines className="absolute inset-0">
          <TensionField
            state={field}
            figure={figure}
            density={wide ? 34 : 44}
            weight={wide ? 1.15 : 1}
            interactive
            // Gone by the time they reach the copy, which stands on the floor of
            // the screen whatever its height.
            className="lg:landscape:[mask-image:linear-gradient(to_top,transparent_20rem,#000_29rem)]"
          />
        </div>

        {/* ---------------- The name, either side of her ---------------- */}
        <h1 className="shell absolute inset-x-0 top-[5.75rem] text-[21.5vw]/[0.82] font-normal tracking-[-0.045em] landscape:top-auto landscape:bottom-[calc(var(--her)*0.73)] landscape:flex landscape:justify-between landscape:text-[min(8.7vw,7.8rem)]/[0.9]">
          <span className="sr-only">Dr. </span>
          <span data-drift="left" className="block">
            <span
              data-name
              className="block will-change-transform motion-safe:translate-x-[8%] motion-safe:landscape:translate-x-[52%]"
            >
              Christeen
            </span>
          </span>{' '}
          <span data-drift="right" className="block text-right">
            <span
              data-name
              className="block will-change-transform motion-safe:translate-x-[-8%] motion-safe:landscape:translate-x-[-68%]"
            >
              Youssef
            </span>
          </span>
          <span className="sr-only">
            , {profile.role.toLowerCase()} in {profile.city}
          </span>
        </h1>

        {/* ---------------- Her ---------------- */}
        <div
          ref={herRef}
          data-lift
          className="pointer-events-none absolute bottom-0 left-1/2 h-(--her) -translate-x-1/2"
        >
          <div data-portrait data-intro className="h-full motion-safe:opacity-0">
            <Image
              src={portrait}
              alt="Dr. Christeen Youssef in a white coat, arms folded, a stethoscope around her neck"
              preload
              sizes="(orientation: landscape) min(37vw, 33rem), 80vw"
              className="h-full w-auto max-w-none object-contain"
            />
          </div>
        </div>
      </div>

      {/* ---------------- What she does ---------------- */}
      {/* Under the stage it is on the page's own ground, so the edge of the rose
          is the edge of the photograph too. */}
      <div
        data-leave
        data-header-surface="light"
        className="bg-mount lg:landscape:absolute lg:landscape:inset-x-0 lg:landscape:bottom-0 lg:landscape:bg-transparent"
      >
        <div className="shell flex flex-col gap-10 pt-7 pb-4 md:flex-row md:justify-between md:gap-10 md:pt-10 lg:landscape:items-end lg:landscape:pt-0 lg:landscape:pb-12">
          <div className="flex max-w-[34rem] flex-col items-start lg:landscape:w-[min(24rem,26vw)]">
            <p
              data-copy
              data-intro
              className="font-display text-display-sm tracking-[-0.02em] motion-safe:opacity-0"
            >
              Reading skin since {PRACTISING_SINCE}
            </p>
            <p
              data-copy
              data-intro
              className="order-1 mt-6 text-[1.0625rem]/[1.6] text-ink/85 motion-safe:opacity-0 lg:landscape:order-none lg:landscape:mt-4"
            >
              Dermatologist in Abu Dhabi. She treats skin conditions, aesthetic
              concerns, scars and{' '}
              <span className="whitespace-nowrap">slow-healing</span> wounds,
              and researches how tissue repairs itself.
            </p>
            {/* Upright, the button comes before the sentence, to be on the first
                screen. */}
            <div
              data-copy
              data-intro
              className="mt-5 flex flex-wrap gap-3 max-sm:gap-2 lg:max-xl:gap-2 motion-safe:opacity-0 lg:landscape:mt-7 lg:landscape:flex-nowrap"
            >
              <CtaPill
                href={bookingLink.href}
                label={bookingLink.label}
                className="max-sm:px-5 lg:max-xl:px-4.5"
              />
              <CtaPill
                href="/before-and-after"
                label="See results"
                variant="quiet"
                className="max-sm:px-5 lg:max-xl:px-4.5"
              />
            </div>
          </div>

          <ul className="space-y-4 md:w-[16rem] md:shrink-0 lg:landscape:w-[min(20rem,23vw)]">
            {profile.posts.map((post) => (
              <li
                key={post.title}
                data-copy
                data-intro
                className="border-t border-ink/25 pt-4 motion-safe:opacity-0"
              >
                <p className="font-medium">{post.title}</p>
                <p className="text-[0.95rem] text-ink/75">{post.place}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
