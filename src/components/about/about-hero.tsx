import Image from 'next/image';
import { Reveals } from '@/components/motion/reveals';
import { TransitionLink } from '@/components/ui/transition-link';
import { PRACTISING_SINCE, profile } from '@/data/profile';
import podium from '@/assets/blogs/ISDS/podium-wide.webp';

const SECTIONS = [
  { label: 'Appointments', href: '#appointments' },
  { label: 'Research', href: '#research' },
  { label: 'Talks', href: '#talks' },
  { label: 'Award', href: '#award' },
  { label: 'Teaching', href: '#teaching' },
];

/**
 * One statement and one photograph of her at work. The links under it are for
 * the reader who came for a single part of the record, a referring doctor or
 * someone putting a programme together.
 */
export function AboutHero() {
  return (
    <section aria-labelledby="about-title" className="relative bg-mount text-ink">
      <Reveals className="shell flex flex-col pt-36 lg:min-h-[min(100svh,80rem)] lg:justify-between lg:pt-44 lg:pb-14">
        <div className="lg:w-[calc(50vw-4rem)] lg:max-w-[43rem] xl:w-[calc(100vw-47rem)]">
          <h1
            id="about-title"
            data-reveal="lines"
            data-intro
            className="text-display-md motion-safe:opacity-0"
          >
            {profile.name} is a {profile.role.toLowerCase()} who researches how
            skin heals
          </h1>
          <p
            data-reveal="rise"
            data-intro
            className="prose-brand mt-7 max-w-[48ch] motion-safe:opacity-0 lg:mt-9"
          >
            She has practised in the UAE since {PRACTISING_SINCE}. She founded
            and directs {profile.clinic} in {profile.city}, and teaches at
            Zagazig University in Egypt as Associate Professor of Dermatology.
          </p>
        </div>

        {/* From xl the menu is a row of links, and the photo is wide enough to
            sit behind all of them. Any narrower and its edge cuts through one. */}
        <div
          data-reveal="part"
          data-intro
          className="relative -mx-5 mt-12 aspect-[4/5] overflow-hidden motion-safe:opacity-0 md:-mx-10 lg:absolute lg:inset-y-0 lg:right-0 lg:mx-0 lg:mt-0 lg:aspect-auto lg:w-[44vw] xl:w-[max(41.5rem,calc(50vw-3.5rem))]"
        >
          {/* Taller than its frame and hung from the floor: the top of the photo
              is a slide full of type, which would run behind the menu. */}
          <div className="absolute inset-x-0 bottom-0 h-full lg:h-[118%]">
            <Image
              src={podium}
              alt="Dr. Christeen speaking into a microphone beside a lectern that carries her name and the ISDS emblem"
              fill
              preload
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover object-bottom lg:object-[60%_100%] xl:object-[38%_100%]"
            />
          </div>
        </div>

        <nav aria-label="On this page" className="pt-10 lg:pt-12">
          <ul
            data-reveal="rise"
            data-intro
            className="flex max-w-[18rem] flex-wrap gap-x-7 gap-y-1 motion-safe:opacity-0 sm:max-w-none"
          >
            {SECTIONS.map((section) => (
              <li key={section.href}>
                <TransitionLink
                  href={section.href}
                  className="inline-flex min-h-11 items-center font-medium underline decoration-ink/25 underline-offset-[0.35em] transition-colors duration-300 hover:decoration-eosin-deep"
                >
                  {section.label}
                </TransitionLink>
              </li>
            ))}
          </ul>
        </nav>
      </Reveals>
    </section>
  );
}
