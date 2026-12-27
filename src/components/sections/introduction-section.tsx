'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { useReveals } from '@/components/motion/use-reveals';
import { CtaPill } from '@/components/ui/cta-pill';
import { PRACTISING_SINCE } from '@/data/profile';
import { gsap, SplitText, useGSAP, prefersReducedMotion } from '@/lib/gsap';
import lecturing from '@/assets/blogs/ISDS/lecture-portrait.webp';

// One string, so it reaches the page as one text node and "2006." splits as a
// single word.
const STATEMENT = `Dr. Christeen Youssef has treated patients in the UAE since ${PRACTISING_SINCE}. Alongside the clinic she researches how skin heals, and brings what she learns back to the person in front of her.`;

const PRACTICE = [
  {
    name: 'Planned around you',
    body: 'Your plan takes in your anatomy, the condition of your skin, how you live and what you want from treatment.',
  },
  {
    name: 'Your own features first',
    body: 'Aesthetic treatment starts from the face you already have. The aim is that you look like yourself.',
  },
  {
    name: 'Guided by evidence',
    body: 'She recommends what research and clinical experience support, and weighs your safety in every decision.',
  },
  {
    name: 'Helping skin repair itself',
    body: 'Methods from regenerative medicine and tissue engineering are part of her practice as well as her research.',
  },
];

/**
 * Who she is and how she works. On a wide screen it slides up over the held
 * hero, so it needs its own ground and has to stack above it.
 */
export function IntroductionSection() {
  const rootRef = useRef<HTMLElement>(null);
  const statementRef = useRef<HTMLParagraphElement>(null);
  useReveals(rootRef);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      // Words are left readable to assistive technology. SplitText's own answer
      // is an aria-label, which a paragraph is not allowed to carry.
      const split = SplitText.create(statementRef.current, {
        type: 'words',
        tag: 'span',
        aria: 'none',
      });

      gsap.fromTo(
        split.words,
        { opacity: 0.2 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.35,
          scrollTrigger: {
            trigger: statementRef.current,
            start: 'top 78%',
            // Finished before the last line is where most people read.
            end: 'bottom 60%',
            scrub: 0.5,
          },
        },
      );
    },
    { scope: rootRef },
  );

  return (
    <section
      ref={rootRef}
      id="introduction"
      aria-labelledby="introduction-title"
      // Said out loud because the rose hero is still pinned underneath, and the
      // header would otherwise take its colour from that.
      data-header-surface="light"
      className="relative z-10 bg-mount text-ink"
    >
      <div className="shell pt-24 pb-24 lg:pt-44 lg:pb-36">
        <p
          ref={statementRef}
          className="font-display text-display-md tracking-[-0.022em] text-balance lg:max-w-[38ch] print:*:opacity-100!"
        >
          {STATEMENT}
        </p>

        <div className="mt-20 grid gap-y-16 lg:mt-36 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-x-20 xl:gap-x-28">
          {/* Runs out to the edge of the screen: both edges on a phone, the left
              one beside the list. */}
          <div className="-mx-5 md:-mx-10 lg:mr-0 xl:ml-[calc(-4rem-max(0px,(100vw-90rem)/2))]">
            <div
              data-reveal="part"
              className="relative aspect-[4/5] overflow-hidden bg-mount-deep md:max-lg:aspect-square lg:max-h-[56rem]"
            >
              <Image
                src={lecturing}
                alt="Dr. Christeen Youssef lecturing at the 44th ISDS Annual Meeting, a microphone in her hand"
                fill
                placeholder="blur"
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover object-top"
              />
            </div>
          </div>

          <div>
            <h2
              id="introduction-title"
              data-reveal="lines"
              className="text-display-sm"
            >
              How she works
            </h2>

            <ul className="mt-9 lg:mt-12">
              {PRACTICE.map((item) => (
                <li
                  key={item.name}
                  data-reveal="rise"
                  className="border-t border-ink/15 py-7 lg:py-8"
                >
                  <h3 className="text-display-xs">{item.name}</h3>
                  <p className="prose-brand mt-2 max-w-[48ch]">{item.body}</p>
                </li>
              ))}
            </ul>

            <div data-reveal="rise" className="mt-4">
              <CtaPill
                href="/about-me"
                label="More about Dr. Christeen"
                variant="quiet"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
