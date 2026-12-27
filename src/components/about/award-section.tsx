import { Reveals } from '@/components/motion/reveals';
import { RecordLink } from './record-link';

/** Set apart from the talks it came out of. It is the one award on record. */
export function AwardSection() {
  return (
    <section
      id="award"
      aria-labelledby="award-title"
      data-header-surface="dark"
      className="bg-ink text-mount"
    >
      <Reveals className="shell py-24 lg:py-40">
        <h2 id="award-title" data-reveal="lines" className="text-display-lg">
          Best Abstract Award
        </h2>

        <div
          data-reveal="rise"
          className="mt-12 grid gap-x-20 gap-y-4 border-t border-mount/15 pt-8 lg:mt-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:pt-10"
        >
          <p className="text-[1.0625rem]/[1.6] font-medium text-eosin-light">
            Emirates Vascular Surgery Society, 2025
          </p>
          <div>
            <p className="max-w-[44ch] text-[1.1875rem]/[1.6] text-mount/85">
              For the case of a diabetic foot ulcer that Dr. Christeen treated
              with stromal vascular fraction, a mixture of regenerative cells
              taken from the patient’s own fat.
            </p>
            <RecordLink
              onDark
              label="How the treatment works"
              href="/blog/svf-diabetic-foot-treatment"
              className="mt-5"
            />
          </div>
        </div>
      </Reveals>
    </section>
  );
}
