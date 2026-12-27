import portrait from '@/assets/hero-portrait.webp';
import { researchAreas } from '@/data/about';
import { profile } from '@/data/profile';
import { schedule } from '@/data/schedule';
import { socialLinks } from '@/data/socials';
import { treatments } from '@/data/treatments';
import { CLINIC_DIRECTIONS, CLINIC_EMAIL } from '@/lib/clinic';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import type { SocialPlatform } from '@/components/icons/social-icon';

/**
 * The doctor and the clinic, described to search engines in schema.org terms.
 *
 * Facts come from the data files and are never typed here. There are no ratings
 * or reviews: a claim made only to a search engine is still a medical claim.
 */
export const DOCTOR_ID = `${SITE_URL}/#doctor`;
const CLINIC_ID = `${SITE_URL}/#clinic`;

/** The YouTube channel is the clinic's. The rest of the profiles are hers. */
const CLINIC_PROFILES: SocialPlatform[] = ['YouTube'];

/** Profile addresses without the tracking they were copied with. */
const profiles = (isClinic: boolean) =>
  socialLinks
    // WhatsApp is a way to reach the clinic, not a page about anyone.
    .filter(({ platform }) => platform !== 'WhatsApp')
    .filter(({ platform }) => CLINIC_PROFILES.includes(platform) === isClinic)
    .map(({ url }) => {
      const { origin, pathname } = new URL(url);
      return `${origin}${pathname}`;
    });

/** Read from the end, so a suite or floor can be added in front. */
const addressParts = schedule.address.split(', ');

const address = {
  '@type': 'PostalAddress',
  streetAddress: addressParts.slice(0, -2).join(', '),
  addressLocality: addressParts.at(-2),
  addressCountry: 'AE',
};

const clockTime = (hour: number) => `${String(hour).padStart(2, '0')}:00`;

const doctor = {
  '@type': ['Person', 'Physician'],
  '@id': DOCTOR_ID,
  name: profile.name.replace(/^Dr\. /, ''),
  alternateName: profile.name,
  honorificPrefix: 'Dr.',
  jobTitle: profile.role,
  description: profile.summary,
  url: `${SITE_URL}/about-me`,
  image: `${SITE_URL}${portrait.src}`,
  medicalSpecialty: 'https://schema.org/Dermatology',
  knowsAbout: researchAreas.map(({ name }) => name),
  award: profile.award,
  worksFor: { '@id': CLINIC_ID },
  affiliation: {
    '@type': 'CollegeOrUniversity',
    name: profile.university,
  },
  address,
  telephone: schedule.phone,
  sameAs: profiles(false),
};

const clinic = {
  '@type': 'MedicalClinic',
  '@id': CLINIC_ID,
  name: schedule.clinicName,
  url: `${SITE_URL}/reach-me`,
  founder: { '@id': DOCTOR_ID },
  medicalSpecialty: 'https://schema.org/Dermatology',
  address,
  hasMap: CLINIC_DIRECTIONS,
  telephone: schedule.phone,
  email: CLINIC_EMAIL,
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: schedule.workingDays.map((day) => `https://schema.org/${day}`),
    opens: clockTime(schedule.opensAt),
    closes: clockTime(schedule.closesAt),
  },
  availableService: treatments.map(({ slug, name, body }) => ({
    '@type': 'MedicalProcedure',
    '@id': `${SITE_URL}/treatments#${slug}`,
    name,
    description: body,
    url: `${SITE_URL}/treatments#${slug}`,
  })),
  sameAs: profiles(true),
};

const website = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: SITE_URL,
  inLanguage: 'en',
  publisher: { '@id': DOCTOR_ID },
};

export const siteStructuredData = {
  '@context': 'https://schema.org',
  '@graph': [website, doctor, clinic],
};
