import type { BlogPost } from '@/types';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** `MM/YYYY`: the month is on record and the day is not. */
const monthOnly = (value: string) => value.split('/').length === 2;

/**
 * Dates in data/blog.ts are `DD/MM/YYYY` strings, which no Date constructor
 * parses the same way twice — `new Date('22/10/2025')` is invalid, and the US
 * reading of `01/06/2025` is a different month from the one intended. So they
 * are taken apart by hand.
 *
 * A date with no day in it is sorted as the first of its month. It is never
 * shown as that: both of the functions that write a date leave the day out.
 */
export function parseBlogDate(value: string) {
  const [day, month, year] = (monthOnly(value) ? `1/${value}` : value)
    .split('/')
    .map(Number);
  return { day, month, year };
}

/**
 * Formatted from the parts rather than through Intl: these render on the server
 * and again on the client, and a locale difference between the two would be a
 * hydration mismatch.
 */
export function formatBlogDate(value: string) {
  const { day, month, year } = parseBlogDate(value);
  const named = `${MONTHS[month - 1]} ${year}`;
  return monthOnly(value) ? named : `${day} ${named}`;
}

const DAY_IN_TEXT = new RegExp(`(\\d{1,2}) (?=${MONTHS.join('|')})`, 'g');

/** Running text with "Dr. Christeen" and "9 February" kept on one line each. */
export function unbroken(text: string) {
  return text.replace(/\bDr\. /g, 'Dr.\u00a0').replace(DAY_IN_TEXT, '$1\u00a0');
}

/** `2025-10-16`, or `2025-10`, for `<time>` and structured data. */
export function isoBlogDate(value: string) {
  const { day, month, year } = parseBlogDate(value);
  const pad = (part: number) => String(part).padStart(2, '0');
  const named = `${year}-${pad(month)}`;
  return monthOnly(value) ? named : `${named}-${pad(day)}`;
}

/** Newest first. Compared as numbers, so no Date object is involved. */
export function byNewest(a: BlogPost, b: BlogPost) {
  const left = parseBlogDate(a.date);
  const right = parseBlogDate(b.date);

  return (
    right.year - left.year || right.month - left.month || right.day - left.day
  );
}
