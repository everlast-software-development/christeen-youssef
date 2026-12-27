/**
 * The facts the whole site leans on, in one place.
 *
 * Every figure here is derived from `career.ts` and `about.ts` rather than
 * restated, because the old site disagreed with itself: the copy said "over 12
 * years" on one page and "over a decade" on another, above a career that starts
 * in 2006.
 */
export const PRACTISING_SINCE = 2006;

export const profile = {
  name: 'Dr. Christeen Youssef',
  // "Consultant" is a grade on a UAE licence, and the only record of it is the post
  // she held from 2009 to 2011. TODO(clinic): confirm it before it goes back here.
  role: 'Dermatologist',
  city: 'Abu Dhabi',
  clinic: 'Everlast Wellness Medical Center',
  /** What she does now, in the order a patient would want to know it. */
  posts: [
    {
      title: 'Founder and Medical Director',
      place: 'Everlast Wellness Medical Center, Abu Dhabi',
    },
    {
      title: 'Associate Professor of Dermatology',
      place: 'Zagazig University, Egypt',
    },
    {
      title: 'Best Abstract Award, 2025',
      place: 'Emirates Vascular Surgery Society',
    },
  ],
  /** Under her name in search results and on shared links. Under 160 characters. */
  summary: `Dermatologist at Everlast Wellness Medical Center in Abu Dhabi. Practising in the UAE since ${PRACTISING_SINCE}. Her research is about how wounds and scars heal.`,
  /** The university and the award on their own, for the structured data. */
  university: 'Zagazig University',
  award: 'Best Abstract Award, Emirates Vascular Surgery Society, 2025',
} as const;
