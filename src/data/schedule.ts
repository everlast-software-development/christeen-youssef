import type { ScheduleInfo } from '../types';

export const schedule: ScheduleInfo = {
  clinicName: 'Everlast Wellness Medical Center',
  role: 'Founder & Medical Director',
  address: '446 Al Khaleej Al Arabi St, Al Bateen, Abu Dhabi, UAE',
  workingDays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  hours: '11am - 6pm',
  // The same hours as numbers, for anything that has to reason about them.
  opensAt: 11,
  closesAt: 18,
  timeZone: 'Asia/Dubai',
  phone: '+971 600 551615'
};
