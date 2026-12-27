import { cn } from '@/lib/utils';

/** `/blog/some-article` still belongs to the Journal. */
export const isCurrent = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);

/**
 * The name on two lines on the narrowest phones, where on one it would run into
 * the menu button.
 */
export const LOCKUP =
  'max-[23rem]:gap-2.5 max-[23rem]:[&>span]:w-min max-[23rem]:[&>span]:text-[1.15rem]/[0.95] max-[23rem]:[&>span]:whitespace-normal';

/**
 * The line under a navigation link: drawn for the page you are on, and on hover
 * or focus for the rest. The link needs `group relative`.
 *
 * It parts slightly from straight, because nothing on skin is ruled.
 */
export function NavLine({
  current,
  className,
}: {
  current: boolean;
  className?: string;
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 60 6"
      preserveAspectRatio="none"
      className={cn(
        'absolute h-1.5 transition-[clip-path] duration-500 ease-brand',
        current
          ? '[clip-path:inset(0)]'
          : '[clip-path:inset(0_100%_0_0)] group-hover:[clip-path:inset(0)] group-focus-visible:[clip-path:inset(0)]',
        className,
      )}
    >
      <path
        d="M0 3C14 0.4 24 5.4 36 3.2S54 2 60 3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
