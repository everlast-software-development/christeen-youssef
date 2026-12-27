import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { PostMeta } from '@/components/blog/post-meta';
import { PostPhoto } from '@/components/blog/post-photo';
import { TransitionLink } from '@/components/ui/transition-link';
import { cn } from '@/lib/utils';
import type { BlogPost } from '@/types';

/**
 * Titles here run from 33 to 131 characters, and one size cannot serve both
 * ends: the longest would be nine lines at the size that suits the shortest.
 */
function titleSize(title: string) {
  if (title.length <= 54) return 'text-display-md';
  if (title.length <= 105) return 'text-display-sm';
  return 'text-[clamp(1.8rem,1.45rem+1.35vw,2.6rem)]/[1.1]';
}

/** The opening of every article: title to the left, photograph to the edge. */
export function ArticleHero({
  post,
  children,
}: {
  post: BlogPost;
  /** The whole text, for the articles that are a single paragraph. */
  children?: ReactNode;
}) {
  return (
    <header className="shell grid gap-x-12 gap-y-10 pt-32 lg:grid-cols-12 lg:pt-36">
      <div className="flex flex-col items-start gap-8 lg:col-span-6 lg:justify-between lg:gap-14">
        <TransitionLink
          href="/blog"
          data-reveal="rise"
          data-intro
          className="group inline-flex min-h-11 items-center gap-2.5 font-medium transition-colors duration-300 hover:text-eosin-deep motion-safe:opacity-0"
        >
          <ArrowLeft
            aria-hidden
            className="size-[1.1rem] transition-transform duration-500 ease-brand group-hover:-translate-x-1"
          />
          Journal
        </TransitionLink>

        <div>
          <h1
            data-reveal="lines"
            data-intro
            className={cn('motion-safe:opacity-0', titleSize(post.title))}
          >
            {post.title}
          </h1>
          <div data-reveal="rise" data-intro className="motion-safe:opacity-0">
            <PostMeta post={post} className="mt-6" />
            {children}
          </div>
        </div>
      </div>

      <PostPhoto
        post={post}
        sizes="(min-width: 1024px) 50vw, 100vw"
        className="lg:col-span-6 lg:self-stretch lg:justify-self-stretch"
      />
    </header>
  );
}
