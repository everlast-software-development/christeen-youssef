'use client';

import { Fragment, useRef, useState } from 'react';
import { TransitionLink } from '@/components/ui/transition-link';
import { gsap, useGSAP, MOTION_OK } from '@/lib/gsap';
import { researchAreas, type ResearchArea } from '@/data/about';

/** Where the seam runs, as a share of the line: the middle of the lower case. */
const SEAM = 55;
const UPPER = `inset(-30% -10% ${100 - SEAM}% -10%)`;
const LOWER = `inset(${SEAM}% -10% -30% -10%)`;
const WHOLE = 'inset(-30% -10% -30% -10%)';

const DEFAULT_NOTE = 'The underlined subjects each open an article in the Journal.';

/**
 * A word that can be opened along a horizontal seam. The second copy is the
 * lower half; it stays hidden unless the script is there to use it, so the text
 * is whole without motion.
 */
function Word({ children }: { children: string }) {
  return (
    <span className="relative inline-block">
      <span data-upper className="block">
        {children}
      </span>
      <span
        data-lower
        aria-hidden
        className="pointer-events-none invisible absolute inset-0 block select-none"
      >
        {children}
      </span>
    </span>
  );
}

function Words({ text }: { text: string }) {
  const words = text.split(' ');

  return words.map((word, index) => (
    <Fragment key={`${word}-${index}`}>
      <Word>{word}</Word>
      {index < words.length - 1 && ' '}
    </Fragment>
  ));
}

type AreaProps = {
  area: ResearchArea;
  /** The comma or full stop. Kept with the last word, so it cannot wrap alone. */
  stop: string;
  onRead: (note: string | null) => void;
};

function Area({ area, stop, onRead }: AreaProps) {
  const text = `${area.name}${stop}`;
  if (!area.article) return <Words text={text} />;

  const { slug, about } = area.article;

  return (
    <TransitionLink
      href={`/blog/${slug}`}
      onPointerEnter={() => onRead(about)}
      onPointerLeave={() => onRead(null)}
      onFocus={() => onRead(about)}
      onBlur={() => onRead(null)}
      // Drawn as a background because an underline does not reach into
      // inline-block words. Short of the end by the width of the stop.
      className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:calc(100%-0.22em)_max(2px,0.032em)] bg-[position:0_92%] bg-no-repeat transition-colors duration-300 hover:text-eosin-deep"
    >
      <Words text={text} />
    </TransitionLink>
  );
}

/**
 * What she researches, set as one run of type that does what it describes. Each
 * word arrives cut along the middle and pulled apart, and scrolling closes the
 * run in reading order.
 *
 * On a wide screen the run starts to close on its way in and is held, with CSS
 * sticky, while the rest of it does. On a phone it is longer than the screen, so
 * it closes as it travels up.
 *
 * Only someone scrolling can close it that way. For a reader who is brought here
 * by a link, or who tabs in, it closes by itself.
 */
export function ResearchSection() {
  const rootRef = useRef<HTMLElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const runRef = useRef<HTMLUListElement>(null);
  const [note, setNote] = useState<string | null>(null);

  useGSAP(
    (_context, contextSafe) => {
      const root = rootRef.current;
      const run = runRef.current;
      if (!root || !run || !contextSafe) return;

      const upper = gsap.utils.toArray<HTMLElement>('[data-upper]');
      const lower = gsap.utils.toArray<HTMLElement>('[data-lower]');
      const each = 0.22;
      // Measured in the type itself, so the cut is as wide on a phone.
      const em = (amount: number) => () =>
        amount * parseFloat(getComputedStyle(run).fontSize);

      const closing = (scrollTrigger: ScrollTrigger.Vars) => {
        const apart = {
          upper: { x: em(-0.3), y: em(-0.055) },
          lower: { x: em(0.3), y: em(0.055) },
        };

        // Set outright as well as in the timeline, where a staggered `fromTo`
        // would leave every word after the first closed until its turn.
        gsap.set(upper, { ...apart.upper, clipPath: UPPER });
        gsap.set(lower, { ...apart.lower, clipPath: LOWER, autoAlpha: 1 });

        const words = gsap
          .timeline({
            defaults: { ease: 'power2.inOut', duration: 1, stagger: each },
            scrollTrigger: { ...scrollTrigger, scrub: 0.5, invalidateOnRefresh: true },
          })
          .fromTo(upper, apart.upper, { x: 0, y: 0 }, 0)
          .fromTo(lower, apart.lower, { x: 0, y: 0 }, 0)
          // Closed: one whole word again, with no join left to show.
          .set(upper, { clipPath: WHOLE, stagger: each }, 1)
          .set(lower, { autoAlpha: 0, stagger: each }, 1);

        const closeNow = contextSafe(() => {
          words.scrollTrigger?.kill(false, true);
          gsap.to(words, {
            progress: 1,
            duration: 0.9,
            ease: 'power2.out',
            // The scrub is still catching up, and it is a tween of this too.
            overwrite: true,
          });
        });

        const onFocus = ({ target }: FocusEvent) => {
          closeNow();

          // The browser would stop as soon as the link was over the bottom edge.
          // A link that leads here puts focus on the heading instead, and the page
          // is already on its way to that.
          const link = (target as HTMLElement).closest('a:focus-visible');
          if (!link) return;
          const { top, bottom } = link.getBoundingClientRect();
          if (top < 112 || bottom > window.innerHeight - 112) {
            link.scrollIntoView({ block: 'center' });
          }
        };

        root.addEventListener('focusin', onFocus);
        if (window.location.hash === `#${root.id}`) closeNow();

        return () => root.removeEventListener('focusin', onFocus);
      };

      const mm = gsap.matchMedia();

      mm.add(`(min-width: 1024px) and ${MOTION_OK}`, () =>
        closing({
          trigger: runwayRef.current,
          // More than half of it is closed when the section fills the screen,
          // which is what says that scrolling will close the rest. The last
          // stretch of the runway holds the closed text, to be read.
          start: 'top 60%',
          end: 'bottom 120%',
        }),
      );

      mm.add(`(max-width: 1023px) and ${MOTION_OK}`, () =>
        closing({ trigger: run, start: 'top 82%', end: 'bottom 62%' }),
      );

      return () => mm.revert();
    },
    { scope: rootRef },
  );

  return (
    <section
      ref={rootRef}
      id="research"
      aria-labelledby="research-title"
      data-header-surface="rose"
      className="relative bg-rose text-ink"
    >
      <div ref={runwayRef} className="lg:motion-safe:h-[160svh]">
        <div className="overflow-hidden lg:motion-safe:sticky lg:motion-safe:top-0 lg:motion-safe:h-svh">
          <div className="shell flex h-full flex-col justify-between gap-10 py-24 lg:gap-8 lg:pt-32 lg:pb-12">
            <h2 id="research-title" className="text-display-sm">
              What she researches
            </h2>

            <ul
              ref={runRef}
              className="font-display text-[min(11.2vw,4.5rem)]/[1.08] tracking-[-0.03em] lg:text-[min(5.3vw,8.6svh,5rem)]/[1.06]"
            >
              {researchAreas.map((area, index) => {
                const last = index === researchAreas.length - 1;

                return (
                  <Fragment key={area.name}>
                    <li className="inline">
                      <Area area={area} stop={last ? '.' : ','} onRead={setNote} />
                    </li>
                    {!last && ' '}
                  </Fragment>
                );
              })}
            </ul>

            <p className="text-[1.0625rem]/[1.6] lg:min-h-[1.6em]">
              {note ?? DEFAULT_NOTE}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
