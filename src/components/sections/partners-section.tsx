import type { CSSProperties } from 'react';
import Image, { type StaticImageData } from 'next/image';
import { Reveals } from '@/components/motion/reveals';
import aad from '@/assets/partners/aad.webp';
import aida from '@/assets/partners/aida.webp';
import aptos from '@/assets/partners/aptos.webp';
import arabicMark from '@/assets/partners/arabic-wordmark.webp';
import bride from '@/assets/partners/bride-abu-dhabi.webp';
import eadv from '@/assets/partners/eadv.webp';
import face from '@/assets/partners/face-conference.webp';
import falcon from '@/assets/partners/falcon-emblem.webp';
import imcas from '@/assets/partners/imcas.webp';

type Partner = {
  /** The alt text, and the only name a screen reader gets. */
  name: string;
  logo: StaticImageData;
  /**
   * Width of the file relative to the widest one. Every file is a 250px square
   * with the mark filling a different share of it, so equal boxes would set the
   * solid emblems three times as heavy as the fine lettering.
   */
  size: number;
  /** How far the mark sits in from the left of its file, as a percentage. */
  inset?: number;
};

// TODO(names): the Arabic mark and the falcon are described because nobody has
// said whose they are. A wrong name here would be worse than none.
const PARTNERS: Partner[] = [
  {
    name: 'European Academy of Dermatology and Venereology',
    logo: eadv,
    size: 1,
  },
  {
    name: 'American Academy of Dermatology Association',
    logo: aad,
    size: 1,
  },
  { name: 'AIDA', logo: aida, size: 0.8, inset: 3 },
  {
    name: 'FACE, Facial Aesthetic Conference and Exhibition',
    logo: face,
    size: 0.74,
    inset: 4,
  },
  { name: 'IMCAS', logo: imcas, size: 0.98, inset: 6 },
  { name: 'Aptos Thread Lifting Methods', logo: aptos, size: 0.94, inset: 1 },
  {
    name: 'Partner, shown by an Arabic calligraphic mark',
    logo: arabicMark,
    size: 0.54,
    inset: 2,
  },
  { name: 'Bride Abu Dhabi', logo: bride, size: 0.8 },
  {
    name: 'Partner, shown by a falcon emblem',
    logo: falcon,
    size: 0.48,
    inset: 1,
  },
];

/**
 * Nine marks on a ruled sheet. What each organisation is to her is not on
 * record, so the heading says no more than that they are partners and
 * affiliations.
 */
export function PartnersSection() {
  return (
    <section
      id="partners"
      aria-labelledby="partners-title"
      className="isolate bg-mount text-ink"
    >
      <Reveals className="shell pb-20 lg:pb-28">
        <div className="grid gap-x-16 gap-y-6 border-t border-ink/15 lg:grid-cols-[1fr_2fr]">
          <h2
            id="partners-title"
            data-reveal="lines"
            className="max-w-[10ch] pt-10 text-display-sm lg:pt-14"
          >
            Partners and affiliations
          </h2>

          {/* The files are nine different greys. They are taken to black, then
              a sheet of dusk in `lighten` turns the black to dusk and leaves
              the paler page and rules as they are. The sheet is on a wrapper
              because it needs the section behind it, and an element that is
              moving would cut it off from that. */}
          <div className="relative after:pointer-events-none after:absolute after:inset-y-0 after:-inset-x-2 after:bg-dusk after:mix-blend-lighten">
            <ul
              data-reveal="rise"
              className="grid grid-cols-3 [--mark:min(6.4rem,25vw)] sm:[--mark:10rem] lg:[--mark:11rem] xl:[--mark:12rem]"
            >
              {PARTNERS.map(({ name, logo, size, inset = 0 }) => (
                <li
                  key={name}
                  className="flex h-28 items-center border-b border-ink/15 nth-last-[-n+3]:border-b-0 sm:h-40 lg:h-44"
                >
                  <Image
                    src={logo}
                    alt={name}
                    sizes="(min-width: 40rem) 12rem, 6.4rem"
                    style={
                      {
                        '--size': size,
                        translate: `${-inset}% 0`,
                      } as CSSProperties
                    }
                    className="h-auto w-[calc(var(--mark)*var(--size))] shrink-0 brightness-0"
                  />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveals>
    </section>
  );
}
