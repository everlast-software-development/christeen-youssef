import { schedule } from '@/data/schedule';
import { socialLinks } from '@/data/socials';

/** The ways to reach the clinic, derived once from the data files. */
export const CLINIC_TEL = `tel:${schedule.phone.replace(/\s+/g, '')}`;

export const CLINIC_EMAIL = 'customer.service@everlastwellness.com';

export const CLINIC_DIRECTIONS = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  schedule.address,
)}`;

const WHATSAPP = socialLinks.find((link) => link.platform === 'WhatsApp')?.url ?? '';

/** A WhatsApp chat with the clinic, optionally with the first message written. */
export function whatsappLink(message?: string) {
  return message ? `${WHATSAPP}?text=${encodeURIComponent(message)}` : WHATSAPP;
}

/** "Sunday to Friday, 11am to 6pm" */
export const CLINIC_HOURS = `${schedule.workingDays[0]} to ${
  schedule.workingDays[schedule.workingDays.length - 1]
}, ${schedule.hours.replace(/\s*-\s*/, ' to ')}`;

const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

/** Which weekday a date falls on in Abu Dhabi, and the hour there now. */
function inAbuDhabi(at: Date) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: schedule.timeZone,
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(at);
  const read = (type: string) => parts.find((part) => part.type === type)?.value ?? '';

  return {
    weekday: read('weekday'),
    hour: Number(read('hour')) + Number(read('minute')) / 60,
  };
}

const clock = (hour: number) => `${hour % 12 || 12}${hour < 12 ? 'am' : 'pm'}`;

/**
 * Whether someone will pick up the phone right now, and if not, when.
 *
 * Reckoned in Abu Dhabi's time wherever the reader is, because it is the clinic
 * that is open or shut, not them.
 */
export function clinicStatus(at: Date): { open: boolean; text: string } {
  const { weekday, hour } = inAbuDhabi(at);
  const { workingDays, opensAt, closesAt } = schedule;
  const worksToday = workingDays.includes(weekday);

  if (worksToday && hour >= opensAt && hour < closesAt) {
    return { open: true, text: `Open now, until ${clock(closesAt)}` };
  }

  if (worksToday && hour < opensAt) {
    return { open: false, text: `Closed now, opens today at ${clock(opensAt)}` };
  }

  const today = WEEKDAYS.indexOf(weekday);
  for (let ahead = 1; ahead <= 7; ahead += 1) {
    const day = WEEKDAYS[(today + ahead) % 7];
    if (workingDays.includes(day)) {
      return {
        open: false,
        text: `Closed now, opens ${ahead === 1 ? 'tomorrow' : day} at ${clock(opensAt)}`,
      };
    }
  }

  return { open: false, text: 'Closed now' };
}
