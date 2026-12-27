import type { Metadata } from 'next';
import { BookingDesk } from '@/components/booking/booking-desk';
import { CLINIC_HOURS } from '@/lib/clinic';

export const metadata: Metadata = {
  title: 'Book a consultation',
  // Under 160 characters, or a search result cuts the hours off the end.
  description: `Request a consultation with Dr. Christeen Youssef in Abu Dhabi. Say which day suits you, and the clinic will confirm a time. ${CLINIC_HOURS}.`,
  // The same page answers every ?treatment= link.
  alternates: { canonical: '/reach-me' },
};

export default function Page() {
  return (
    <main
      id="main"
      data-header-surface="rose"
      className="overflow-x-clip bg-rose text-ink"
    >
      <BookingDesk />
    </main>
  );
}
