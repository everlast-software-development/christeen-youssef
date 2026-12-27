import type { Metadata } from 'next';
import { BookingBand } from '@/components/sections/booking-band';
import { RepairSection } from '@/components/treatments/repair-section';
import { TreatmentIndex } from '@/components/treatments/treatment-index';
import { FRAME } from '@/components/treatments/treatment-parts';
import { TreatmentSection } from '@/components/treatments/treatment-section';
import { TreatmentsOpening } from '@/components/treatments/treatments-opening';
import { treatments } from '@/data/treatments';

export const metadata: Metadata = {
  title: 'Skin treatments in Abu Dhabi',
  description:
    'Scars, slow-healing wounds, acne, eczema, psoriasis, hair loss and skin allergy, treated in Abu Dhabi by dermatologist Dr. Christeen Youssef.',
  alternates: { canonical: '/treatments' },
};

export default function Page() {
  return (
    <main id="main" className="bg-mount text-ink">
      <TreatmentsOpening />

      <div className="relative">
        <TreatmentIndex />

        {treatments.map((treatment) =>
          treatment.slug === 'regenerative' ? (
            <RepairSection key={treatment.slug} treatment={treatment} />
          ) : (
            <TreatmentSection key={treatment.slug} treatment={treatment} />
          ),
        )}

        <div className={FRAME}>
          <p className="max-w-[34ch] border-t border-ink/15 pt-10 pb-24 font-display text-display-xs lg:pb-36 xl:col-start-2">
            Which of these suits you, if any, is decided in a consultation, around
            your skin, your history and what you want from treatment.
          </p>
        </div>
      </div>

      <BookingBand
        title="Not sure which is yours?"
        body="Describe what you have noticed and leave the rest to the consultation. You do not need to know the name of it."
      />
    </main>
  );
}
