'use client';

import type { ComponentProps } from 'react';
import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Base UI marks the state with `data-checked`, where Radix uses `data-state`. */
function Checkbox({
  className,
  ...props
}: ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        // The box is 20px and the target around it 44px.
        'peer relative size-5 shrink-0 rounded-[5px] border border-ink/50 bg-white transition-colors duration-300 outline-none after:absolute after:-inset-3 hover:border-ink',
        'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-eosin-deep',
        'data-[checked]:border-eosin-deep data-[checked]:bg-eosin-deep data-[checked]:text-mount',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="flex items-center justify-center text-current">
        <Check className="size-3.5" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
