import Image from 'next/image';
import { cn } from '@/lib/utils';
import type { SectionFigure } from '@/types';

export const isUpright = ({ image, crop }: SectionFigure) =>
  crop === 'square' || image.width < image.height;

/**
 * A photograph inside an article.
 *
 * Its own shape decides how it sits. An upright one floats at the right of the
 * column, which on a wide screen is clear of the text altogether, so it stands
 * in the margin beside the passage it belongs to. A wide one takes the full
 * column on its own line. Neither is cropped unless the post asks for it.
 */
export function ArticleFigure({ figure }: { figure: SectionFigure }) {
  const { image, alt = '', crop, focus } = figure;
  const upright = isUpright(figure);

  return (
    // Rises rather than parts: a reader jumps about in a long article, and a
    // closed picture entered from below stays shut until its top edge shows.
    <figure
      data-reveal="rise"
      className={cn(
        'my-8',
        upright
          ? 'sm:float-right sm:clear-right sm:mt-7 sm:mb-8 sm:ml-8 sm:w-64 min-[87.5rem]:w-80'
          : 'clear-both lg:mt-12',
      )}
    >
      <div className="overflow-hidden rounded-2xl bg-mount-deep">
        <Image
          src={image}
          alt={alt}
          placeholder="blur"
          sizes={
            upright
              ? '(min-width: 87.5rem) 20rem, (min-width: 640px) 16rem, 92vw'
              : '(min-width: 1440px) 61rem, (min-width: 1024px) 68vw, 92vw'
          }
          style={focus ? { objectPosition: focus } : undefined}
          className={cn('w-full', crop === 'square' && 'aspect-square object-cover')}
        />
      </div>
      {alt && (
        // The same words as the alt text, so only one of the two is read out.
        <figcaption
          aria-hidden
          className="mt-3 max-w-[46ch] text-[0.9375rem]/[1.45] text-dusk"
        >
          {alt}
        </figcaption>
      )}
    </figure>
  );
}
