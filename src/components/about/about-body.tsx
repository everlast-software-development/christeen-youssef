import { AppointmentsSection } from './appointments-section';
import { AwardSection } from './award-section';
import { DisciplinesSection } from './disciplines-section';
import { OnwardSection } from './onward-section';
import { ResearchOutputsSection } from './research-outputs-section';
import { ResearchSection } from './research-section';
import { TalksSection } from './talks-section';
import { TeachingSection } from './teaching-section';

/** The record, in the order someone checking her credentials would read it. */
export function AboutBody() {
  return (
    <>
      <AppointmentsSection />
      <DisciplinesSection />
      <ResearchSection />
      <ResearchOutputsSection />
      <TalksSection />
      <AwardSection />
      <TeachingSection />
      <OnwardSection />
    </>
  );
}
