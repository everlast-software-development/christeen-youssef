import type { ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

/** What a control needs to be tied to its label, its hint and its error. */
export type FieldControl = {
  id: string;
  'aria-invalid': boolean;
  'aria-required': boolean;
  'aria-describedby': string | undefined;
};

type FieldProps = {
  id: string;
  label: string;
  optional?: boolean;
  hint?: ReactNode;
  error?: string;
  className?: string;
  children: (control: FieldControl) => ReactNode;
};

/** A label, a control and whatever has to be said about it. */
export function Field({
  id,
  label,
  optional = false,
  hint,
  error,
  className,
  children,
}: FieldProps) {
  const described = [hint && `${id}-hint`, error && `${id}-error`]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={className}>
      <Label htmlFor={id}>
        {label}
        {optional && <Optional />}
      </Label>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 max-w-[56ch] text-base/[1.5] text-dusk">
          {hint}
        </p>
      )}
      <div className="mt-3">
        {children({
          id,
          'aria-invalid': Boolean(error),
          'aria-required': !optional,
          'aria-describedby': described || undefined,
        })}
      </div>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

export function Optional() {
  return <span className="font-normal text-dusk"> (optional)</span>;
}

/**
 * Not a live region. On submit the first field in error takes the focus, and its
 * message is read as that field's description.
 */
export function FieldError({
  id,
  className,
  children,
}: {
  id: string;
  className?: string;
  children?: string;
}) {
  if (!children) return null;

  return (
    <p
      id={id}
      className={cn(
        'mt-2.5 flex gap-2 text-base/[1.45] text-destructive',
        className,
      )}
    >
      <CircleAlert aria-hidden className="mt-[0.15em] size-[1.15em] shrink-0" />
      {children}
    </p>
  );
}
