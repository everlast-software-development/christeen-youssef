'use client';

import { useEffect, useId, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { motion, type Variants } from 'motion/react';
import { useLenis } from 'lenis/react';
import { BrandLockup } from '@/components/brand/brand-mark';
import { isCurrent, LOCKUP, NavLine } from '@/components/layout/nav-line';
import { TextReveal } from '@/components/ui/cascade-text';
import { ClinicStatus } from '@/components/ui/clinic-status';
import { CtaPill } from '@/components/ui/cta-pill';
import { TransitionLink } from '@/components/ui/transition-link';
import { bookingLink, navigationItems } from '@/data/navigation';
import { schedule } from '@/data/schedule';
import { CLINIC_TEL, whatsappLink } from '@/lib/clinic';
import { cn } from '@/lib/utils';

// Below xl the bar has no inline links, so the panel carries the whole nav.
const LINKS = [{ label: 'Home', href: '/' }, ...navigationItems];

const LIST: Variants = {
  open: { transition: { delayChildren: 0.25, staggerChildren: 0.055 } },
  shut: {},
};

const ITEM: Variants = {
  open: { y: 0, opacity: 1, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } },
  shut: { y: 28, opacity: 0, transition: { duration: 0.2 } },
};

const CONTACT =
  'inline-flex min-h-11 items-center text-mount/85 underline decoration-mount/30 underline-offset-[0.35em] transition-colors duration-300 hover:text-mount hover:decoration-eosin-light';

/**
 * The menu below xl. An ink field that parts from a seam level with the button
 * that opened it, the same way the curtain and the pictures do.
 *
 * The button never moves: it sits over the field and changes its own label. The
 * field is always in the document at its full size and only its clip changes, so
 * nothing is laid out again while it opens.
 */
export function LiquidMenu({
  open,
  onOpenChange,
  onDark = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The closed button is over a dark surface. */
  onDark?: boolean;
}) {
  const pathname = usePathname();
  const lenis = useLenis();
  const panelId = useId();

  const rootRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const state = open ? 'open' : 'shut';

  // A link to another page leaves the menu standing: the curtain shuts over it,
  // and the header closes it when the route changes. Only a link to this very
  // page has to close it here.
  const closeIfHere = (href: string) =>
    href === pathname ? () => onOpenChange(false) : undefined;

  useEffect(() => {
    if (!open || !lenis) return;
    lenis.stop();
    return () => lenis.start();
  }, [open, lenis]);

  useEffect(() => {
    if (!open) return;

    panelRef.current?.querySelector('a')?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onOpenChange(false);
        toggleRef.current?.focus();
        return;
      }

      if (event.key !== 'Tab') return;

      // Round and round: the button, the links, the button again.
      const stops = rootRef.current?.querySelectorAll<HTMLElement>('a[href], button');
      if (!stops?.length) return;

      const first = stops[0];
      const last = stops[stops.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  return (
    <div
      ref={rootRef}
      role={open ? 'dialog' : undefined}
      aria-modal={open || undefined}
      aria-label={open ? 'Menu' : undefined}
      data-header-surface={open ? 'dark' : undefined}
      className="pointer-events-none fixed inset-0 z-50 xl:hidden print:hidden"
    >
      <div
        aria-hidden
        onClick={() => onOpenChange(false)}
        className={cn(
          'absolute inset-0 bg-ink/40 transition-opacity duration-500',
          open ? 'pointer-events-auto opacity-100' : 'opacity-0',
        )}
      />

      <button
        ref={toggleRef}
        type="button"
        onClick={() => onOpenChange(!open)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? 'Close menu' : 'Open menu'}
        className={cn(
          'group pointer-events-auto absolute top-4 right-5 z-10 flex h-12 w-28 cursor-pointer items-center justify-between rounded-full border px-5 transition-colors duration-300 hover:[--cascade:1] md:right-10',
          open || onDark
            ? 'border-mount/30 text-mount focus-visible:outline-eosin-light'
            : 'border-ink/25 bg-mount/20 text-ink',
        )}
      >
        <TextReveal
          text={open ? 'Close' : 'Menu'}
          className="font-body text-[0.975rem] font-medium"
        />

        {/* Two lines that part a little when pointed at, and cross to close. */}
        <span aria-hidden className="relative flex size-6 items-center justify-center">
          <span
            className={cn(
              'absolute h-[1.5px] w-[18px] rounded-full bg-current transition-transform duration-500 ease-brand forced-colors:bg-[CanvasText]',
              open ? 'rotate-45' : '-translate-y-[3.5px] group-hover:-translate-y-[5.5px]',
            )}
          />
          <span
            className={cn(
              'absolute h-[1.5px] w-[18px] rounded-full bg-current transition-transform duration-500 ease-brand forced-colors:bg-[CanvasText]',
              open ? '-rotate-45' : 'translate-y-[3.5px] group-hover:translate-y-[5.5px]',
            )}
          />
        </span>
      </button>

      <div
        ref={panelRef}
        id={panelId}
        inert={!open}
        // The page is held still while this is open, but on a phone turned on its
        // side the panel is taller than the screen and has to scroll itself.
        data-lenis-prevent
        className={cn(
          'absolute inset-y-0 right-0 w-full overflow-y-auto overscroll-contain bg-ink text-mount transition-[clip-path] ease-part [scrollbar-width:none] sm:w-[min(30rem,62vw)]',
          open
            ? 'pointer-events-auto duration-[800ms] [clip-path:ellipse(100%_125%_at_50%_2.5rem)]'
            : 'duration-[400ms] [clip-path:ellipse(100%_0%_at_50%_2.5rem)]',
        )}
      >
        <motion.div
          initial={false}
          animate={state}
          variants={LIST}
          className="flex min-h-full flex-col px-5 pt-4 pb-10 sm:px-10"
        >
          {/* Where the header's own is, which this covers on a phone. */}
          <div aria-hidden className="flex h-12 items-center sm:invisible">
            <BrandLockup className={LOCKUP} />
          </div>

          <nav aria-label="Site" className="my-auto py-8">
            <ul>
              {LINKS.map(({ label, href }) => {
                const current = isCurrent(pathname, href);

                return (
                  <motion.li key={href} variants={ITEM}>
                    <TransitionLink
                      href={href}
                      onBeforeNavigate={closeIfHere(href)}
                      aria-current={current ? 'page' : undefined}
                      className="group relative inline-block py-3 font-display text-[clamp(2.5rem,1.85rem+3vw,3.25rem)]/none tracking-[-0.022em]"
                    >
                      {label}
                      <NavLine
                        current={current}
                        className="inset-x-0 bottom-0.5 w-full text-eosin-light"
                      />
                    </TransitionLink>
                  </motion.li>
                );
              })}
            </ul>
          </nav>

          <motion.div variants={ITEM} className="border-t border-mount/15 pt-7">
            <CtaPill
              href={bookingLink.href}
              label={bookingLink.label}
              current={isCurrent(pathname, bookingLink.href)}
              onBeforeNavigate={closeIfHere(bookingLink.href)}
              onDark
            />
            <p className="mt-5 flex flex-wrap gap-x-6">
              <a href={CLINIC_TEL} className={CONTACT}>
                Call {schedule.phone}
              </a>
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                className={CONTACT}
              >
                WhatsApp
              </a>
            </p>
            <ClinicStatus className="mt-1 text-mount/65" />
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
