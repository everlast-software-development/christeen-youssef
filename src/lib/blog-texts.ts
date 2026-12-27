import { journalPosts } from '@/data/blog';
import { plainText } from '@/lib/blog-content';

/**
 * The words of every article in the Journal, by slug, for its search to look in.
 *
 * A file of its own because it brings the whole of data/blog.ts with it. The
 * search store imports it the first time someone goes to search, so a reader who
 * only opens the list never downloads the articles.
 */
export const articleTexts: Record<string, string> = Object.fromEntries(
  journalPosts.map(({ slug, content = '', excerpt }) => [
    slug,
    plainText(`${content} ${excerpt}`),
  ]),
);
