'use client';

import { useCallback, useState } from 'react';
import { usePathname } from 'next/navigation';
import { motion, MotionConfig } from 'motion/react';
import { TransitionLink } from '@/components/ui/transition-link';
import { LiquidMenu } from '@/components/layout/liquid-menu';
import { isCurrent, LOCKUP, NavLine } from '@/components/layout/nav-line';
import { CtaPill } from '@/components/ui/cta-pill';
import { BlogSearchField } from '@/components/layout/blog-search-field';
import { ScrollProgress } from '@/components/layout/scroll-progress';
import { BrandLockup } from '@/components/brand/brand-mark';
import { cn } from '@/lib/utils';
import { usePageTransition } from '@/components/providers/page-transition';
import { useHeaderSurface } from '@/components/layout/use-header-surface';
import { useScrolled } from '@/components/layout/use-scrolled';
import { useMediaQuery } from '@/hooks/use-media-query';
import { bookingLink, navigationItems } from '@/data/navigation';

const EASE = [0.16, 1, 0.3, 1] as const;

const FIELD = {
  light: 'bg-mount/88',
  // Whole, because the booking page puts a sheet of another colour beside it. Seen
  // through the header, that would split the bar in two.
  rose: 'bg-rose',
  dark: 'bg-ink/85',
} as const;

export function SiteHeader() {
  const pathname = usePathname();

  // The page the menu was opened on, not just whether it is open. Going anywhere
  // else shuts it, the Back button included, and so does turning a tablet to a
  // width where the links are in the bar.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const wide = useMediaQuery('(min-width: 80rem)');
  // Forgotten as soon as the page changes, or coming back would open it again.
  if (openOn !== null && openOn !== pathname) setOpenOn(null);
  const menuOpen = openOn === pathname && !wide;
  const setMenuOpen = useCallback(
    (open: boolean) => setOpenOn(open ? pathname : null),
    [pathname],
  );

  // The transition phase is passed in so the surface is re-read at each stage of
  // a route change. Without it the reading only refreshes on scroll, and
  // arriving on a dark page from a link leaves ink type sitting on ink.
  const { phase } = usePageTransition();
  const surface = useHeaderSurface(menuOpen, phase);
  const onDark = surface === 'dark';

  // Past the first screen the header gets a field of its own to sit on, tinted
  // to whatever it is over. At the very top it stays bare: every page opens on a
  // composition the header is part of.
  const scrolled = useScrolled(80);

  return (
    // Movement stops for a reader who asks for less of it. Fades still run.
    <MotionConfig reducedMotion="user">
      <ScrollProgress />

      <motion.header
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}
        className={cn(
          // On paper a fixed header is printed again over the top of every page.
          'fixed inset-x-0 top-0 z-50 transition-colors duration-500 print:absolute',
          onDark
            ? 'text-mount [&_a:focus-visible]:outline-eosin-light'
            : 'text-ink',
        )}
      >
        <div
          aria-hidden
          className={cn(
            'pointer-events-none absolute inset-0 backdrop-blur-lg transition-[opacity,background-color] duration-500',
            FIELD[surface],
            scrolled ? 'opacity-100' : 'opacity-0',
          )}
        />

        <div className="shell relative flex h-20 items-center justify-between gap-6">
          <TransitionLink
            href="/"
            aria-label="Dr. Christeen Youssef, home"
            className="flex h-12 shrink-0 items-center transition-opacity duration-300 hover:opacity-70"
          >
            <BrandLockup
              nameHidden={pathname === '/' && !scrolled}
              className={LOCKUP}
            />
          </TransitionLink>

          <div className="flex items-center gap-3 xl:gap-5">
            <nav aria-label="Main" className="hidden xl:block">
              <ul className="flex items-center">
                {navigationItems.map((item) => {
                  const current = isCurrent(pathname, item.href);

                  return (
                    <li key={item.href}>
                      <TransitionLink
                        href={item.href}
                        aria-current={current ? 'page' : undefined}
                        className="group relative block px-4 py-3 font-body text-[0.975rem] font-medium"
                      >
                        {item.label}
                        <NavLine
                          current={current}
                          className="inset-x-4 bottom-1.5 w-[calc(100%-2rem)]"
                        />
                      </TransitionLink>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Only on /blog, where it searches the articles. Below lg it gets
                the row underneath instead. */}
            <BlogSearchField
              onDark={onDark}
              hidden={menuOpen}
              className="hidden lg:flex lg:w-64"
            />

            <div
              className={cn(
                'hidden transition-opacity duration-300 sm:block',
                menuOpen && 'pointer-events-none opacity-0',
              )}
            >
              <CtaPill
                href={bookingLink.href}
                label={bookingLink.label}
                current={isCurrent(pathname, bookingLink.href)}
                tabIndex={menuOpen ? -1 : 0}
                onDark={onDark}
                className="h-12 px-6"
              />
            </div>

            {/* Holds the menu button's place. It belongs to the menu, so that it can
                stay above the field it opens. */}
            <div aria-hidden className="h-12 w-28 xl:hidden" />
          </div>
        </div>

        {pathname === '/blog' && (
          <div className="shell relative pb-3 lg:hidden">
            <BlogSearchField
              onDark={onDark}
              hidden={menuOpen}
              className="w-full"
            />
          </div>
        )}
      </motion.header>

      <LiquidMenu open={menuOpen} onOpenChange={setMenuOpen} onDark={onDark} />
    </MotionConfig>
  );
}
