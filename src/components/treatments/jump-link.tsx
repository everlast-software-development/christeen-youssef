'use client';

import type { ComponentPropsWithoutRef } from 'react';
import { useLenis } from 'lenis/react';

type JumpLinkProps = Omit<ComponentPropsWithoutRef<'a'>, 'href'> & {
  /** The id of a section on this page. */
  to: string;
};

/**
 * A link to a section of the page it is on.
 *
 * The hash is pushed rather than assigned. Assigning it makes the browser jump
 * to the section by itself, and Lenis then measures its journey from the wrong
 * end. Lenis and the native fallback both stop at the section's scroll-margin.
 */
export function JumpLink({ to, onClick, ...props }: JumpLinkProps) {
  const lenis = useLenis();

  return (
    <a
      href={`#${to}`}
      onClick={(event) => {
        onClick?.(event);

        const section = document.getElementById(to);
        if (
          !section ||
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) {
          return;
        }

        event.preventDefault();
        if (window.location.hash !== `#${to}`) {
          window.history.pushState(null, '', `#${to}`);
        }

        // Focus goes to the heading, so the next Tab is inside the section and a
        // screen reader reads out where it has landed.
        section.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });

        if (lenis) lenis.scrollTo(section, { force: true });
        else section.scrollIntoView();
      }}
      {...props}
    />
  );
}
