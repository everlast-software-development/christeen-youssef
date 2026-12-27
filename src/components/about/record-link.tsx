import { TransitionLink } from '@/components/ui/transition-link';
import type { RecordLink as RecordLinkData } from '@/data/about';
import { cn } from '@/lib/utils';

type RecordLinkProps = RecordLinkData & { onDark?: boolean; className?: string };

/** The link that follows an entry in the record: to its article, or down the page. */
export function RecordLink({ label, href, onDark, className }: RecordLinkProps) {
  return (
    <TransitionLink
      href={href}
      className={cn(
        'inline-flex min-h-11 items-center font-medium underline underline-offset-[0.35em] transition-colors duration-300',
        onDark
          ? 'text-mount decoration-mount/35 hover:decoration-eosin-light'
          : 'text-eosin-deep decoration-eosin-deep/35 hover:decoration-eosin-deep',
        className,
      )}
    >
      {label}
    </TransitionLink>
  );
}
