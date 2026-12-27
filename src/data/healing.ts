import type { StaticImageData } from 'next/image';
import stageOne from '@/assets/healing/stage-1.webp';
import stageTwo from '@/assets/healing/stage-2.webp';
import stageThree from '@/assets/healing/stage-3.webp';
import stageFour from '@/assets/healing/stage-4.webp';

/**
 * The four stages of wound healing, as every textbook tells them. The last three
 * are tied to something Dr. Christeen has worked on. Plain words: this is read by
 * patients.
 *
 * Wording, times and labels are a dermatologist's to approve. If one changes,
 * check it against what `components/healing/skin-shader.ts` draws.
 */

/**
 * A name pointing at one thing in the drawing. `x` and `y` are in tissue units:
 * 0, 0 is where the cut meets the surface, y runs down, and the cut is 0.66 deep.
 */
export type HealingLabel = {
  text: string;
  x: number;
  y: number;
  /** Which way the line runs from the point, and how far, in tissue units. */
  side: 'left' | 'right';
  reach: number;
  /** Points at something a phone has no room to show. */
  wide?: boolean;
  /** Where to point on a phone instead, when the name would run off the edge. */
  phoneX?: number;
};

export type HealingStage = {
  name: string;
  time: string;
  body: string;
  work: string;
  link?: { label: string; href: string };
  labels: HealingLabel[];
  /** The drawing held at this stage, for reduced motion and old browsers. */
  still: StaticImageData;
  alt: string;
};

export const healingStages: HealingStage[] = [
  {
    name: 'Clotting',
    time: 'The first minutes',
    body: 'Blood vessels tighten, and a clot held by a fine mesh of fibrin seals the gap.',
    work: 'How wide a cut gapes depends on its direction. Incisions placed along the skin’s natural lines of tension tend to leave finer scars.',
    labels: [
      { text: 'Clot', x: 0.12, y: 0.24, side: 'right', reach: 0.4 },
      { text: 'Fibrin mesh', x: -0.1, y: 0.42, side: 'left', reach: 0.36 },
      { text: 'Vessel, tightened', x: 0.8, y: 0.4, side: 'left', reach: 0.08, wide: true },
    ],
    still: stageOne,
    alt: 'Skin in cross section. A deep cut is filled by a dark red clot crossed with fine threads. The blood vessels beside it are narrow.',
  },
  {
    name: 'Inflammation',
    time: 'The first week',
    body: 'Vessels open wide and white cells move in to clear the site. The edges turn red, warm and swollen.',
    work: 'Diabetic foot ulcers can stall here for months. Her case on treating one with cells from the patient’s own fat won the 2025 EVSS Best Abstract Award.',
    link: { label: 'About the award', href: '/about-me#award' },
    labels: [
      { text: 'Scab', x: 0.24, y: -0.06, side: 'right', reach: 0.34 },
      { text: 'White cells', x: -0.36, y: 0.27, side: 'left', reach: 0.14, phoneX: -0.19 },
      { text: 'Vessel, opened wide', x: 0.76, y: 0.4, side: 'left', reach: 0.08, wide: true },
    ],
    still: stageTwo,
    alt: 'The same skin. A dark scab caps the clot, the vessels have swollen, and small dark white cells crowd the edges of the wound.',
  },
  {
    name: 'Rebuilding',
    time: 'Up to three weeks',
    body: 'New skin crosses the gap under the scab. Beneath it, collagen goes down fast and in no particular direction.',
    work: 'Her lecture at the 44th ISDS Annual Meeting covered intervening early, while a scar is still forming.',
    link: { label: 'Read about the meeting', href: '/blog/isds-regenerative-dermatology-leadership' },
    labels: [
      { text: 'New skin', x: 0.08, y: 0.08, side: 'right', reach: 0.42 },
      { text: 'New collagen', x: -0.06, y: 0.36, side: 'left', reach: 0.34 },
      { text: 'New vessels', x: 0.06, y: 0.33, side: 'right', reach: 0.44, wide: true },
    ],
    still: stageThree,
    alt: 'The same skin. The scab has gone and new skin covers the gap. Below it the wound is filled with swirling new collagen and thin upright vessels.',
  },
  {
    name: 'Remodelling',
    time: 'A year or more',
    body: 'The collagen is slowly taken down and relaid level. The scar softens and fades, but never quite matches its neighbours.',
    work: 'At EWMA 2026 she presented research on early burn scar management with mesenchymal stem cells.',
    link: { label: 'See her talks', href: '/about-me#talks' },
    labels: [
      { text: 'Flat, without ridges', x: 0.04, y: 0.12, side: 'right', reach: 0.3, phoneX: -0.07 },
      { text: 'Collagen, relaid level', x: -0.02, y: 0.34, side: 'left', reach: 0.34, phoneX: 0.07 },
    ],
    still: stageFour,
    alt: 'The same skin a year on. The surface is level, with a narrow pale scar below it where the collagen lies flat.',
  },
];

/** Minutes since the cut at each point of the drawing, for the clock. */
const CLOCK: [stage: number, minutes: number][] = [
  [0.1, 0.05],
  [0.35, 0.5],
  [0.55, 1],
  [1, 8],
  [1.3, 12 * 60],
  [2, 5 * 1440],
  [2.6, 12 * 1440],
  [3, 21 * 1440],
  [3.3, 90 * 1440],
  [4, 365 * 1440],
];

const count = (value: number, unit: string) =>
  `${value} ${unit}${value === 1 ? '' : 's'}`;

/**
 * The time since the cut, as a person would say it. Healing slows as it goes,
 * so the clock runs on a logarithmic scale between the points above.
 */
export function healingClock(stage: number): string {
  if (stage <= CLOCK[0][0]) return '0 seconds';

  let minutes = CLOCK[CLOCK.length - 1][1];
  for (let i = 1; i < CLOCK.length; i++) {
    const [from, a] = CLOCK[i - 1];
    const [to, b] = CLOCK[i];
    if (stage <= to) {
      minutes = a * (b / a) ** ((stage - from) / (to - from));
      break;
    }
  }

  // A hair of tolerance, so arriving at 8 minutes does not read as 7.
  const whole = (value: number) => Math.max(1, Math.floor(value + 0.02));

  if (minutes < 0.99) return count(Math.max(5, Math.round(minutes * 12) * 5), 'second');
  if (minutes < 60) return count(whole(minutes), 'minute');
  if (minutes < 1440) return count(whole(minutes / 60), 'hour');
  if (minutes < 61 * 1440) return `Day ${whole(minutes / 1440)}`;
  if (minutes < 364 * 1440) return count(whole(minutes / 1440 / 30.4), 'month');
  return '1 year';
}
