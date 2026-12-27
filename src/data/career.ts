import type { CareerEntry } from '../types';
import { PRACTISING_SINCE } from './profile';

/**
 * Her career, one entry per stretch of it, oldest first.
 *
 * `from` and `until` are what the fingerprint on the home page is drawn from:
 * each year belongs to exactly one entry, so the ranges butt up against each
 * other and never overlap. Several posts are still running (she founded Everlast
 * in 2015 and still directs it); `until` marks where the next chapter opens,
 * not where the job ended. The last chapter has no next one, so its years run on
 * to the present. `period` carries the real dates.
 */
export const career: CareerEntry[] = [
  {
    id: 'cosmesurge',
    from: 2006,
    until: 2009,
    period: '2006 to 2009',
    title: 'Specialist dermatologist',
    place: 'Cosmesurge Emirates Hospital, UAE',
    description:
      'Clinical and cosmetic dermatology, with most of the work in skin rejuvenation and laser treatment.',
  },
  {
    id: 'gulf-diagnostic',
    from: 2009,
    until: 2011,
    period: '2009 to 2011',
    title: 'Consultant dermatologist',
    place: 'Gulf Diagnostic Center Hospital, UAE',
    description:
      'Consultations across medical dermatology, cosmetic procedures and laser, for patients from many countries.',
  },
  {
    id: 'first-medical',
    from: 2011,
    until: 2015,
    period: '2011 to 2015',
    title: 'Head of dermatology',
    place: 'First Medical Center, UAE',
    description:
      'Ran the department: its clinical work, its care protocols and the training of its staff.',
  },
  {
    id: 'everlast',
    from: 2015,
    until: 2018,
    period: '2015 to today',
    title: 'Founder, director and associate professor',
    place: 'Everlast Wellness Medical Center and Zagazig University',
    description:
      'Opened her own centre in Abu Dhabi, and in the same year took an academic post in Egypt as Associate Professor of Dermatology, teaching residents and medical students.',
  },
  {
    id: 'academy',
    from: 2018,
    until: 2025,
    period: '2018 to today',
    title: 'Teaching other doctors',
    place: 'Everlast Academy, Abu Dhabi',
    description:
      'Leads the academy’s training for aesthetic medicine practitioners, writes its curriculum and mentors new specialists.',
  },
  {
    id: 'recognition',
    from: 2025,
    until: 2026,
    period: '2025',
    title: 'Best Abstract Award',
    place: 'Emirates Vascular Surgery Society',
    description:
      'For a case treating a diabetic foot ulcer with stromal vascular fraction. The same year she lectured at the 44th ISDS Annual Meeting in Abu Dhabi.',
  },
  {
    id: 'agreements',
    from: 2026,
    until: Infinity,
    period: '2026',
    title: 'Two research agreements',
    place: 'German University and American Board of Education',
    description:
      'Signed on behalf of Everlast in February, covering stem cell research, joint training and shared publication. She also presented at EWMA and took part in TERMIS-EU.',
  },
];

/** Every year in practice, up to and including `through`. One ridge each. */
export const careerYears = (through: number) =>
  Array.from(
    { length: through - PRACTISING_SINCE + 1 },
    (_, index) => PRACTISING_SINCE + index,
  );
