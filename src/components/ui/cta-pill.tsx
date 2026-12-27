'use client';

import { CLEAR_OF_HEADER } from '@/components/layout/clear-of-header';
import { TransitionLink } from '@/components/ui/transition-link';
import { TextReveal } from '@/components/ui/cascade-text';
import { cn } from '@/lib/utils';

type Look = {
  /** `solid` is the one action a section is for. `quiet` is every other one. */
  variant?: 'solid' | 'quiet';
  /** Over an ink field. */
  onDark?: boolean;
};

type CtaPillProps = Look & {
  href: string;
  label: string;
  className?: string;
  tabIndex?: number;
  /** The page it leads to is the one on screen, so it steps back to `quiet`. */
  current?: boolean;
  /** Runs before the page transition starts. Closes the menu, for one. */
  onBeforeNavigate?: () => void;
};

const SHELL =
  // w-fit because `flex` is block-level: given a block parent it would stretch
  // to the full column. A pill is sized by its label everywhere.
  // Forced colours drop the fill, so there it is given an edge instead.
  'group/pill relative flex h-13 w-fit items-center justify-center overflow-hidden rounded-full px-7 font-body text-[0.975rem] font-medium whitespace-nowrap transition-colors duration-500 ease-brand forced-colors:border';

const CASCADE = 'hover:[--cascade:1] focus-visible:[--cascade:1]';

function look({ variant = 'solid', onDark = false }: Look) {
  if (variant === 'solid') {
    return onDark
      ? { shell: 'bg-rose text-ink', fill: 'bg-mount' }
      : { shell: 'bg-ink text-mount', fill: 'bg-eosin-deep' };
  }

  return onDark
    ? {
        shell: 'border border-mount/30 text-mount hover:text-ink focus-visible:text-ink',
        fill: 'bg-mount',
      }
    : {
        shell: 'border border-ink/25 text-ink hover:text-mount focus-visible:text-mount',
        fill: 'bg-ink',
      };
}

/** The fill opens from a seam across the middle: the site's one gesture, at button size. */
function Fill({ className }: { className: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'absolute inset-0 origin-center scale-y-0 transition-transform duration-500 ease-part group-hover/pill:scale-y-100 group-focus-visible/pill:scale-y-100',
        className,
      )}
    />
  );
}

/**
 * The site's call to action. One component, so the header, the sections and the
 * article footers cannot drift apart.
 */
export function CtaPill({
  href,
  label,
  className,
  tabIndex,
  current = false,
  variant = current ? 'quiet' : 'solid',
  onDark,
  onBeforeNavigate,
}: CtaPillProps) {
  const { shell, fill } = look({ variant, onDark });
  const classes = cn(SHELL, CASCADE, CLEAR_OF_HEADER, shell, className);

  const inner = (
    <>
      <Fill className={fill} />
      <TextReveal text={label} className="relative" />
    </>
  );

  // Only in-app routes go through the page transition. A `tel:` or `mailto:`
  // handed to the router would never open the dialler.
  if (!href.startsWith('/')) {
    const offsite = href.startsWith('http');

    return (
      <a
        href={href}
        tabIndex={tabIndex}
        className={classes}
        target={offsite ? '_blank' : undefined}
        rel={offsite ? 'noopener noreferrer' : undefined}
      >
        {inner}
      </a>
    );
  }

  return (
    <TransitionLink
      href={href}
      tabIndex={tabIndex}
      aria-current={current ? 'page' : undefined}
      onBeforeNavigate={onBeforeNavigate}
      className={classes}
    >
      {inner}
    </TransitionLink>
  );
}

type CtaSubmitProps = Look & {
  label: string;
  /** Swapped in while the request is in flight. */
  pendingLabel?: string;
  pending?: boolean;
  className?: string;
};

/** The submit-button twin of CtaPill. */
export function CtaSubmit({
  label,
  pendingLabel = 'Sending…',
  pending = false,
  className,
  variant,
  onDark,
}: CtaSubmitProps) {
  const { shell, fill } = look({ variant, onDark });

  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(
        SHELL,
        CASCADE,
        CLEAR_OF_HEADER,
        shell,
        'cursor-pointer disabled:pointer-events-none disabled:opacity-60',
        className,
      )}
    >
      <Fill className={fill} />
      {/* Keyed so the cascade replays when the label changes rather than
          animating between two different strings mid-flight. */}
      <TextReveal
        key={pending ? 'pending' : 'idle'}
        text={pending ? pendingLabel : label}
        className="relative"
      />
    </button>
  );
}
