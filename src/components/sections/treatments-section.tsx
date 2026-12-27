'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useReveals } from '@/components/motion/use-reveals';
import { CtaPill } from '@/components/ui/cta-pill';
import { TransitionLink } from '@/components/ui/transition-link';
import { treatments, type Treatment } from '@/data/treatments';
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '@/lib/gsap';
import { cn } from '@/lib/utils';

/** Where the subject sits. The pane is tall and most of the pictures are wide. */
const FOCUS: Record<string, string> = {
  acne: '58% 50%',
  aesthetic: '72% 50%',
  'eczema-psoriasis': '52% 50%',
  'hair-scalp': '55% 50%',
  rejuvenation: '66% 50%',
  regenerative: '20% 50%',
  allergy: '50% 40%',
};

// Barely wider than the pane to begin with, so it parts to a point at each side.
const SHUT = 'ellipse(52% 0% at 50% 50%)';
const OPEN = 'ellipse(72% 72% at 50% 50%)';

/** The pane is as tall as the screen under the header, so the height decides. */
const paneSizes = ({ image }: Treatment) =>
  `calc((100vh - 5rem) * ${(image.width / image.height).toFixed(2)})`;

/**
 * What she treats, as an index. The list does all the work and reads the same
 * without the pictures, which are only there to help someone recognise a word
 * they may not know.
 */
export function TreatmentsSection() {
  const rootRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const pane = useRef({
    shown: 0,
    wanted: 0,
    depth: 1,
    turning: null as gsap.core.Timeline | null,
  });
  useReveals(rootRef);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      const read = (index: number) => {
        // Pointing at an entry is a clearer request than scrolling past one.
        const held =
          listRef.current?.matches(':hover') ||
          listRef.current?.querySelector(':focus-visible');
        if (!held) setActive(index);
      };

      // Crossings rather than ranges: a fast flick can jump clean over a range,
      // but it still crosses the line.
      mm.add('(min-width: 1024px)', () => {
        gsap.utils.toArray<HTMLElement>('[data-entry]').forEach((entry, index) => {
          ScrollTrigger.create({
            trigger: entry,
            start: 'top 58%',
            onEnter: () => read(index),
            onLeaveBack: () => read(Math.max(0, index - 1)),
          });
        });
      });

      return () => mm.revert();
    },
    { scope: rootRef },
  );

  // One picture opens at a time, over one that is already whole, so there is
  // always a full frame underneath. If the reader has moved on before it
  // finishes, it hurries, and only the entry they ended up on opens next.
  useGSAP(
    (_context, contextSafe) => {
      if (!contextSafe) return;
      const state = pane.current;
      const pictures = gsap.utils.toArray<HTMLElement>('[data-picture]');

      const turn = contextSafe(() => {
        if (state.wanted === state.shown) return;
        if (state.turning) {
          state.turning.timeScale(2.5);
          return;
        }

        const picture = pictures[state.wanted];
        state.shown = state.wanted;
        state.depth += 1;
        gsap.set(picture, { zIndex: state.depth });
        if (prefersReducedMotion()) return;

        state.turning = gsap
          .timeline({
            onComplete: () => {
              state.turning = null;
              turn();
            },
          })
          .fromTo(
            picture,
            { clipPath: SHUT },
            {
              clipPath: OPEN,
              duration: 0.9,
              ease: 'power3.inOut',
              clearProps: 'clipPath',
            },
            0,
          )
          .fromTo(
            picture.querySelector('img'),
            { scale: 1.1 },
            { scale: 1, duration: 1.1, clearProps: 'scale,transform' },
            0,
          );
      });

      state.wanted = active;
      turn();
    },
    { scope: rootRef, dependencies: [active] },
  );

  return (
    <section
      ref={rootRef}
      id="treatments"
      aria-labelledby="treatments-title"
      className="relative bg-mount text-ink"
    >
      <div className="shell grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-x-16 xl:gap-x-24">
        <div className="py-24 lg:py-36">
          <h2
            id="treatments-title"
            data-reveal="lines"
            className="text-display-md"
          >
            What she treats
          </h2>

          <ul ref={listRef} className="mt-12 border-b border-ink/15 lg:mt-16">
            {treatments.map((treatment, index) => {
              const current = index === active;

              return (
                <li key={treatment.slug} data-entry data-reveal="rise">
                  <TransitionLink
                    href={`/treatments#${treatment.slug}`}
                    onPointerEnter={() => setActive(index)}
                    onFocus={() => setActive(index)}
                    className="relative flex items-center justify-between gap-5 border-t border-ink/15 py-5 lg:py-8"
                  >
                    <span
                      aria-hidden
                      className={cn(
                        'absolute inset-x-0 -top-px hidden h-0.5 bg-eosin transition-transform duration-700 ease-part lg:block',
                        current ? 'scale-x-100' : 'scale-x-0',
                      )}
                    />

                    <div className="min-w-0">
                      <h3
                        className={cn(
                          // Sized so the longest name holds one line beside the
                          // picture.
                          'text-display-sm transition-colors duration-500 lg:text-[clamp(2.3rem,3.55vw,3.25rem)]/[1.06]',
                          !current && 'lg:text-dusk',
                        )}
                      >
                        {treatment.name}
                      </h3>
                      <p className="prose-brand mt-2">{treatment.concern}</p>
                    </div>

                    <span
                      data-reveal="part"
                      className="relative aspect-[4/5] w-28 shrink-0 overflow-hidden rounded-2xl bg-mount-deep sm:w-40 lg:hidden"
                    >
                      <Image
                        src={treatment.image}
                        alt=""
                        fill
                        placeholder="blur"
                        sizes="(min-width: 640px) 270px, 190px"
                        className="object-cover"
                        style={{ objectPosition: FOCUS[treatment.slug] }}
                      />
                    </span>

                    <ArrowRight
                      aria-hidden
                      strokeWidth={1.25}
                      className={cn(
                        'hidden size-8 shrink-0 text-eosin-deep transition-[opacity,transform] duration-500 ease-brand lg:block',
                        current ? 'opacity-100' : '-translate-x-4 opacity-0',
                      )}
                    />
                  </TransitionLink>
                </li>
              );
            })}
          </ul>

          <div
            data-reveal="rise"
            className="mt-12 flex flex-col items-start gap-7 sm:flex-row sm:items-center sm:gap-10"
          >
            <CtaPill href="/treatments" label="See all treatments" variant="quiet" />
            <p className="prose-brand max-w-[34ch]">
              Not sure which of these is yours? Finding out is what the
              consultation is for.
            </p>
          </div>
        </div>

        {/* Starts level with the heading, then fills the right of the screen
            under the header, out to the edge. */}
        <div
          aria-hidden
          className="hidden lg:-mr-10 lg:block lg:pt-36 xl:mr-[calc(-4rem-max(0px,(100vw-90rem)/2))]"
        >
          <div
            data-reveal="part"
            className="sticky top-20 isolate h-[calc(100svh-5rem)] overflow-hidden bg-mount-deep"
          >
            {treatments.map((treatment, index) => (
              <div
                key={treatment.slug}
                data-picture
                className={cn('absolute inset-0', index === 0 && 'z-1')}
              >
                <Image
                  src={treatment.image}
                  alt=""
                  fill
                  placeholder="blur"
                  sizes={paneSizes(treatment)}
                  className="object-cover"
                  style={{ objectPosition: FOCUS[treatment.slug] }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
