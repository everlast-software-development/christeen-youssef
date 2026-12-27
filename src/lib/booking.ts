import { z } from 'zod';
import { countries } from '@/data/countries';
import { schedule } from '@/data/schedule';
import { findTreatment, treatments } from '@/data/treatments';

/**
 * Everything the booking form and the route that receives it have to agree on:
 * what may be asked for, which days and hours exist, and how a request is
 * written out for a person to read.
 */

export const NOT_SURE = 'not-sure';

/** How far ahead a day can be asked for. */
const DAYS_AHEAD = 60;
const DAY_MS = 86_400_000;

/** Kept short enough that the same words still fit in a WhatsApp link. */
const MESSAGE_MAX = 1000;

// Spelled out rather than left to Intl, whose punctuation differs between Node
// and browsers.
const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];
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

const clinicDate = new Intl.DateTimeFormat('en-GB', {
  timeZone: schedule.timeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/* ---------------- Days ---------------- */

export type BookableDay = {
  /** 2026-12-24 */
  value: string;
  weekday: string;
  date: number;
  month: string;
  /** Thursday 24 December */
  label: string;
};

/**
 * The date in Abu Dhabi, as UTC midnight. From here on days are counted in UTC,
 * where every one of them is 24 hours long.
 */
export function clinicToday(now = new Date()): number {
  const parts = clinicDate.formatToParts(now);
  const read = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value);

  return Date.UTC(read('year'), read('month') - 1, read('day'));
}

function describeDay(time: number): BookableDay {
  const at = new Date(time);
  const weekday = WEEKDAYS[at.getUTCDay()];
  const date = at.getUTCDate();
  const month = MONTHS[at.getUTCMonth()];

  return {
    value: at.toISOString().slice(0, 10),
    weekday,
    date,
    month,
    label: `${weekday} ${date} ${month}`,
  };
}

/** Every day the clinic works, from tomorrow. */
export function bookableDays(today = clinicToday()): BookableDay[] {
  return Array.from({ length: DAYS_AHEAD }, (_, index) =>
    describeDay(today + (index + 1) * DAY_MS),
  ).filter((day) => schedule.workingDays.includes(day.weekday));
}

const isBookableDay = (value: string) =>
  bookableDays().some((day) => day.value === value);

export const dayLabel = (value: string) =>
  value ? describeDay(Date.parse(`${value}T00:00:00Z`)).label : 'Any day';

/* ---------------- Times ---------------- */

/** One choice for each hour the clinic is open. */
export const bookableTimes = Array.from(
  { length: schedule.closesAt - schedule.opensAt },
  (_, index) => {
    const hour = schedule.opensAt + index;

    return {
      value: `${hour}:00`,
      label: `${hour % 12 || 12}${hour < 12 ? 'am' : 'pm'}`,
    };
  },
);

export const timeLabel = (value: string) =>
  bookableTimes.find((time) => time.value === value)?.label ?? 'Any time';

/* ---------------- Phone ---------------- */

/** An Arabic keyboard types ٠٥٠. A dialler needs 050. */
const latinDigits = (value: string) =>
  value
    .replace(/[\u0660-\u0669]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[\u06f0-\u06f9]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0));

const digitsOf = (value: string) => value.replace(/\D/g, '');

/** Italy, San Marino and the Vatican, then the Ivory Coast, Burkina Faso, Benin and Congo. */
const ZERO_STAYS = ['+39', '+378', '+379', '+225', '+226', '+229', '+242'];

/**
 * The number without what is dialled in front of it at home, which does not exist
 * from abroad. That is a 0 nearly everywhere, and in some countries the 0 is part
 * of the number itself.
 */
function withoutHomePrefix(dialCode: string, typed: string) {
  if (ZERO_STAYS.includes(dialCode)) return typed;
  // Hungary dials 06. Russia and Kazakhstan dial 8, which can also open an area
  // code, so it only goes when a whole number is left behind it.
  if (dialCode === '+36') return typed.replace(/^06\s*/, '');
  if (dialCode === '+7') return typed.replace(/^8\s*(?=(\D*\d){10}$)/, '');

  // "(0)50" as it is printed on a card, or "(050)", which keeps its bracket.
  return typed.replace(/^\(0\)\s*|^(\(?)0/, '$1');
}

/** The country picked and the number typed, as one number that dials. */
export function fullPhone(country: string, phone: string) {
  const typed = phone.trim().replace(/^00/, '+');
  const digits = digitsOf(typed);
  const opensWith = (dialCode: string) => digits.startsWith(dialCode.slice(1));

  const picked = countries.find(({ code }) => code === country)?.dialCode ?? '';
  // A number that brings its own code is believed over the one beside it. Without
  // the + it takes 11 digits to be sure: 9198765432 is a mobile in India, not
  // India's 91 and a short number.
  const written = typed.startsWith('+')
    ? countries.find(({ dialCode }) => opensWith(dialCode))?.dialCode
    : digits.length >= 11 && opensWith(picked) && picked;
  if (!written) {
    return typed.startsWith('+')
      ? typed
      : `${picked} ${withoutHomePrefix(picked, typed)}`;
  }

  // The code can be spaced or bracketed: "+971", "(971)", "9 71".
  const code = new RegExp(`^\\D*${[...written.slice(1)].join('\\D*')}\\)?[\\s.-]*`);
  return `${written} ${withoutHomePrefix(written, typed.replace(code, ''))}`;
}

/** Eight digits after the code for a landline. Nine for a mobile or a company line. */
const UAE_NUMBER = /^971(\d{8}|[568]\d{8})$/;

/** Whether a phone could ring that number. */
function dials(country: string, phone: string) {
  const digits = digitsOf(fullPhone(country, phone));

  if (digits.startsWith('971')) return UAE_NUMBER.test(digits);
  // North America is always ten after the 1. Elsewhere it varies: the smallest
  // islands have eight with the code, and E.164 stops at fifteen.
  if (digits.startsWith('1')) return digits.length === 11;
  return digits.length >= 8 && digits.length <= 15;
}

/* ---------------- The request ---------------- */

export const bookingSchema = z
  .object({
    treatment: z.enum([...treatments.map(({ slug }) => slug), NOT_SURE], {
      error: 'Choose what you would like help with, or “Not sure yet”.',
    }),
    message: z
      .string()
      .trim()
      .max(MESSAGE_MAX, `This is over ${MESSAGE_MAX} characters. Shorten it a little.`),
    day: z
      .string()
      .refine((value) => value === '' || isBookableDay(value), {
        error: 'That day cannot be booked. Choose another, or “Any day”.',
      }),
    time: z.enum(['', ...bookableTimes.map(({ value }) => value)], {
      error: 'That time cannot be booked. Choose another, or “Any time”.',
    }),
    name: z
      .string()
      .trim()
      .min(2, 'Enter your name.')
      .max(100, 'Keep your name under 100 characters.'),
    country: z.enum(countries.map(({ code }) => code), {
      error: 'Choose a country code.',
    }),
    phone: z
      .string()
      .trim()
      .overwrite(latinDigits)
      .min(1, 'Enter a phone number the clinic can reach you on.')
      .regex(/^\+?[\d\s().-]*$/, 'Use only digits in the phone number.'),
    email: z
      .string()
      .trim()
      .min(1, 'Enter your email address.')
      .max(254, 'Check the email address. It is too long.')
      .pipe(z.email('Check the email address. It should look like name@example.com.')),
    /**
     * A trap for bots, hidden from people. Named after nothing that a browser or a
     * password manager knows how to fill in.
     */
    leaveEmpty: z.string().optional(),
  })
  // Both of these look at two fields. Zod holds object-level checks back until
  // every field is valid, which would show the reader one error at a time, so
  // each says for itself when it can run.
  .refine(({ treatment, message }) => treatment !== NOT_SURE || message.trim(), {
    path: ['message'],
    error: 'Tell the clinic what you have noticed. A sentence is enough.',
    when: ({ value }) => hasText(value, 'treatment', 'message'),
  })
  .refine(
    ({ country, phone }) => !phone.trim() || dials(country, phone),
    {
      path: ['phone'],
      error: 'Check the phone number. It has too few or too many digits.',
      when: ({ value }) => hasText(value, 'country', 'phone'),
    },
  );

const hasText = (value: unknown, ...keys: string[]) =>
  keys.every(
    (key) => typeof (value as Record<string, unknown> | null)?.[key] === 'string',
  );

/** What the form holds while it is being filled in. */
export type BookingValues = z.input<typeof bookingSchema>;
/** What is left once it has been checked. */
export type BookingRequest = z.output<typeof bookingSchema>;

/** What the route answers. The form chooses its words by `code`. */
export type BookingResponse =
  | { success: true }
  | {
      success: false;
      code:
        | 'invalid'
        | 'too_large'
        | 'rate_limited'
        | 'not_configured'
        | 'send_failed';
      /** With `invalid`: what is wrong, by field name. */
      fields?: Record<string, string>;
    };

export const treatmentName = (slug: string) =>
  findTreatment(slug)?.name ?? 'Not sure yet';

/**
 * A request in the order the clinic needs it. The confirmation, the email and
 * the WhatsApp message are all written from this.
 */
export function describeBooking(request: BookingRequest) {
  return {
    booking: [
      { label: 'About', value: treatmentName(request.treatment) },
      { label: 'Preferred day', value: dayLabel(request.day) },
      { label: 'Preferred time', value: timeLabel(request.time) },
    ],
    person: [
      { label: 'Name', value: request.name },
      { label: 'Phone', value: fullPhone(request.country, request.phone) },
      { label: 'Email', value: request.email },
    ],
    message: request.message,
  };
}

/** The same request as the first message of a WhatsApp chat. */
export function bookingMessage(request: BookingRequest) {
  const { booking, person, message } = describeBooking(request);

  return [
    'Hello, I would like to book a consultation with Dr. Christeen.',
    '',
    ...[...booking, ...person].map(({ label, value }) => `${label}: ${value}`),
    ...(message ? ['', message] : []),
  ].join('\n');
}
