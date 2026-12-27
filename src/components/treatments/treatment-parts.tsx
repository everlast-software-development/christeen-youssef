import { CtaPill } from '@/components/ui/cta-pill';
import { TransitionLink } from '@/components/ui/transition-link';
import { journalPosts } from '@/data/blog';
import { bookingLink } from '@/data/navigation';
import { bookingHref, type Treatment } from '@/data/treatments';
import { formatBlogDate } from '@/lib/blog-date';
import { cn } from '@/lib/utils';

type PartProps = {
  treatment: Treatment;
  onDark?: boolean;
  className?: string;
};

/** Page measure with the index's column kept clear on the left from xl up. */
export const FRAME =
  'shell grid xl:grid-cols-[13rem_minmax(0,1fr)] xl:gap-x-16';

/** Runs a picture out to the right edge of the screen, whatever its width. */
export const BLEED =
  '-mr-5 rounded-l-2xl md:-mr-10 xl:mr-[calc(-1*max(4rem,(100vw-82rem)/2))]';

/**
 * Every link already stops clear of the header when Shift+Tab brings it up. From
 * lg to xl that is measured to the header alone, and here the strip of names is
 * pinned underneath it.
 */
const CLEAR_OF_STRIP = 'lg:max-xl:scroll-mt-40';

const LIST_HEADING = 'font-body text-[1.0625rem] font-medium tracking-normal';

export function Offers({
  treatment,
  onDark,
  className,
  columns,
}: PartProps & { columns?: boolean }) {
  const rule = onDark ? 'border-mount/15' : 'border-ink/15';

  return (
    <div data-reveal="rise" className={className}>
      <h3 className={LIST_HEADING}>What is offered</h3>
      <ul className={cn('mt-4', columns && 'sm:grid sm:grid-cols-2 sm:gap-x-8')}>
        {treatment.offers.map((offer) => (
          <li key={offer} className={cn('border-t py-3 text-[1.0625rem]', rule)}>
            {offer}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Reading({ treatment, onDark, className }: PartProps) {
  const posts = journalPosts.filter(({ slug }) => treatment.reading?.includes(slug));
  if (!posts.length) return null;

  return (
    <div data-reveal="rise" className={className}>
      <h3 className={LIST_HEADING}>In the Journal</h3>
      <ul className="mt-4">
        {posts.map((post) => (
          <li
            key={post.slug}
            className={cn('border-t', onDark ? 'border-mount/15' : 'border-ink/15')}
          >
            <TransitionLink
              href={`/blog/${post.slug}`}
              className={cn('group block py-3', CLEAR_OF_STRIP)}
            >
              <span
                className={cn(
                  'text-[1.0625rem]/[1.45] underline underline-offset-[0.3em] transition-colors duration-300',
                  onDark
                    ? 'text-eosin-light decoration-eosin-light/35 group-hover:decoration-eosin-light'
                    : 'text-eosin-deep decoration-eosin-deep/30 group-hover:decoration-eosin-deep',
                )}
              >
                {post.title}
              </span>
              <span
                className={cn(
                  'mt-1.5 block text-[0.95rem]',
                  onDark ? 'text-mount/65' : 'text-dusk',
                )}
              >
                {formatBlogDate(post.date)}
              </span>
            </TransitionLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Book({ treatment, onDark, className }: PartProps) {
  return (
    <div data-reveal="rise" className={className}>
      <CtaPill
        href={bookingHref(treatment.slug)}
        label={bookingLink.label}
        onDark={onDark}
        className={CLEAR_OF_STRIP}
      />
    </div>
  );
}
