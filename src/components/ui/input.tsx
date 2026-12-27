import type { ComponentProps } from 'react';
import { Input as InputPrimitive } from '@base-ui/react/input';
import { CLEAR_OF_HEADER } from '@/components/layout/clear-of-header';
import { cn } from '@/lib/utils';

/**
 * The surface every text control shares. The outline is ink at half strength
 * rather than a hairline: it is what says "type here", so it has to be seen.
 * 16px at least, or iOS zooms the page when the field takes focus.
 */
export const CONTROL =
  'border border-ink/50 bg-white text-[1.0625rem] text-ink transition-colors duration-300 outline-none placeholder:text-dusk/80 hover:border-ink disabled:cursor-not-allowed disabled:opacity-50';

function Input({ className, ...props }: ComponentProps<'input'>) {
  return (
    <InputPrimitive
      data-slot="input"
      className={cn(
        CONTROL,
        CLEAR_OF_HEADER,
        'h-13 w-full min-w-0 rounded-full px-6 focus-visible:border-eosin-deep focus-visible:ring-1 focus-visible:ring-eosin-deep aria-invalid:border-destructive aria-invalid:ring-destructive',
        className,
      )}
      {...props}
    />
  );
}

export { Input };
