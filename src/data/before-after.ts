import type { StaticImageData } from 'next/image';

import before01 from '@/assets/before-after/case-01-before.webp';
import after01 from '@/assets/before-after/case-01-after.webp';
import before02 from '@/assets/before-after/case-02-before.webp';
import after02 from '@/assets/before-after/case-02-after.webp';
import before03 from '@/assets/before-after/case-03-before.webp';
import after03 from '@/assets/before-after/case-03-after.webp';
import before04 from '@/assets/before-after/case-04-before.webp';
import after04 from '@/assets/before-after/case-04-after.webp';
import before05 from '@/assets/before-after/case-05-before.webp';
import after05 from '@/assets/before-after/case-05-after.webp';
import before06 from '@/assets/before-after/case-06-before.webp';
import after06 from '@/assets/before-after/case-06-after.webp';
import before07 from '@/assets/before-after/case-07-before.webp';
import after07 from '@/assets/before-after/case-07-after.webp';
import before08 from '@/assets/before-after/case-08-before.webp';
import after08 from '@/assets/before-after/case-08-after.webp';
import before09 from '@/assets/before-after/case-09-before.webp';
import after09 from '@/assets/before-after/case-09-after.webp';
import before10 from '@/assets/before-after/case-10-before.webp';
import after10 from '@/assets/before-after/case-10-after.webp';
import before11 from '@/assets/before-after/case-11-before.webp';
import after11 from '@/assets/before-after/case-11-after.webp';
import before12 from '@/assets/before-after/case-12-before.webp';
import after12 from '@/assets/before-after/case-12-after.webp';

export type BeforeAfterCase = {
  id: string;
  label: string;
  /** What part of the body the pictures show. Alt text only, never a caption. */
  view: string;
  /**
   * The two were taken from different angles, distances or in different light, so
   * they are shown whole and next to each other rather than under one slider.
   */
  apart?: boolean;
  before: StaticImageData;
  after: StaticImageData;
};

/**
 * Cut from composites that held the two states side by side, because a wipe
 * needs two independent layers. The wider half of each was cropped to match the
 * narrower, never squeezed, so nothing being compared is distorted.
 *
 * TODO(labels): `Case 01` to `Case 12` until the clinic says what each one
 * treated. A wrong treatment name on a patient's result is a clinical claim, so
 * nothing here should be guessed at. `view` says only what can be seen.
 */
export const beforeAfterCases: BeforeAfterCase[] = [
  {
    id: 'case-01',
    label: 'Case 01',
    view: 'smile, from the front',
    before: before01,
    after: after01,
  },
  {
    id: 'case-02',
    label: 'Case 02',
    view: 'lower face, in profile',
    before: before02,
    after: after02,
  },
  {
    id: 'case-03',
    label: 'Case 03',
    view: 'forehead above the eyebrow, close up',
    before: before03,
    after: after03,
  },
  {
    id: 'case-04',
    label: 'Case 04',
    view: 'nose, lips and chin, from an angle',
    before: before04,
    after: after04,
  },
  {
    id: 'case-05',
    label: 'Case 05',
    view: 'nose, in profile',
    before: before05,
    after: after05,
  },
  {
    id: 'case-06',
    label: 'Case 06',
    view: 'cheek and jaw, from the side',
    before: before06,
    after: after06,
  },
  {
    id: 'case-07',
    label: 'Case 07',
    view: 'scalp, from above',
    apart: true,
    before: before07,
    after: after07,
  },
  {
    id: 'case-08',
    label: 'Case 08',
    view: 'forearm',
    apart: true,
    before: before08,
    after: after08,
  },
  {
    id: 'case-09',
    label: 'Case 09',
    view: 'chest',
    apart: true,
    before: before09,
    after: after09,
  },
  {
    id: 'case-10',
    label: 'Case 10',
    view: 'lower face, from the front',
    before: before10,
    after: after10,
  },
  {
    id: 'case-11',
    label: 'Case 11',
    view: 'skin of a limb, close up',
    before: before11,
    after: after11,
  },
  {
    id: 'case-12',
    label: 'Case 12',
    view: 'chin, jaw and neck',
    apart: true,
    before: before12,
    after: after12,
  },
];
