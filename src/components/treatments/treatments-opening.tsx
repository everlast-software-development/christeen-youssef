import Image from 'next/image';
import { CLEAR_OF_HEADER } from '@/components/layout/clear-of-header';
import { Reveals } from '@/components/motion/reveals';
import { JumpLink } from '@/components/treatments/jump-link';
import { BLEED } from '@/components/treatments/treatment-parts';
import { treatments } from '@/data/treatments';
import { cn } from '@/lib/utils';
import portrait from '@/assets/Clinical Expertise & Treatments/dermatology-aesthetics-regenerative-medicine.jpeg';

/**
 * The way in is a list of complaints rather than of treatments, because a
 * reader knows what they have seen in the mirror before they know its name.
 */
export function TreatmentsOpening() {
  return (
    <section aria-labelledby="treatments-title" className="bg-mount text-ink">
      <Reveals className="shell grid gap-x-16 pt-36 pb-16 lg:grid-cols-[1.45fr_1fr] lg:pt-44 lg:pb-24">
        <div>
          <h1
            id="treatments-title"
            data-reveal="lines"
            data-intro
            className="text-display-lg motion-safe:opacity-0"
          >
            What she treats
          </h1>
          <p
            data-reveal="rise"
            data-intro
            className="mt-6 max-w-[48ch] text-[1.1875rem]/[1.6] text-dusk motion-safe:opacity-0 lg:mt-8"
          >
            Dr. Christeen Youssef is a dermatologist who has practised
            in the UAE since 2006. Start with what you have noticed, and go
            straight to what she can do about it.
          </p>
        </div>

        {/* Square to the right edge of the screen. */}
        <div
          data-reveal="part"
          data-intro
          className={cn(
            'relative mt-10 aspect-[16/10] overflow-hidden motion-safe:opacity-0 lg:row-span-2 lg:mt-0 lg:aspect-auto',
            BLEED,
          )}
        >
          <Image
            src={portrait}
            alt="A woman’s face in daylight, freckles and pores visible"
            fill
            preload
            sizes="(min-width: 1024px) 42vw, 100vw"
            className="object-cover object-[50%_26%] lg:object-[50%_40%]"
          />
        </div>

        <nav
          aria-label="Find what you have noticed"
          data-reveal="rise"
          data-intro
          className="mt-10 motion-safe:opacity-0 lg:mt-14 lg:self-end"
        >
          <ul className="border-b border-ink/15">
            {treatments.map(({ slug, name, concern }) => (
              <li key={slug} className="border-t border-ink/15">
                <JumpLink
                  to={slug}
                  className={cn(
                    CLEAR_OF_HEADER,
                    'group relative -mx-4 flex min-h-11 flex-col gap-x-8 gap-y-1 px-4 py-4 focus-visible:rounded-lg focus-visible:outline-offset-0 sm:flex-row sm:items-baseline sm:justify-between lg:py-3.5',
                  )}
                >
                  {/* The row opens from its middle, like everything else here. */}
                  <span
                    aria-hidden
                    className="absolute inset-0 scale-y-0 rounded-lg bg-rose-soft transition-transform duration-500 ease-part group-hover:scale-y-100 group-focus-visible:scale-y-100"
                  />
                  <span className="relative font-display text-[1.5rem]/[1.2] tracking-[-0.015em] text-balance xl:text-[1.625rem]/[1.2]">
                    {concern}
                  </span>
                  <span className="relative text-dusk sm:text-right xl:shrink-0">{name}</span>
                </JumpLink>
              </li>
            ))}
          </ul>
        </nav>
      </Reveals>
    </section>
  );
}
