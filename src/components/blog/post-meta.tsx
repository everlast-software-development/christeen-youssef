import type { ReactNode } from 'react';
import { categoryLabel } from '@/lib/blog-content';
import { formatBlogDate, isoBlogDate } from '@/lib/blog-date';
import { cn } from '@/lib/utils';
import type { BlogPost } from '@/types';

/**
 * Kind, date and length: the same line wherever an article is named.
 *
 * Every item carries its own dot in front of it, and the row is pulled left by
 * the width of one. The dot of whichever item starts a line falls outside the
 * paragraph and is clipped, so a wrapped line never starts or ends on one.
 */
export function PostMeta({
  post,
  className,
}: {
  post: BlogPost;
  className?: string;
}) {
  return (
    <p
      className={cn(
        'overflow-hidden text-[0.9375rem]/[1.5] text-dusk',
        className,
      )}
    >
      <span className="-ml-5 flex flex-wrap">
        <Item className="font-medium text-eosin-deep">
          {categoryLabel(post.category)}
        </Item>
        <Item>
          <time dateTime={isoBlogDate(post.date)}>
            {formatBlogDate(post.date)}
          </time>
        </Item>
        <Item>{post.readTime} read</Item>
      </span>
    </p>
  );
}

const Item = ({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) => (
  <span
    className={cn(
      "relative pl-5 whitespace-nowrap before:absolute before:left-2 before:text-dusk before:content-['·'_/_'']",
      className,
    )}
  >
    {children}{' '}
  </span>
);
