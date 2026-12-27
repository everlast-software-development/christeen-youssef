import type { MetadataRoute } from 'next';
import { journalPosts } from '@/data/blog';
import { byNewest, parseBlogDate } from '@/lib/blog-date';
import { SITE_URL } from '@/lib/site';

/** What a new patient needs first, then what backs it up. */
const PAGES: Array<{ path: string; priority: number }> = [
  { path: '/', priority: 1 },
  { path: '/treatments', priority: 0.9 },
  { path: '/about-me', priority: 0.9 },
  { path: '/reach-me', priority: 0.8 },
  { path: '/before-and-after', priority: 0.8 },
];

function postDate(date: string) {
  const { day, month, year } = parseBlogDate(date);
  return new Date(Date.UTC(year, month - 1, day));
}

export default function sitemap(): MetadataRoute.Sitemap {
  const newest = [...journalPosts].sort(byNewest)[0];

  return [
    // No lastModified on these. The build date is the only one available, and
    // claiming every page changed on every deploy teaches crawlers to ignore it.
    ...PAGES.map(({ path, priority }) => ({
      url: new URL(path, SITE_URL).href,
      changeFrequency: 'monthly' as const,
      priority,
    })),
    {
      url: `${SITE_URL}/blog`,
      lastModified: postDate(newest.date),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    ...journalPosts.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: postDate(post.date),
      changeFrequency: 'yearly' as const,
      priority: 0.6,
    })),
  ];
}
