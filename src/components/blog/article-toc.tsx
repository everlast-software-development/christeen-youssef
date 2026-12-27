'use client';

import { useEffect, useState, type MouseEvent } from 'react';
import { useLenis } from 'lenis/react';
import { FoldMark } from '@/components/blog/fold-mark';
import { CLEAR_OF_HEADER } from '@/components/layout/clear-of-header';
import { cn } from '@/lib/utils';

type TocItem = { id: string; label: string };

/**
 * The contents of a long article: held beside the text on a wide screen, folded
 * above it on a small one. Plain anchors, so a section can be linked to and the
 * list works before any script has loaded.
 */
export function ArticleToc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState('');
  const lenis = useLenis();

  useEffect(() => {
    const inView = new Set<string>();

    // A band across the upper part of the screen, where the eye is reading.
    // The first section in document order that touches it is the current one.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) inView.add(target.id);
          else inView.delete(target.id);
        }
        const current = items.find(({ id }) => inView.has(id));
        if (current) setActive(current.id);
      },
      { rootMargin: '-128px 0px -62% 0px' },
    );

    for (const { id } of items) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [items]);

  const jump = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const section = document.getElementById(id);
    // Without Lenis the browser's own jump is the right one.
    if (!section || !lenis || event.metaKey || event.ctrlKey || event.shiftKey) {
      return;
    }

    event.preventDefault();
    window.history.pushState(null, '', `#${id}`);
    // Stops at the section's own scroll margin, which clears the fixed header.
    lenis.scrollTo(section);
    // Preventing the jump also prevents focus moving with it.
    section.focus({ preventScroll: true });
  };

  const links = (
    <ol className="border-l border-ink/15">
      {items.map(({ id, label }) => {
        const current = id === active;

        return (
          <li key={id}>
            <a
              href={`#${id}`}
              onClick={(event) => jump(event, id)}
              aria-current={current ? 'location' : undefined}
              className={cn(
                'relative flex min-h-11 items-center py-2 pl-5 text-[0.9375rem]/[1.35] transition-colors duration-300 hover:text-ink',
                current ? 'text-ink' : 'text-dusk',
              )}
            >
              <span
                aria-hidden
                className={cn(
                  'absolute inset-y-1 -left-px w-0.5 bg-eosin transition-transform duration-500 ease-part',
                  current ? 'scale-y-100' : 'scale-y-0',
                )}
              />
              {label}
            </a>
          </li>
        );
      })}
    </ol>
  );

  return (
    <>
      <nav
        aria-label="In this article"
        className="hidden lg:sticky lg:top-28 lg:col-span-3 lg:block lg:max-w-[16rem] lg:self-start"
      >
        <p aria-hidden className="mb-4 font-medium">
          In this article
        </p>
        {links}
      </nav>

      <nav aria-label="In this article" className="mb-10 lg:hidden">
        <details className="group border-y border-ink/15">
          <summary
            className={cn(
              CLEAR_OF_HEADER,
              'flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 font-medium [&::-webkit-details-marker]:hidden',
            )}
          >
            In this article
            <FoldMark />
          </summary>
          <div className="pt-3 pb-6">{links}</div>
        </details>
      </nav>
    </>
  );
}
