import { bookingLink } from '@/data/navigation';
import type { BookingValues } from '@/lib/booking';

/** The form with nothing in it. */
export const EMPTY: BookingValues = {
  // Nothing chosen yet. The schema turns this away, which is the point.
  treatment: '',
  message: '',
  day: '',
  time: '',
  name: '',
  // Most requests are local. /api/country corrects it for the rest.
  country: 'AE',
  phone: '',
  email: '',
  leaveEmpty: '',
};

type Draft = {
  values: BookingValues;
  /** They chose the country code themselves, so it is not to be corrected. */
  pickedCountry: boolean;
};

/**
 * What was typed, for someone who leaves the form to read about a treatment and
 * comes back.
 *
 * Held in this module and nowhere else, so it is gone when the tab closes. It can
 * say what is wrong with someone's skin, which must not be left in the browser's
 * storage for the next person to use the computer.
 */
let draft: Draft = { values: EMPTY, pickedCountry: false };
let cameBack = false;

export const readDraft = () => draft;

export function keepDraft(next: Draft) {
  draft = next;
  cameBack = false;
}

/**
 * Whether the form was reached with Back or Forward. The address then still names
 * the treatment it was first opened with, and what they have chosen since wins.
 */
export const reachedByHistory = () => cameBack;

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    cameBack = window.location.pathname === bookingLink.href;
  });
}
