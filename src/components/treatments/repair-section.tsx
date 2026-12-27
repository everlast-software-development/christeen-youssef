import Image from 'next/image';
import { Reveals } from '@/components/motion/reveals';
import {
  BLEED,
  Book,
  FRAME,
  Offers,
  Reading,
} from '@/components/treatments/treatment-parts';
import type { Treatment } from '@/data/treatments';
import { cn } from '@/lib/utils';

/** From about.ts and career.ts: what she presented, and where. */
const PRESENTED = [
  {
    year: '2025',
    title: 'Best Abstract Award, Emirates Vascular Surgery Society',
    body: 'A case treating a diabetic foot ulcer with stromal vascular fraction.',
  },
  {
    year: '2025',
    title: '44th ISDS Annual Meeting, Abu Dhabi',
    body: 'A lecture on early intervention and regenerative medicine in scar management and wound healing.',
  },
  {
    year: '2026',
    title: 'EWMA',
    body: 'Research on early burn scar management with mesenchymal stem cells.',
  },
];

/**
 * The one treatment that is also her research, so it takes the whole width of
 * the screen and shows its evidence. The photograph is of her at a meeting on
 * this work, where the other sections show the skin.
 */
export function RepairSection({ treatment }: { treatment: Treatment }) {
  const { slug, name, concern, body, image } = treatment;

  return (
    <section
      id={slug}
      aria-labelledby={`${slug}-title`}
      data-header-surface="dark"
      className="relative my-16 scroll-mt-14 overflow-hidden bg-ink text-mount lg:my-24 lg:scroll-mt-0"
    >
      <Reveals>
        <div className={FRAME}>
          <div className="pt-28 pb-20 lg:pt-36 lg:pb-32 xl:col-start-2">
            <div className="grid gap-x-8 gap-y-10 md:grid-cols-12 md:grid-rows-[auto_1fr]">
              <div className="md:col-span-7">
                <h2
                  id={`${slug}-title`}
                  tabIndex={-1}
                  data-reveal="lines"
                  className="max-w-[11ch] text-display-lg"
                >
                  {name}
                </h2>
                <p
                  data-reveal="rise"
                  className="mt-5 max-w-[22ch] font-display text-display-xs text-eosin-light"
                >
                  {concern}
                </p>
              </div>

              <figure className="md:col-span-5 md:col-start-8 md:row-span-2 md:row-start-1">
                <div
                  data-reveal="part"
                  className={cn(
                    'relative aspect-[3/2] overflow-hidden md:aspect-[4/5]',
                    BLEED,
                  )}
                >
                  <Image
                    src={image}
                    alt="Dr. Christeen writing notes beside a fellow moderator"
                    fill
                    sizes="(min-width: 1280px) 64vw, (min-width: 768px) 80vw, 100vw"
                    className="object-cover object-[36%_50%]"
                  />
                </div>
                <figcaption className="mt-4 text-[0.95rem]/[1.5] text-mount/65">
                  Between sessions at the 44th ISDS Annual Meeting, Abu&nbsp;Dhabi
                </figcaption>
              </figure>

              <p
                data-reveal="rise"
                className="max-w-[44ch] text-[1.1875rem]/[1.6] text-mount/85 md:col-span-7 md:self-end"
              >
                {body}
              </p>
            </div>

            <div className="mt-16 grid gap-x-8 gap-y-14 lg:mt-24 lg:grid-cols-2 xl:gap-x-16">
              <div className="grid content-start gap-y-12">
                <Offers treatment={treatment} onDark />
                <Book treatment={treatment} onDark />
              </div>

              <div className="grid content-start gap-y-14">
                <div data-reveal="rise">
                  <h3 className="font-body text-[1.0625rem] font-medium tracking-normal">
                    Where she has presented this work
                  </h3>
                  <ul className="mt-4">
                    {PRESENTED.map((item) => (
                      <li
                        key={item.title}
                        className="grid grid-cols-[4rem_1fr] border-t border-mount/15 py-3 text-[1.0625rem]"
                      >
                        <span className="text-eosin-light tabular-nums">
                          {item.year}
                        </span>
                        <div>
                          <p>{item.title}</p>
                          <p className="mt-1 text-base/[1.55] text-mount/70">
                            {item.body}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <Reading treatment={treatment} onDark />
              </div>
            </div>
          </div>
        </div>
      </Reveals>
    </section>
  );
}
