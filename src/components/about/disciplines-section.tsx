import { Reveals } from '@/components/motion/reveals';
import { disciplines } from '@/data/about';
import { RecordLink } from './record-link';

/** Five fields side by side, because she works in all of them at once. */
export function DisciplinesSection() {
  return (
    <section
      id="practice"
      aria-labelledby="practice-title"
      className="bg-mount-deep text-ink"
    >
      <Reveals className="shell py-24 lg:py-36">
        <h2 id="practice-title" data-reveal="lines" className="text-display-md">
          What she practises
        </h2>

        <ul className="mt-12 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:mt-20 xl:grid-cols-5 xl:gap-0">
          {disciplines.map((item) => (
            <li
              key={item.title}
              data-reveal="rise"
              // Five across, the rows are shared, so the links start on one line
              // whether or not one of them needs a second.
              className="border-l border-ink/20 pl-5 xl:row-span-3 xl:grid xl:grid-rows-subgrid xl:pr-7"
            >
              <h3 className="text-display-xs">{item.title}</h3>
              <p className="mt-4 text-[1.0625rem]/[1.6] text-dusk xl:text-base/[1.6]">
                {item.body}
              </p>
              <div className="mt-3 xl:mt-6">
                <RecordLink {...item.link} className="xl:items-start" />
              </div>
            </li>
          ))}
        </ul>
      </Reveals>
    </section>
  );
}
