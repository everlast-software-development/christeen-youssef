import { BookingBand } from '@/components/sections/booking-band';
import { HealingSection } from '@/components/sections/healing-section';
import { HeroSection } from '@/components/sections/hero-section';
import { IntroductionSection } from '@/components/sections/introduction-section';
import { JournalSection } from '@/components/sections/journal-section';
import { PartnersSection } from '@/components/sections/partners-section';
import { ResultsSection } from '@/components/sections/results-section';
import { TreatmentsSection } from '@/components/sections/treatments-section';
import { YearsSection } from '@/components/sections/years-section';

// Once a day, in seconds. The print in YearsSection has a ridge for the year we
// are in, and a new year should not have to wait for a deploy to be drawn.
export const revalidate = 86400;

export default function Home() {
  return (
    <main id="main">
      {/* The hero is sticky, and holds only for as long as this box does: the
          introduction rides up over it, and then both leave together. */}
      <div className="relative">
        <HeroSection />
        <IntroductionSection />
      </div>
      <HealingSection />
      <TreatmentsSection />
      <YearsSection through={new Date().getFullYear()} />
      <ResultsSection />
      <JournalSection />
      <PartnersSection />
      <BookingBand />
    </main>
  );
}
