import Image, { type StaticImageData } from 'next/image';
import { PhotoTag } from '@/components/results/photo-tag';

type PhotoPairProps = {
  before: StaticImageData;
  after: StaticImageData;
  /** "Case 07". The caption, and the start of every alt text. */
  label: string;
  /** What is in the pictures, for the alt text. */
  view: string;
  /** For one of the two. */
  sizes: string;
  className?: string;
};

/**
 * Two whole photographs next to each other, for a case where they were taken
 * from different angles or in different light. A seam drawn across those would
 * join two pictures that do not meet. Goes inside <Reveals>.
 */
export function PhotoPair({
  before,
  after,
  label,
  view,
  sizes,
  className,
}: PhotoPairProps) {
  const photos = [
    { tag: 'Before', src: before, alt: `${label}, before treatment: ${view}` },
    { tag: 'After', src: after, alt: `${label}, after treatment: ${view}` },
  ];

  return (
    <figure className={className}>
      <div className="grid gap-2 sm:grid-cols-2">
        {photos.map(({ tag, src, alt }) => (
          <div
            key={tag}
            data-reveal="part"
            // Square, like the frame of the slider, and for the same reason: it
            // trims the hairline along the edges of the source files.
            className="relative aspect-square overflow-hidden rounded-2xl bg-mount-deep"
          >
            <Image
              src={src}
              alt={alt}
              fill
              placeholder="blur"
              sizes={sizes}
              className="object-cover"
            />
            <PhotoTag className="left-3 sm:left-4">{tag}</PhotoTag>
          </div>
        ))}
      </div>

      <figcaption className="mt-4 text-[1.0625rem]/[1.4] font-medium">
        {label}
      </figcaption>
    </figure>
  );
}
