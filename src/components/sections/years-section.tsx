'use client';

import { useMemo, useRef, useState } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { career, careerYears } from '@/data/career';
import { fingerprint } from '@/lib/fingerprint';
import { cn } from '@/lib/utils';

/** Which chapter a year belongs to. */
const chapterOf = (year: number) =>
  career.findIndex((entry) => year >= entry.from && year < entry.until);

type YearsSectionProps = {
  /**
   * The year now. Handed down by the page, because the server and the browser
   * have to draw the same print even when one of them is already in January.
   */
  through: number;
};

/**
 * Her career as a fingerprint: one ridge for every year in practice, growing
 * outward from 2006. The ridge count is the data, so a new year draws the next
 * ridge.
 */
export function YearsSection({ through }: YearsSectionProps) {
  const rootRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const years = useMemo(() => careerYears(through), [through]);
  const ridges = useMemo(() => fingerprint(years.length), [years]);

  useGSAP(
    () => {
      const print = rootRef.current?.querySelector<SVGSVGElement>('[data-print]');
      if (!print) return;

      const entries = gsap.utils.toArray<HTMLElement>('[data-entry]');
      const mm = gsap.matchMedia();

      // A ridge at zero length still paints its round cap as a dot, so it stays
      // transparent until it starts to draw.
      const draw = (paths: Element[], each: number) =>
        gsap
          .timeline()
          .fromTo(
            paths,
            { drawSVG: '0% 0%' },
            { drawSVG: '0% 100%', duration: 1.4, stagger: each, ease: 'power2.inOut' },
            0,
          )
          .fromTo(
            paths,
            { opacity: 0 },
            { opacity: 1, duration: 0.15, stagger: each, ease: 'none' },
            0,
          );

      // Side by side: the print is held, and each chapter draws its own years
      // as it comes up. Scrolling back rubs them out again.
      mm.add('(min-width: 1024px)', () => {
        entries.forEach((entry, index) => {
          ScrollTrigger.create({
            trigger: entry,
            start: 'top 60%',
            end: 'bottom 60%',
            onToggle: ({ isActive }) => isActive && setActive(index),
          });
        });
      });

      mm.add(
        '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
        () => {
          entries.forEach((entry, chapter) => {
            ScrollTrigger.create({
              trigger: entry,
              start: 'top 76%',
              animation: draw(
                gsap.utils.toArray(`[data-chapter="${chapter}"]`, print),
                0.12,
              ),
              toggleActions: 'play none none reverse',
            });
          });
        },
      );

      // Stacked, the print has scrolled away by the second entry, so all of it
      // draws while it is on screen.
      mm.add(
        '(max-width: 1023px) and (prefers-reduced-motion: no-preference)',
        () => {
          ScrollTrigger.create({
            trigger: print,
            start: 'top 85%',
            end: 'bottom 60%',
            scrub: 0.6,
            animation: draw(gsap.utils.toArray('[data-chapter]', print), 0.12),
          });
        },
      );

      return () => mm.revert();
    },
    { scope: rootRef },
  );

  return (
    <section
      ref={rootRef}
      id="experience"
      aria-labelledby="experience-title"
      className="relative bg-rose-soft text-ink"
    >
      <div className="shell grid gap-x-20 py-24 lg:grid-cols-2 lg:py-0">
        {/* ---------------- The print ---------------- */}
        <div className="flex flex-col gap-10 pb-14 lg:sticky lg:top-0 lg:h-svh lg:gap-[4svh] lg:self-start lg:pt-28 lg:pb-12">
          <h2 id="experience-title" className="max-w-[18ch] text-display-md">
            One ridge for every year in practice
          </h2>

          <svg
            data-print
            viewBox="40 8 520 584"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            role="img"
            aria-label={`A fingerprint with ${years.length} ridges, one for each year from ${years[0]} to ${through}`}
            className="mx-auto w-full max-w-[19rem] overflow-visible lg:mx-0 lg:min-h-0 lg:w-auto lg:max-w-none lg:flex-1 lg:self-start"
          >
            {ridges.map((d, index) => {
              const chapter = chapterOf(years[index]);

              return (
                <g key={years[index]}>
                  {/* The years still to come, already faintly there. */}
                  <path d={d} strokeWidth="1.5" className="stroke-ink/15" />
                  <path
                    d={d}
                    data-chapter={chapter}
                    className={cn(
                      'stroke-ink transition-[stroke,stroke-width] duration-700 [stroke-width:4.5]',
                      'print:opacity-100! print:[stroke-dasharray:none]!',
                      chapter === active &&
                        'lg:stroke-eosin-deep lg:[stroke-width:6.5]',
                    )}
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* ---------------- The years ---------------- */}
        <ol className="lg:pt-[30svh] lg:pb-[26svh]">
          {career.map((entry, index) => (
            <li
              key={entry.id}
              data-entry
              className="relative border-t border-ink/15 py-10 lg:py-[8svh]"
            >
              {/* Marks the entry whose ridges are lit. The rest are quieter but
                  never faded: this is her record, and people read ahead. */}
              <span
                aria-hidden
                className={cn(
                  'absolute inset-x-0 -top-px hidden h-0.5 bg-eosin transition-transform duration-700 ease-part lg:block',
                  index === active ? 'scale-x-100' : 'scale-x-0',
                )}
              />
              <p className="text-[1.0625rem] font-medium text-eosin-deep tabular-nums">
                {entry.period}
              </p>
              <h3
                className={cn(
                  'mt-3 text-display-sm transition-colors duration-500',
                  index !== active && 'lg:text-dusk',
                )}
              >
                {entry.title}
              </h3>
              <p className="mt-2 text-[1.0625rem] font-medium">{entry.place}</p>
              <p className="prose-brand mt-4 max-w-[46ch]">{entry.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
