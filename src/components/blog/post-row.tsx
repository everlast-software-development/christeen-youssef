import type { CSSProperties } from 'react';
import Image from 'next/image';
import { PostMeta } from '@/components/blog/post-meta';
import { PostTitle } from '@/components/blog/post-title';
import { TransitionLink } from '@/components/ui/transition-link';
import type { Extract } from '@/lib/blog-content';
import { unbroken } from '@/lib/blog-date';
import { heroFocus, squareFocus } from '@/lib/blog-image';
import type { BlogPost } from '@/types';

/**
 * One article in a ruled list. The link is the title, stretched over the row, so
 * the whole row is the target and a screen reader hears one name for it.
 */
export function PostRow({
  post,
  extract,
  summary = false,
}: {
  post: BlogPost;
  /** The passage a search found, when the title does not explain the match. */
  extract?: Extract;
  /** Say what the article is about, where the row has the width for it. */
  summary?: boolean;
}) {
  return (
    <article className="group relative grid grid-cols-[minmax(0,1fr)_6.5rem] items-start gap-x-5 border-t border-ink/15 py-6 sm:grid-cols-[minmax(0,1fr)_14rem] sm:gap-x-10 lg:grid-cols-[minmax(0,1fr)_17rem] lg:py-8">
      {/* The rule above the row, opening out from its middle. */}
      <span
        aria-hidden
        className="absolute inset-x-0 -top-px h-px scale-x-0 bg-eosin transition-transform duration-700 ease-part group-focus-within:scale-x-100 group-hover:scale-x-100"
      />

      <div className="flex h-full flex-col gap-3">
        <h3 className="max-w-[34ch] text-[1.375rem]/[1.16] sm:text-display-xs">
          <TransitionLink
            href={`/blog/${post.slug}`}
            className="transition-colors duration-300 group-hover:text-eosin-deep after:absolute after:inset-0"
          >
            <PostTitle>{post.title}</PostTitle>
          </TransitionLink>
        </h3>

        {summary && !extract && (
          <p className="hidden max-w-[38rem] text-base/[1.55] text-dusk lg:block">
            {unbroken(post.excerpt)}
          </p>
        )}

        {extract && (
          <p className="max-w-[38rem] text-base/[1.55] text-dusk">
            {extract.before}
            <mark className="rounded-[0.15em] bg-rose text-ink">
              {extract.match}
            </mark>
            {extract.after}
          </p>
        )}

        <PostMeta post={post} className="mt-auto" />
      </div>

      <div className="relative aspect-square overflow-hidden rounded-xl bg-mount-deep sm:aspect-3/2 sm:rounded-2xl">
        <Image
          src={post.image}
          alt=""
          fill
          // The frames are narrower in shape than most of the photographs, so
          // these are the widths they are drawn at, sides cropped away.
          sizes="(min-width: 1024px) 20.25rem, (min-width: 640px) 16.75rem, 11.75rem"
          placeholder="blur"
          style={
            {
              '--square': squareFocus(post),
              '--wide': heroFocus(post),
            } as CSSProperties
          }
          className="object-(--square) object-cover transition-transform duration-1000 ease-brand group-hover:scale-[1.04] sm:object-(--wide)"
        />
      </div>
    </article>
  );
}
