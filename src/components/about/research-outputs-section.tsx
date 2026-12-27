import Image from 'next/image';
import { Reveals } from '@/components/motion/reveals';
import { researchOutputs } from '@/data/about';
import signing from '@/assets/blogs/American Board/img2.webp';
import { RecordLink } from './record-link';

/** What the research has produced on paper: two agreements and a publication. */
export function ResearchOutputsSection() {
  return (
    <section
      id="agreements"
      aria-labelledby="agreements-title"
      className="bg-mount text-ink"
    >
      <Reveals className="shell grid gap-x-20 gap-y-10 py-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:grid-rows-[auto_1fr] lg:gap-y-16 lg:py-36 xl:gap-x-28">
        <h2
          id="agreements-title"
          data-reveal="lines"
          className="max-w-[14ch] text-display-md lg:col-start-2"
        >
          Agreements and published work
        </h2>

        <figure className="lg:sticky lg:top-32 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-start">
          <div
            data-reveal="part"
            className="relative aspect-[4/5] overflow-hidden rounded-2xl lg:max-h-[calc(100svh-13rem)] lg:w-full"
          >
            <Image
              src={signing}
              alt="Dr. Christeen signing the agreement with the American Board of Education, a UAE flag behind her"
              fill
              sizes="(min-width: 1440px) 36rem, (min-width: 1024px) 42vw, 100vw"
              className="object-cover object-[50%_35%]"
            />
          </div>
          <figcaption className="mt-4 text-[0.95rem]/[1.5] text-dusk">
            Signing with the American Board of Education in Abu Dhabi,
            9&nbsp;February&nbsp;2026
          </figcaption>
        </figure>

        <ul className="lg:col-start-2">
          {researchOutputs.map((item) => (
            <li
              key={item.title}
              data-reveal="rise"
              className="border-t border-ink/15 pt-7 pb-9"
            >
              <h3 className="text-display-sm">{item.title}</h3>
              <p className="mt-2 text-[1.0625rem] font-medium">{item.when}</p>
              <p className="prose-brand mt-4 max-w-[52ch]">{item.body}</p>
              <RecordLink {...item.link} className="mt-3" />
            </li>
          ))}
        </ul>
      </Reveals>
    </section>
  );
}
