import { Reveals } from '@/components/motion/reveals';
import { CompareSlider } from '@/components/ui/compare-slider';
import { CtaPill } from '@/components/ui/cta-pill';
import { beforeAfterCases } from '@/data/before-after';

/**
 * Chosen by looking: both are faces, neither is a wound, and in both the two
 * photographs share a pose, so the line has something to cross.
 */
const SHOWN = ['case-10', 'case-04'];

/** One comparison, in its place in the row. */
function Shown({ index }: { index: number }) {
  const item = beforeAfterCases.find(({ id }) => id === SHOWN[index]);
  if (!item) return null;

  return (
    <CompareSlider
      before={item.before}
      after={item.after}
      label={item.label}
      view={item.view}
      index={index}
      sizes="(min-width: 90rem) 39rem, (min-width: 48rem) 45vw, 92vw"
    />
  );
}

/**
 * A preview of /before-and-after. The two columns are offset by the heading on
 * one side and the copy on the other, so stacked on a phone the order is still
 * heading, photographs, copy, link.
 */
export function ResultsSection() {
  return (
    <section
      id="results"
      aria-labelledby="results-title"
      className="bg-mount text-ink"
    >
      <Reveals className="shell grid gap-x-10 gap-y-12 py-24 md:grid-cols-2 lg:gap-x-16 lg:py-36">
        <div>
          <h2
            id="results-title"
            data-reveal="lines"
            className="max-w-[9ch] text-display-md"
          >
            See what changed
          </h2>

          <div className="mt-12 lg:mt-20">
            <Shown index={0} />
          </div>
        </div>

        <div>
          <Shown index={1} />

          <div className="mt-12 max-w-[30rem] lg:mt-16">
            <p data-reveal="rise" className="text-[1.1875rem]/[1.6]">
              Two of the {beforeAfterCases.length} cases on this site,
              photographed before and after treatment. Drag the line across a
              photograph to compare them.
            </p>
            <p data-reveal="rise" className="prose-brand mt-4">
              These are real patients, shown with consent. Individual results
              vary, and theirs do not predict yours.
            </p>
            <div data-reveal="rise" className="mt-9">
              <CtaPill
                href="/before-and-after"
                label={`See all ${beforeAfterCases.length} cases`}
                variant="quiet"
              />
            </div>
          </div>
        </div>
      </Reveals>
    </section>
  );
}
