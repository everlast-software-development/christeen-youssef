import type { ComponentProps, CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type RadioProps = Omit<ComponentProps<'input'>, 'type' | 'className' | 'style'>;

/**
 * The native radio, stretched over its whole cell. The browser then gives us
 * the arrow keys, one tab stop for the group and the right thing under a thumb.
 */
function Radio({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      type="radio"
      className={cn(
        // The scroll margin keeps a radio focused from an error clear of the header.
        'absolute inset-0 size-full cursor-pointer appearance-none scroll-my-32 outline-offset-2 outline-eosin-deep focus-visible:outline-2',
        className,
      )}
      {...props}
    />
  );
}

/**
 * Opens from a seam across the middle, like the site's buttons. It is a thin line
 * for as little of that as possible, both ways: held there, it would look like
 * the choice being crossed out.
 */
const FILL =
  'scale-y-0 transition-transform duration-200 ease-in group-has-checked/choice:scale-y-100 group-has-checked/choice:duration-350 group-has-checked/choice:ease-brand';

/**
 * A day or an hour. Forced colours take every fill away, so there the chosen one
 * is given the system's own highlight.
 */
export function PillChoice({
  outlined = false,
  className,
  style,
  children,
  ...radio
}: RadioProps & {
  outlined?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <label
      style={style}
      className={cn(
        'group/choice relative isolate flex min-h-12 cursor-pointer items-center justify-center text-center transition-colors duration-300 has-checked:text-mount has-checked:forced-color-adjust-none forced-colors:has-checked:text-[HighlightText]',
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          'absolute inset-0 -z-10 overflow-hidden rounded-full transition-colors duration-300 group-hover/choice:bg-rose-soft',
          outlined && 'border border-ink/25 group-has-checked/choice:border-ink',
        )}
      >
        <span className={cn('absolute inset-0 bg-ink forced-colors:bg-[Highlight]', FILL)} />
      </span>
      {children}
      <Radio className="rounded-full" {...radio} />
    </label>
  );
}

/** A line in a ruled list. */
export function RowChoice({
  title,
  note,
  className,
  ...radio
}: RadioProps & { title: string; note: string; className?: string }) {
  return (
    <label
      className={cn(
        'group/choice relative flex cursor-pointer gap-4 border-t border-ink/15 py-3.5',
        className,
      )}
    >
      <span
        aria-hidden
        className="relative mt-0.5 size-5.5 shrink-0 overflow-hidden rounded-full border border-ink/50 transition-colors duration-300 group-hover/choice:border-ink group-aria-invalid/radios:border-destructive group-has-checked/choice:border-eosin-deep"
      >
        <span className={cn('absolute inset-0 bg-eosin-deep forced-colors:bg-[Highlight]', FILL)} />
        <span
          className={cn('absolute inset-[0.3125rem] rounded-full bg-mount', FILL)}
        />
      </span>
      <span>
        <span className="block text-[1.0625rem]/[1.45] font-medium">{title}</span>
        <span className="block text-base/[1.45] text-dusk">{note}</span>
      </span>
      <Radio className="rounded-lg" {...radio} />
    </label>
  );
}
