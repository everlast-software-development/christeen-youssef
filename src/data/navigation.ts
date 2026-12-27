import type { NavItem } from '../types';

/**
 * The site's five destinations. Paths predate the rebrand and are kept, because
 * they are what search engines and printed material already point at; only the
 * labels changed.
 */
export const navigationItems: NavItem[] = [
  { label: 'About', href: '/about-me' },
  { label: 'Treatments', href: '/treatments' },
  { label: 'Results', href: '/before-and-after' },
  { label: 'Journal', href: '/blog' },
];

/** Named once so the action reads the same everywhere it appears. */
export const bookingLink: NavItem = {
  label: 'Book a consultation',
  href: '/reach-me',
};
