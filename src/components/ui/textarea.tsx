import type { ComponentProps } from 'react';
import { CLEAR_OF_HEADER } from '@/components/layout/clear-of-header';
import { CONTROL } from '@/components/ui/input';
import { cn } from '@/lib/utils';

function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        CONTROL,
        CLEAR_OF_HEADER,
        // The same corner as the one-line fields, which are 3.25rem tall.
        'field-sizing-content min-h-32 w-full rounded-[1.625rem] px-6 py-4 leading-[1.55] focus-visible:border-eosin-deep focus-visible:ring-1 focus-visible:ring-eosin-deep aria-invalid:border-destructive aria-invalid:ring-destructive',
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
