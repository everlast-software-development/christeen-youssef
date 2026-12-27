import { BookingConfirmation } from '@/components/booking/booking-confirmation';
import { BookingForm } from '@/components/booking/booking-form';
import { SHEET } from '@/components/booking/sheet-shape';
import { Reveals } from '@/components/motion/reveals';
import type { BookingRequest } from '@/lib/booking';
import { cn } from '@/lib/utils';

export function BookingSheet({
  sent,
  again,
  onSent,
  onAgain,
  className,
}: {
  /** The request that has gone, or null while the form is open. */
  sent: BookingRequest | null;
  /** One request has gone and the form is open for the next. */
  again: boolean;
  onSent: (request: BookingRequest) => void;
  onAgain: () => void;
  className?: string;
}) {
  return (
    <div data-sheet className={cn('relative isolate', className)}>
      <div aria-hidden className={cn(SHEET, 'bg-mount')} />
      {sent ? (
        <BookingConfirmation request={sent} onAgain={onAgain} />
      ) : (
        // Arrives as one block, so no field is ever missing from under someone
        // tabbing through it.
        <Reveals>
          <div data-reveal="rise" data-intro className="motion-safe:opacity-0">
            <BookingForm again={again} onSent={onSent} />
          </div>
        </Reveals>
      )}
    </div>
  );
}
