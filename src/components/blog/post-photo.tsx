import Image from 'next/image';
import { PartingFrame } from '@/components/blog/parting-frame';
import { heroAlt, heroFocus } from '@/lib/blog-image';
import { cn } from '@/lib/utils';
import type { BlogPost } from '@/types';

/**
 * An article's photograph, running from its column to the right edge of the
 * screen. Shared by the newest piece in the list and the top of every article,
 * so following the one to the other keeps the picture where it was.
 *
 * Half the screen and no wider: several of the originals are 740px across.
 */
export function PostPhoto({
  post,
  sizes,
  decorative = false,
  className,
}: {
  post: BlogPost;
  sizes: string;
  /** In a list the title beside it already says what this is. */
  decorative?: boolean;
  className?: string;
}) {
  return (
    <PartingFrame
      className={cn(
        'relative aspect-3/2 overflow-hidden bg-mount-deep',
        // Out through the page gutter, and past the measure on a wide screen.
        '-mx-5 md:-mx-10 lg:ml-0 xl:mr-[calc((min(100vw,90rem)-100vw)/2-4rem)]',
        className,
      )}
    >
      <Image
        src={post.image}
        alt={decorative ? '' : heroAlt(post)}
        fill
        preload
        sizes={sizes}
        placeholder="blur"
        style={{ objectPosition: heroFocus(post) }}
        className="object-cover"
      />
    </PartingFrame>
  );
}
