import type { StaticImageData } from 'next/image';

// Filenames are deliberately URL-safe. The image optimizer re-fetches the built
// asset by path, and an `&` in the filename truncates that request.
import acneImage from '@/assets/Clinical Expertise & Treatments/acne-and-acne-scarring.jpeg';
import aestheticImage from '@/assets/Clinical Expertise & Treatments/aesthetic-dermatology.jpeg';
import allergyImage from '@/assets/Clinical Expertise & Treatments/allergy-and-clinical-dermatology.jpeg';
import eczemaImage from '@/assets/Clinical Expertise & Treatments/eczema-psoriasis-skin-conditions.jpeg';
import hairImage from '@/assets/Clinical Expertise & Treatments/hair-and-scalp-health.jpeg';
import rejuvenationImage from '@/assets/Clinical Expertise & Treatments/skin-rejuvenation-collagen-stimulation.jpeg';
import regenerativeImage from '@/assets/blogs/ISDS/moderators.webp';

export type Treatment = {
  /** The anchor on /treatments and the value in /reach-me?treatment= */
  slug: string;
  name: string;
  /** What someone would say is wrong, in their words. One line. */
  concern: string;
  body: string;
  /** What the clinic offers under this heading. */
  offers: string[];
  image: StaticImageData;
  /** Journal posts a patient reading about this would learn something from, by slug. */
  reading?: string[];
};

/**
 * The one list of what she treats. The home page index, the treatments page,
 * the booking form and the structured data all read it.
 *
 * Merged from the two lists the old site kept (eight slider panels and six
 * booking options, which disagreed). Nothing here is new: every item under
 * `offers` was named in one of them or on the About page. Treatments are medical
 * claims, so add to this only what the clinic confirms.
 */
export const treatments: Treatment[] = [
  {
    slug: 'acne',
    name: 'Acne and acne scarring',
    concern: 'Active breakouts, or the marks they left',
    body: 'Treatment for every type and severity of acne, and for the scars that follow. Medical therapy settles the skin first; procedures then work on what is left behind.',
    offers: ['Topical treatment', 'Oral treatment', 'Acne scar procedures'],
    image: acneImage,
  },
  {
    slug: 'aesthetic',
    name: 'Aesthetic dermatology',
    concern: 'Lines, lost volume, uneven tone',
    body: 'Non-surgical treatment of the face, planned around the features you already have. The aim is that you look like yourself.',
    offers: [
      'Botox',
      'Fillers',
      'Chemical peels',
      'Laser procedures',
      'Skin resurfacing',
      'Thread lifting',
    ],
    image: aestheticImage,
    reading: ['botulinum-neurotoxin-consensus'],
  },
  {
    slug: 'eczema-psoriasis',
    name: 'Eczema and psoriasis',
    concern: 'Skin that itches, flakes or keeps flaring',
    body: 'Diagnosis and long-term management of chronic inflammatory skin conditions. Plans combine treatment with changes to daily routine, and are adjusted as the skin responds.',
    offers: ['Diagnosis', 'Personal treatment plan', 'Lifestyle adjustments'],
    image: eczemaImage,
  },
  {
    slug: 'hair-scalp',
    name: 'Hair and scalp',
    concern: 'Thinning, shedding or a sore scalp',
    body: 'Finding the cause of hair loss comes first, for men and women. Treatment then ranges from medication to PRP, which uses the patient’s own blood, to transplantation.',
    offers: ['Hair loss diagnosis', 'PRP', 'Medication', 'Hair transplantation'],
    image: hairImage,
  },
  {
    slug: 'rejuvenation',
    name: 'Skin rejuvenation',
    concern: 'Dull texture, fine lines, slackening',
    body: 'Treatments that prompt the skin to make its own collagen, to improve texture and tone and soften fine lines.',
    offers: ['Microneedling', 'Microdermabrasion', 'Laser treatment'],
    image: rejuvenationImage,
  },
  {
    slug: 'regenerative',
    name: 'Scars, wounds and tissue repair',
    concern: 'Burn scars, or wounds that will not close',
    body: 'This is the centre of her research. It covers burn scars, slow-healing wounds and diabetic foot ulcers, using regenerative methods such as cells taken from the patient’s own fat.',
    offers: [
      'Burn scar management',
      'Diabetic foot ulcers',
      'Stromal vascular fraction (SVF)',
      'Nanofat',
      'Stem-cell-based therapies',
    ],
    image: regenerativeImage,
    reading: ['svf-diabetic-foot-treatment', 'isds-regenerative-dermatology-leadership'],
  },
  {
    slug: 'allergy',
    name: 'Skin allergy',
    concern: 'Reactions you cannot trace to a cause',
    body: 'Testing to find what the skin is reacting to, then a plan to treat it and avoid it. Long-term immunotherapy is discussed where it may help.',
    offers: ['Allergy testing', 'Medication', 'Avoidance planning', 'Immunotherapy advice'],
    image: allergyImage,
  },
];

export const findTreatment = (slug: string | null | undefined) =>
  treatments.find((treatment) => treatment.slug === slug);

/** The booking page with this treatment already chosen. */
export const bookingHref = (slug?: string) =>
  slug ? `/reach-me?treatment=${slug}` : '/reach-me';
