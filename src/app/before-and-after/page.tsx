import type { Metadata } from 'next';
import { Reveals } from '@/components/motion/reveals';
import { PhotoPair } from '@/components/results/photo-pair';
import { BookingBand } from '@/components/sections/booking-band';
import { CompareSlider } from '@/components/ui/compare-slider';
import { CtaPill } from '@/components/ui/cta-pill';
import { beforeAfterCases } from '@/data/before-after';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Before and after results',
  description: `${beforeAfterCases.length} cases photographed before and after treatment with Dr. Christeen Youssef, dermatologist in Abu Dhabi. Real patients, shown with their consent.`,
  alternates: { canonical: '/before-and-after' },
};

/** Opens the page: a pair that lines up, and one of the sharper files. */
const FIRST = 'case-10';
const opening = beforeAfterCases.find(({ id }) => id === FIRST)!;
const cases = beforeAfterCases.filter(({ id }) => id !== FIRST);

/*
 * How much room a picture gets is decided by how well it holds up. The files are
 * about 940px wide and most are enlargements of something smaller, so the soft
 * ones stay at the small size, and only the sharp ones go to half the page.
 *
 * TODO(photographs): ask the clinic for the originals. With those, the changes in
 * the surface of the skin deserve the most room.
 */
const SMALL = {
  className: 'max-w-[28rem] md:col-span-8 lg:col-span-5',
  sizes: '(min-width: 500px) 448px, 90vw',
};
const HALF = {
  className: 'md:col-span-12 lg:col-span-6',
  sizes: '(min-width: 1440px) 640px, (min-width: 1024px) 46vw, 100vw',
};
/** Two photographs, so each is about as big as a small one. */
const PAIR = {
  className: 'md:col-span-12 lg:col-span-8',
  sizes: '(min-width: 1440px) 430px, (min-width: 1024px) 30vw, (min-width: 640px) 47vw, 90vw',
};

/** On a phone the large ones run to both edges of the screen. */
const BLEED =
  'max-md:[&>[data-frame]]:-mx-5 max-md:[&>[data-frame]]:rounded-none';
const SMALL_RIGHT =
  'md:col-start-5 md:w-full md:justify-self-end lg:col-start-8';

const LAYOUT: Record<string, { className: string; sizes: string }> = {
  'case-01': SMALL,
  'case-02': { ...SMALL, className: cn(SMALL.className, SMALL_RIGHT) },

  'case-03': { ...HALF, className: cn(HALF.className, BLEED) },
  'case-04': { ...HALF, className: cn(HALF.className, BLEED) },

  'case-05': SMALL,
  'case-06': { ...SMALL, className: cn(SMALL.className, SMALL_RIGHT) },

  'case-07': PAIR,
  'case-08': { ...PAIR, className: cn(PAIR.className, 'lg:col-start-5') },
  'case-09': PAIR,

  'case-11': SMALL,
  'case-12': { ...PAIR, className: 'md:col-span-12 lg:col-span-7 lg:col-start-6' },
};

export default function Page() {
  return (
    <main id="main" className="bg-mount text-ink">
      <Reveals className="shell pt-36 pb-28 lg:pt-44 lg:pb-40">
        {/* ---------------- The first case, and how to read it ---------------- */}
        {/* Stacked, the note about the patients goes under the first picture, so
            that the picture is whole on the first screen. */}
        <div className="grid gap-x-8 gap-y-8 lg:grid-cols-12">
          <div className="contents lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:gap-8 lg:pb-10">
            <h1
              data-reveal="lines"
              data-intro
              className="text-display-lg motion-safe:opacity-0"
            >
              Results
            </h1>

            <div className="contents lg:block lg:max-w-[26rem]">
              <p
                data-reveal="rise"
                data-intro
                className="max-w-[34rem] text-[1.1875rem]/[1.6] text-ink-soft motion-safe:opacity-0"
              >
                Each case is two photographs, taken before treatment and after
                it. Where they line up, drag across the picture to compare them
                {/* A mouse is the best sign there is of a keyboard. */}
                <span className="hidden pointer-fine:inline">
                  , or select it and use the arrow keys
                </span>
                .
              </p>
              <p
                data-reveal="rise"
                data-intro
                className="max-w-[34rem] border-t border-ink/15 pt-6 text-[1.0625rem]/[1.6] font-medium motion-safe:opacity-0 max-lg:order-1 lg:mt-6"
              >
                These are real patients, shown with their consent. Results vary
                from one person to the next, and nothing here is a guarantee of
                outcome.
              </p>
            </div>
          </div>

          <CompareSlider
            {...opening}
            priority
            sizes={HALF.sizes}
            // No taller than the screen: a comparison that has to be scrolled
            // cannot be compared.
            className={cn(
              'lg:col-span-7 lg:w-full lg:max-w-[clamp(28rem,100svh_-_14rem,40rem)] lg:justify-self-end',
              BLEED,
            )}
          />
        </div>

        {/* ---------------- The rest ---------------- */}
        <div className="mt-20 grid items-end gap-x-8 gap-y-16 md:grid-cols-12 md:gap-y-24 lg:mt-36 lg:gap-y-36">
          {cases.map(({ id, apart, ...item }, position) =>
            apart ? (
              <PhotoPair key={id} {...item} {...LAYOUT[id]} />
            ) : (
              <CompareSlider key={id} {...item} index={position} {...LAYOUT[id]} />
            ),
          )}

          <div className="max-w-[30rem] md:col-span-12 lg:col-span-6">
            <h2 data-reveal="lines" className="text-display-sm">
              Looking for a treatment by name?
            </h2>
            <p data-reveal="rise" className="prose-brand mt-5">
              The cases are shown by number only. The treatments page sets out
              what Dr. Christeen treats.
            </p>
            <div data-reveal="rise" className="mt-8">
              <CtaPill href="/treatments" label="See all treatments" variant="quiet" />
            </div>
          </div>
        </div>
      </Reveals>

      <BookingBand
        title="Ask about your own skin"
        body="A photograph of somebody else can only tell you so much. In a consultation the plan is made around your skin, your history and what you want from treatment."
      />
    </main>
  );
}
