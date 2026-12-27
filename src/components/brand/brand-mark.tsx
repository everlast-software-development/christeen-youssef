import { cn } from '@/lib/utils';

/**
 * The CY monogram: her original mark's construction — a C whose upper terminal
 * folds into the Y — redrawn as three parallel lines of skin tension.
 *
 * Exported as path data because three things draw it: this component, the
 * header's draw-on animation, and `src/app/icon.svg` (which has to be a static
 * file, so it carries a heavier single-line cut that survives 16px).
 */
export const MARK_PATHS = [
  'M34.86 51.54A21 21 0 1 1 25 12C40.5 12 50 21.24 50 34V58',
  'M33 46.86A16 16 0 1 1 25 17C37.4 17 45 24.14 45 35.5V58',
  'M31.15 42.12A11 11 0 1 1 25 22C34.3 22 40 27.04 40 37V58',
  'M62 7C61 17 50.5 21 50 34',
  'M55.5 7C54.8 12.5 51.4 16.6 48 20',
] as const;

export function BrandMark({
  className,
  strokeWidth = 3,
}: {
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 66 62"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={cn('h-10 w-auto', className)}
    >
      {MARK_PATHS.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/** Mark and name. Colour comes from `currentColor`, so one lockup serves every field. */
export function BrandLockup({
  className,
  nameHidden = false,
}: {
  className?: string;
  /** For the top of the home page, where the name is already set across the screen. */
  nameHidden?: boolean;
}) {
  return (
    <span className={cn('inline-flex items-center gap-3', className)}>
      <BrandMark className="h-9 md:h-10" />
      <span
        className={cn(
          'font-display text-[1.3rem]/none font-medium tracking-[-0.015em] whitespace-nowrap transition-[clip-path,opacity] duration-700 ease-part md:text-[1.45rem]/none',
          nameHidden
            ? 'opacity-0 [clip-path:inset(50%_0)]'
            : '[clip-path:inset(-20%_0)]',
        )}
      >
        Christeen Youssef
      </span>
    </span>
  );
}
