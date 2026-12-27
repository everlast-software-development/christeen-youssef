'use client';

import { useEffect, useRef, useState } from 'react';
import { JumpLink } from '@/components/treatments/jump-link';
import { prefersReducedMotion } from '@/lib/gsap';
import { treatments } from '@/data/treatments';
import { cn } from '@/lib/utils';

/**
 * The seven names, held beside the sections from xl up and under the header
 * below it. One list for both, so there is one set of links to tab through.
 *
 * It has to sit in a `relative` wrapper with the sections and nothing else: at
 * xl it fills that wrapper, and the list sticks inside it.
 */
export function TreatmentIndex() {
  const navRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState<string | null>(null);
  /** One character per link: '1' while an ink section is passing under it. */
  const [ink, setInk] = useState('');

  // The section being read is whichever one crosses a line 40% down the screen.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          setCurrent((was) => {
            if (isIntersecting) return target.id;
            return was === target.id ? null : was;
          });
        }
      },
      { rootMargin: '-40% 0px -60% 0px' },
    );

    for (const { slug } of treatments) {
      const section = document.getElementById(slug);
      if (section) observer.observe(section);
    }

    return () => observer.disconnect();
  }, []);

  // Asked link by link, so the names change colour one at a time as the edge of
  // the ink section climbs past them.
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    const links = Array.from(nav.querySelectorAll('a'));
    const fields = Array.from(
      nav.parentElement?.querySelectorAll('[data-header-surface="dark"]') ?? [],
    );
    let frame = 0;

    const read = () => {
      frame = 0;
      const boxes = fields.map((field) => field.getBoundingClientRect());

      setInk(
        links
          .map((link) => {
            const { top, height } = link.getBoundingClientRect();
            const middle = top + height / 2;
            return boxes.some((box) => box.top <= middle && box.bottom > middle)
              ? '1'
              : '0';
          })
          .join(''),
      );
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };

    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  // Below xl the list runs off the side of the screen, so it follows along.
  useEffect(() => {
    const list = listRef.current;
    const link = list?.querySelector<HTMLElement>('[aria-current]');
    if (!list || !link || list.scrollWidth <= list.clientWidth) return;

    list.scrollTo({
      left: link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }, [current]);

  return (
    <nav
      ref={navRef}
      aria-label="Treatments"
      className="sticky top-20 z-30 xl:pointer-events-none xl:absolute xl:inset-0"
    >
      <div
        className={cn(
          'transition-colors duration-500 max-xl:border-b max-xl:backdrop-blur-lg xl:shell xl:h-full xl:pt-28 xl:pb-20',
          ink.startsWith('1')
            ? 'max-xl:border-mount/15 max-xl:bg-ink/85'
            : 'max-xl:border-ink/15 max-xl:bg-mount/88',
        )}
      >
        <ul
          ref={listRef}
          className="relative flex overflow-x-auto px-2 [scrollbar-width:none] md:px-7 xl:pointer-events-auto xl:sticky xl:top-36 xl:w-52 xl:flex-col xl:overflow-visible xl:px-0"
        >
          {treatments.map(({ slug, name }, index) => {
            const isCurrent = slug === current;

            return (
              <li key={slug} className="shrink-0">
                <JumpLink
                  to={slug}
                  aria-current={isCurrent ? 'location' : undefined}
                  className={cn(
                    'relative flex min-h-13 items-center px-3 font-medium whitespace-nowrap transition-colors duration-300 max-xl:focus-visible:-outline-offset-4 xl:min-h-11 xl:px-0 xl:py-2 xl:leading-snug xl:whitespace-normal',
                    ink[index] === '1' && 'focus-visible:outline-eosin-light',
                    ink[index] === '1'
                      ? isCurrent
                        ? 'text-mount'
                        : 'text-mount/70 hover:text-mount'
                      : isCurrent
                        ? 'text-ink'
                        : 'text-dusk hover:text-ink',
                  )}
                >
                  <svg
                    aria-hidden
                    viewBox="0 0 60 6"
                    preserveAspectRatio="none"
                    className={cn(
                      'absolute inset-x-3 bottom-1.5 h-1.5 w-[calc(100%-1.5rem)] transition-[clip-path] duration-700 ease-brand xl:inset-x-0 xl:top-1/2 xl:bottom-auto xl:-mt-0.75 xl:w-7',
                      isCurrent
                        ? '[clip-path:inset(0)]'
                        : '[clip-path:inset(0_100%_0_0)]',
                    )}
                  >
                    <path
                      d="M0 3C14 0.4 24 5.4 36 3.2S54 2 60 3"
                      fill="none"
                      strokeWidth="2"
                      vectorEffect="non-scaling-stroke"
                      className="stroke-eosin"
                    />
                  </svg>

                  <span
                    className={cn(
                      'transition-transform duration-700 ease-brand',
                      isCurrent && 'xl:translate-x-10',
                    )}
                  >
                    {name}
                  </span>
                </JumpLink>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
