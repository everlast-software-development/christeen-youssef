import Image from 'next/image';
import { Reveals } from '@/components/motion/reveals';
import { CtaPill } from '@/components/ui/cta-pill';
import { TransitionLink } from '@/components/ui/transition-link';
import { blogPosts } from '@/data/blog';
import { categoryLabel } from '@/lib/blog-content';
import { byNewest, formatBlogDate, isoBlogDate } from '@/lib/blog-date';
import { heroAlt, heroFocus } from '@/lib/blog-image';
import { cn } from '@/lib/utils';
import type { BlogPost } from '@/types';

const [latest, ...earlier] = [...blogPosts].sort(byNewest).slice(0, 3);

/**
 * The whole entry is the target; the headline is the link that names it.
 *
 * `rises` moves the words and not the link. A moving box would become the frame
 * that the target is stretched over, so the target would shrink to the words and
 * spring back, which browsers count as the page shifting under the reader.
 */
function Headline({
  post,
  className,
  rises = false,
}: {
  post: BlogPost;
  className: string;
  rises?: boolean;
}) {
  return (
    <h3 className={className}>
      <TransitionLink
        href={`/blog/${post.slug}`}
        className="underline decoration-transparent decoration-1 underline-offset-[0.18em] transition-colors duration-500 group-hover:decoration-eosin after:absolute after:inset-0"
      >
        {rises ? (
          <span data-reveal="rise" className="block">
            {post.title}
          </span>
        ) : (
          post.title
        )}
      </TransitionLink>
    </h3>
  );
}

function Filed({
  post,
  className,
  rises = false,
}: {
  post: BlogPost;
  className: string;
  rises?: boolean;
}) {
  return (
    <p
      data-reveal={rises ? 'rise' : undefined}
      className={cn('text-[1.0625rem] text-dusk', className)}
    >
      {categoryLabel(post.category)},{' '}
      <time dateTime={isoBlogDate(post.date)} className="whitespace-nowrap">
        {formatBlogDate(post.date)}
      </time>
    </p>
  );
}

/**
 * The three most recent posts. The newest runs its photograph off the left edge
 * of the screen; the two before it are ruled entries beside it.
 */
export function JournalSection() {
  return (
    <section
      id="journal"
      aria-labelledby="journal-title"
      className="bg-mount text-ink"
    >
      <Reveals className="shell py-24 lg:py-36">
        <h2
          id="journal-title"
          data-reveal="lines"
          className="max-w-[14ch] text-display-md"
        >
          Latest from the Journal
        </h2>

        <div className="mt-12 grid gap-x-16 gap-y-14 lg:mt-20 lg:grid-cols-[1.2fr_1fr] xl:grid-cols-[1.5fr_1fr]">
          <article className="group relative">
            <div
              data-reveal="part"
              className="relative -mx-5 aspect-3/2 overflow-hidden bg-mount-deep md:-mx-10 lg:mr-0 xl:ml-[calc(-1*max(4rem,(100vw-82rem)/2))]"
            >
              <Image
                src={latest.image}
                alt={heroAlt(latest)}
                fill
                placeholder="blur"
                sizes="(min-width: 64rem) 58vw, 100vw"
                style={{ objectPosition: heroFocus(latest) }}
                className="object-cover transition-[scale] duration-1000 ease-brand group-hover:scale-[1.03]"
              />
            </div>

            <div className="mt-8 lg:mt-10">
              <Headline
                post={latest}
                rises
                className="max-w-[26ch] text-display-sm"
              />
              <Filed post={latest} rises className="mt-5" />
            </div>
          </article>

          <div className="flex flex-col">
            {earlier.map((post) => (
              <article
                key={post.slug}
                data-reveal="rise"
                className="group relative grid grid-cols-[1fr_6.5rem] items-start gap-x-6 border-t border-ink/15 pt-7 pb-10 sm:grid-cols-[1fr_9rem] lg:pb-14"
              >
                <div>
                  <Headline post={post} className="text-display-xs text-pretty" />
                  <Filed post={post} className="mt-4" />
                </div>

                <div className="relative aspect-4/5 overflow-hidden rounded-2xl bg-mount-deep">
                  <Image
                    src={post.image}
                    alt={heroAlt(post)}
                    fill
                    placeholder="blur"
                    sizes="(min-width: 40rem) 9rem, 6.5rem"
                    style={{ objectPosition: heroFocus(post) }}
                    className="object-cover transition-[scale] duration-1000 ease-brand group-hover:scale-[1.05]"
                  />
                </div>
              </article>
            ))}

            <div data-reveal="rise" className="border-t border-ink/15 pt-9">
              <CtaPill href="/blog" label="Open the Journal" variant="quiet" />
            </div>
          </div>
        </div>
      </Reveals>
    </section>
  );
}
