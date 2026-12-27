import { career } from './career';
import { profile } from './profile';

/**
 * The record behind the About page. Dates and descriptions of past posts come
 * from career.ts, so the two can never give different years.
 */

const chapter = (id: string) => {
  const entry = career.find((item) => item.id === id);
  if (!entry) throw new Error(`No career entry "${id}"`);
  return entry;
};

export type Appointment = {
  years: string;
  post: string;
  place: string;
  detail: string;
};

const [founder, professor] = profile.posts;
const everlast = chapter('everlast');
const academy = chapter('academy');

const past = (id: string): Appointment => {
  const { period, title, place, description } = chapter(id);
  return { years: period, post: title, place, detail: description };
};

/**
 * Posts only, newest first. career.ts tells 2015 as one chapter because she
 * founded the centre and joined the university in the same year; a record of
 * appointments has to list them as the two posts they are.
 */
export const appointments: Appointment[] = [
  {
    years: academy.period,
    post: 'Medical Director',
    place: academy.place,
    detail: academy.description,
  },
  {
    years: everlast.period,
    post: founder.title,
    place: founder.place,
    detail:
      'Leads the centre she opened, which covers dermatology, aesthetic and regenerative medicine, longevity and wellness.',
  },
  {
    years: everlast.period,
    post: professor.title,
    place: professor.place,
    detail: 'Teaches residents and medical students.',
  },
  past('first-medical'),
  past('gulf-diagnostic'),
  past('cosmesurge'),
];

export type RecordLink = { label: string; href: string };

export type Discipline = {
  title: string;
  body: string;
  link: RecordLink;
};

export const disciplines: Discipline[] = [
  {
    title: 'Clinical dermatology',
    body: 'Diagnosing skin conditions and managing them over time.',
    link: { label: 'What she treats', href: '/treatments' },
  },
  {
    title: 'Aesthetic medicine',
    body: 'Injectables, energy-based devices and minimally invasive procedures for the face, guided by evidence.',
    link: { label: 'Aesthetic treatments', href: '/treatments#aesthetic' },
  },
  {
    title: 'Regenerative medicine',
    body: 'Tissue repair and wound healing, with nanofat, stromal vascular fraction and other cell-based therapies.',
    link: { label: 'Scars, wounds and tissue repair', href: '/treatments#regenerative' },
  },
  {
    title: 'Tissue bioengineering',
    body: 'Biomaterials and engineered tissue, studied for their use in healing and reconstruction.',
    link: { label: 'Her research', href: '#research' },
  },
  {
    title: 'Medical education',
    body: 'Workshops, lectures and practical training for physicians and other healthcare professionals.',
    link: { label: 'Her teaching', href: '#teaching' },
  },
];

export type ResearchArea = {
  /** Set in running text, so lower case unless it opens the run. */
  name: string;
  /** The journal article on it, and what a reader will find there. */
  article?: { slug: string; about: string };
};

const SVF_TALK = {
  slug: 'svf-diabetic-foot-treatment',
  about: 'Her talk on stromal vascular fraction and the diabetic foot',
};

const BURNS_INTERVIEW = {
  slug: 'sabah-al-emarat-revolutionary-scarfree',
  about: 'Tissue bioengineering for burn scars, explained on Sabah Al Emarat',
};

export const researchAreas: ResearchArea[] = [
  {
    name: 'Mesenchymal stem cell therapies',
    article: {
      slug: 'german-university-scientific-collaboration-agreement',
      about: 'The stem cell research agreement with the German University',
    },
  },
  { name: 'stromal vascular fraction', article: SVF_TALK },
  { name: 'nanofat and regenerative therapies' },
  { name: 'burn scar management', article: BURNS_INTERVIEW },
  { name: 'wound healing' },
  { name: 'diabetic foot ulcers', article: SVF_TALK },
  { name: 'tissue bioengineering', article: BURNS_INTERVIEW },
  {
    name: 'regenerative dermatology',
    article: {
      slug: 'isds-regenerative-dermatology-leadership',
      about: 'Her lecture at the 44th ISDS Annual Meeting',
    },
  },
  {
    name: 'advanced aesthetic medicine',
    article: {
      slug: 'botulinum-neurotoxin-consensus',
      about: 'The consensus statement on botulinum neurotoxin in the Middle East',
    },
  },
];

export type ResearchOutput = {
  title: string;
  when: string;
  body: string;
  link: RecordLink;
};

export const researchOutputs: ResearchOutput[] = [
  {
    title: 'American Board of Education',
    when: 'Signed 9 February 2026',
    body: 'A joint research and training agreement. It covers workshops, seminars and specialised training programmes, alongside shared research.',
    link: {
      label: 'Read about this agreement',
      href: '/blog/american-board-cooperation-agreement',
    },
  },
  {
    title: 'German University',
    when: 'Signed 3 February 2026',
    body: 'A scientific collaboration on stem cell research and its use in regenerative medicine, with joint training, staff and student exchanges and shared publications.',
    link: {
      label: 'Read about this collaboration',
      href: '/blog/german-university-scientific-collaboration-agreement',
    },
  },
  {
    title: 'Botulinum neurotoxin in the Middle East',
    when: 'Published October 2023, listed on PubMed',
    body: 'A consensus statement on its aesthetic use, from a group of specialists in facial plastic surgery and dermatology. She is one of its authors.',
    link: {
      label: 'Read the abstract',
      href: '/blog/botulinum-neurotoxin-consensus',
    },
  },
];

export type Talk = {
  id: string;
  title: string;
  where?: string;
  body: string;
  link?: RecordLink;
};

/** Newest year first. Add a year here and it takes its place on the page. */
export const talks: { year: number; events: Talk[] }[] = [
  {
    year: 2026,
    events: [
      {
        id: 'ewma',
        title: 'EWMA',
        body: 'Presented her research on treating burn scars early with mesenchymal stem cell therapy.',
      },
      {
        id: 'termis',
        title: 'TERMIS-EU',
        body: 'Took part in the scientific programme on tissue bioengineering and wound healing.',
      },
    ],
  },
  {
    year: 2025,
    events: [
      {
        id: 'isds',
        title: '44th ISDS Annual Meeting',
        where: 'International Society for Dermatologic and Aesthetic Surgery',
        body: 'Lectured in Abu Dhabi in October on early intervention and regenerative medicine in scar management and wound healing, and took part in the session on cell therapy.',
        link: {
          label: 'Read about the meeting',
          href: '/blog/isds-regenerative-dermatology-leadership',
        },
      },
      {
        id: 'evss',
        title: 'EVSS',
        where: 'Emirates Vascular Surgery Society',
        body: 'Presented a case using stromal vascular fraction in a diabetic foot ulcer. It won the Best Abstract Award.',
        link: { label: 'About the award', href: '#award' },
      },
      {
        id: 'adwcc',
        title: '16th Abu Dhabi Wound Care Conference',
        body: 'Spoke on the role of stromal vascular fraction in treating the diabetic foot.',
        link: {
          label: 'Read about the talk',
          href: '/blog/svf-diabetic-foot-treatment',
        },
      },
    ],
  },
];

export type Course = {
  title: string;
  when?: string;
  body: string;
  link?: RecordLink;
};

export const teaching: Course[] = [
  {
    title: 'Everlast Academy',
    when: 'Abu Dhabi, since 2018',
    body: 'Training for physicians in aesthetic, dermatological and regenerative medicine.',
  },
  {
    title: 'Zagazig University',
    when: 'Egypt, since 2015',
    body: 'Dermatology for residents and medical students.',
  },
  {
    title: 'Hands-on laser and energy-based devices',
    body: 'Practical teaching on laser technology, how it acts on tissue, and when to use it.',
    link: {
      label: 'What the course covers',
      href: '/blog/hands-on-laser-ebd-teaching-courses',
    },
  },
  {
    title: 'Women’s health and skin care workshop',
    when: '2026',
    body: 'Early detection, lifestyle, Botox, fillers, PRP, non-surgical facial lifting, treatment safety and long-term skin health.',
  },
];

/** Where the page leads next, in the order a patient would want it. */
export const onward: { label: string; body: string; href: string }[] = [
  {
    label: 'Treatments',
    body: 'What she treats, and what the clinic offers',
    href: '/treatments',
  },
  {
    label: 'Results',
    body: 'Before and after photographs from the clinic',
    href: '/before-and-after',
  },
  {
    label: 'Journal',
    body: 'Her conferences, research and courses',
    href: '/blog',
  },
];
