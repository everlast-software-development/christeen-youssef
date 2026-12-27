import type { Metadata } from 'next';
import { BlogIndex } from '@/components/sections/blog-index';
import { journalPosts } from '@/data/blog';
import type { JournalEntry } from '@/lib/blog-content';
import { byNewest } from '@/lib/blog-date';

// Field by field, so the articles themselves stay on the server.
const entries: JournalEntry[] = [...journalPosts]
  .sort(byNewest)
  .map(({ id, slug, title, excerpt, date, category, readTime, image, imageFocus }) => ({
    id,
    slug,
    title,
    excerpt,
    date,
    category,
    readTime,
    image,
    imageFocus,
  }));

export const metadata: Metadata = {
  title: 'Journal',
  description:
    'Lectures, research and teaching from Dr. Christeen Youssef’s work in dermatology, wound care and regenerative medicine.',
  alternates: { canonical: '/blog' },
};

export default function Page() {
  return <BlogIndex posts={entries} />;
}
