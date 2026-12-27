import type { BlogPost, ImageFocus } from '@/types';

/**
 * Where a photograph is anchored when the post says nothing. Faces sit above
 * centre in most of these, and a wide crop of a portrait centred on 50% lands
 * on the chin.
 */
const DEFAULT_FOCUS = {
  hero: '50% 32%',
  carousel: '50% 50%',
} as const;

function resolve(focus: ImageFocus | undefined, surface: 'hero' | 'carousel') {
  if (!focus) return DEFAULT_FOCUS[surface];
  if (typeof focus === 'string') return focus;

  return focus[surface] ?? DEFAULT_FOCUS[surface];
}

/**
 * The `object-position` for a post's photograph. Every frame in the Journal
 * reads it, so the crop someone clicks in the list is the crop they land on.
 */
export function heroFocus(post: BlogPost) {
  return resolve(post.imageFocus, 'hero');
}

/**
 * The small square beside a title on a phone loses a third of the width, which
 * is where the subject is in these.
 */
const SQUARE: Record<string, string> = {
  // She stands at the right-hand edge of a slide that fills the rest of it.
  'svf-diabetic-foot-treatment': '96% 0%',
};

export function squareFocus(post: BlogPost) {
  return SQUARE[post.slug] ?? heroFocus(post);
}

/** The centred variant, for a run of slides. */
export function carouselFocus(post: BlogPost) {
  return resolve(post.imageFocus, 'carousel');
}

/**
 * What each lead photograph shows, for anyone who cannot see it.
 *
 * Limited to what is in the frame or what the article itself says about it.
 * Someone is named only where the article or the picture names them.
 */
const ALT: Record<string, string> = {
  'german-university-scientific-collaboration-agreement':
    'Two men in jackets at a table, signing papers.',
  'american-board-cooperation-agreement':
    'Six people standing in front of the Everlast sign, between the American flag and the banner of the American Board.',
  'isds-regenerative-dermatology-leadership':
    'Dr. Christeen Youssef speaking beside a podium that carries her name and the ISDS logo.',
  'sabah-al-emarat-revolutionary-scarfree':
    'Dr. Christeen on the set of Sabah Al Emarat.',
  'svf-diabetic-foot-treatment':
    'A speaker with a microphone in front of a slide that reads: From innovation to hope, tissue engineering.',
  'international-conference-journals':
    'Four people on stage holding awards at the 4th Abu Dhabi International Conference in Dermatology and Aesthetics.',
  'success-story-client-everlast':
    'A woman smiling in an armchair, in front of a backdrop of DNA strands.',
  'botulinum-neurotoxin-consensus':
    'Gloved hands giving an injection beside a woman’s eye.',
  'advance-thread-lifting-techniques':
    'A certificate being presented on a conference stage.',
  'hands-on-laser-ebd-teaching-courses':
    'Eight people on stage under a slide titled Hands on Laser and EBD Teaching Course.',
};

export function heroAlt(post: BlogPost) {
  return ALT[post.slug] ?? '';
}
