import type { Metadata } from 'next';
import { TensionField } from '@/components/brand/tension-field';
import { Reveals } from '@/components/motion/reveals';
import { CtaPill } from '@/components/ui/cta-pill';
import { TransitionLink } from '@/components/ui/transition-link';
import { bookingLink, navigationItems } from '@/data/navigation';

export const metadata: Metadata = {
  title: 'Page not found',
};

const WAYS_ON = [
  { label: 'Home', href: '/' },
  ...navigationItems.filter(({ href }) => ['/treatments', '/blog'].includes(href)),
];

/**
 * The one place on the site where the gap stays open: the lines run true on
 * either side of something that is missing.
 */
const GAP = {
  current: { part: 0, open: 1, glow: 0, fibre: 0, align: 1, alpha: 0.6 },
};

export default function NotFound() {
  return (
    <main
      id="main"
      className="relative isolate overflow-hidden bg-rose-soft text-ink"
    >
      <Reveals className="shell flex min-h-svh flex-col pb-10 sm:pb-16 [@media(min-width:64rem)_and_(min-height:48rem)]:pb-24">
        {/* Takes the height the words leave over, so on a short screen it is the
            lines that give way. */}
        <div
          data-reveal="part"
          data-intro
          className="relative -z-10 ml-[calc(50%_-_50vw)] min-h-68 w-screen flex-1 motion-safe:opacity-0"
        >
          <TensionField
            state={GAP}
            // The ground's own colour, so the gap is empty rather than raw.
            accent="#f9e4e8"
            density={26}
            wound={{ x: 0.6, y: 0.58, rx: 0.3, ry: 0.075 }}
            className="[mask-image:linear-gradient(to_bottom,transparent_8%,#000_34%,#000_66%,transparent)]"
          />
        </div>

        <div className="grid gap-x-8 gap-y-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h1
              data-reveal="lines"
              data-intro
              className="max-w-[10ch] text-display-lg motion-safe:opacity-0"
            >
              This page is not here
            </h1>
            <p
              data-reveal="rise"
              data-intro
              className="prose-brand mt-6 max-w-[42ch] motion-safe:opacity-0"
            >
              The address may have a typing mistake in it, or the page may have
              moved.
            </p>
          </div>

          <div
            data-reveal="rise"
            data-intro
            className="motion-safe:opacity-0 lg:col-span-4 lg:col-start-9"
          >
            <nav aria-label="Where to go from here">
              <ul className="border-b border-ink/15">
                {WAYS_ON.map(({ label, href }) => (
                  <li key={href} className="border-t border-ink/15">
                    <TransitionLink
                      href={href}
                      className="block py-3.5 font-display text-display-xs transition-colors duration-300 hover:text-eosin-deep"
                    >
                      {label}
                    </TransitionLink>
                  </li>
                ))}
              </ul>
            </nav>
            <CtaPill {...bookingLink} className="mt-7 lg:mt-9" />
          </div>
        </div>
      </Reveals>
    </main>
  );
}
