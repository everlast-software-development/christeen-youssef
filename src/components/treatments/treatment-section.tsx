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

type Plate = {
  alt: string;
  /** Where the three parts sit on the twelve columns, from lg up. */
  heading: string;
  picture: string;
  detail: string;
  /** Text and lists side by side rather than stacked. */
  split?: boolean;
  /** Which part of the photograph survives the crop. */
  focus?: string;
  /**
   * The width the photograph is drawn at, which is more than the width of its
   * frame wherever the frame is the taller shape and crops the sides away.
   */
  sizes: string;
};

/**
 * Each photograph gets the room it deserves: a face can carry the width of the
 * page, a rash should not. The name stays first and flush left in every one, so
 * the page can still be read by running down its headings.
 */
const PLATES: Record<string, Plate> = {
  acne: {
    alt: 'Red, inflamed acne across a cheek',
    heading: 'lg:col-span-12',
    picture: 'aspect-[4/3] rounded-2xl lg:col-span-7',
    detail: 'lg:col-span-5 lg:self-end',
    sizes: '(min-width: 1440px) 584px, (min-width: 1024px) 50vw, 100vw',
  },
  aesthetic: {
    alt: 'A woman with her eyes closed, resting one hand against her cheek',
    heading: 'lg:col-span-12',
    picture: cn('aspect-[3/2] sm:aspect-[2/1] lg:order-1 lg:col-span-12', BLEED),
    detail: 'lg:col-span-12',
    split: true,
    focus: 'object-[60%_35%]',
    sizes: '(min-width: 1280px) 78vw, 100vw',
  },
  'eczema-psoriasis': {
    alt: 'Cream being smoothed over cracked, inflamed skin on the back of a hand',
    heading: 'lg:col-span-8 lg:row-start-1',
    picture:
      'aspect-[4/3] w-2/3 rounded-2xl sm:w-1/2 lg:col-span-4 lg:col-start-9 lg:row-span-2 lg:row-start-1 lg:mt-3 lg:aspect-[3/4] lg:w-auto lg:self-start',
    detail: 'lg:col-span-7',
    focus: 'object-[50%_50%] lg:object-[56%_50%]',
    sizes:
      '(min-width: 1440px) 655px, (min-width: 1280px) 46vw, (min-width: 1024px) 60vw, (min-width: 640px) 56vw, 68vw',
  },
  'hair-scalp': {
    alt: 'The crown of a head from above, dark hair falling either side of the parting',
    heading: 'lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:self-end',
    picture:
      'aspect-[5/6] rounded-2xl sm:aspect-[4/3] lg:col-span-6 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:aspect-[4/5]',
    detail: 'lg:col-span-6 lg:col-start-7',
    focus: 'object-[35%_50%]',
    sizes:
      '(min-width: 1440px) 780px, (min-width: 1280px) 54vw, (min-width: 1024px) 71vw, (min-width: 640px) 100vw, 133vw',
  },
  rejuvenation: {
    alt: 'A clinician in gloves holding a dropper above a patient lying down for a facial treatment',
    heading: 'lg:col-span-12',
    picture: cn(
      'aspect-[3/2] lg:order-1 lg:col-span-7 lg:aspect-auto lg:min-h-[34rem]',
      BLEED,
    ),
    detail: 'lg:col-span-5',
    focus: 'object-[62%_50%]',
    // From lg its height does not change, so nor does this, until the bleed
    // makes it the wider shape.
    sizes: '(min-width: 1760px) 48vw, (min-width: 1024px) 820px, 100vw',
  },
  allergy: {
    alt: 'Fingers scratching a red patch of skin on the back of a neck',
    heading: 'lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:self-end',
    picture:
      'aspect-square w-4/5 rounded-2xl sm:w-1/2 lg:col-span-4 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:aspect-[3/4] lg:w-auto lg:self-start',
    detail: 'lg:col-span-7 lg:col-start-6',
    focus: 'object-[50%_30%]',
    sizes: '(min-width: 1440px) 320px, (min-width: 1024px) 30vw, 80vw',
  },
};

export function TreatmentSection({ treatment }: { treatment: Treatment }) {
  const { slug, name, concern, body, image } = treatment;
  const plate = PLATES[slug];

  return (
    <section
      id={slug}
      aria-labelledby={`${slug}-title`}
      className="scroll-mt-26 py-16 lg:scroll-mt-18 lg:py-24 xl:scroll-mt-12"
    >
      <div className={FRAME}>
        <Reveals className="grid gap-x-8 gap-y-8 lg:grid-cols-12 lg:gap-y-12 xl:col-start-2">
          <div className={plate.heading}>
            <h2
              id={`${slug}-title`}
              tabIndex={-1}
              data-reveal="lines"
              className="text-display-md"
            >
              {name}
            </h2>
            <p
              data-reveal="rise"
              className="mt-3 font-display text-display-xs text-eosin-deep"
            >
              {concern}
            </p>
          </div>

          <div
            data-reveal="part"
            className={cn('relative overflow-hidden', plate.picture)}
          >
            <Image
              src={image}
              alt={plate.alt}
              fill
              sizes={plate.sizes}
              className={cn('object-cover', plate.focus)}
            />
          </div>

          <div
            className={cn(
              'grid content-start gap-y-10',
              plate.detail,
              plate.split && 'lg:grid-cols-2 lg:grid-rows-[auto_1fr_auto] lg:gap-x-8',
            )}
          >
            <p data-reveal="rise" className="prose-brand max-w-[50ch]">
              {body}
            </p>
            <Offers
              treatment={treatment}
              columns={plate.split}
              className={cn(plate.split && 'lg:col-start-2 lg:row-span-2 lg:row-start-1')}
            />
            <Reading
              treatment={treatment}
              className={cn(plate.split && 'lg:col-start-2 lg:row-start-3')}
            />
            <Book
              treatment={treatment}
              className={cn(plate.split && 'lg:col-start-1 lg:row-start-2')}
            />
          </div>
        </Reveals>
      </div>
    </section>
  );
}
