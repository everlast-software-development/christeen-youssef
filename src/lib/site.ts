import { profile } from '@/data/profile';

/**
 * The canonical origin, in one place.
 *
 * Read by the root metadata, the structured data, the sitemap and robots.txt.
 * They have to agree: a mismatch between them costs indexing without ever
 * failing a build.
 */
export const SITE_URL = 'https://drchristeenyoussef.com';

export const SITE_NAME = profile.name;

/** `--rose` and `--mount`, for the two places CSS variables cannot reach. */
export const BROWSER_COLOR = '#efb3c0';
export const SPLASH_COLOR = '#fcf9fb';
