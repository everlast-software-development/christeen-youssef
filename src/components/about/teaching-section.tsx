import Image from 'next/image';
import { Reveals } from '@/components/motion/reveals';
import { teaching } from '@/data/about';
import course from '@/assets/EBD Teaching blog. (2).webp';
import { RecordLink } from './record-link';

export function TeachingSection() {
  return (
    <section
      id="teaching"
      aria-labelledby="teaching-title"
      className="bg-rose-soft text-ink"
    >
      <Reveals className="shell py-24 lg:py-36">
        <div className="grid gap-x-20 gap-y-12 lg:grid-cols-2">
          <div className="lg:flex lg:flex-col lg:justify-between lg:pb-9">
            <h2
              id="teaching-title"
              data-reveal="lines"
              className="max-w-[12ch] text-display-md"
            >
              Teaching and training
            </h2>
            <p data-reveal="rise" className="prose-brand mt-7 max-w-[46ch]">
              She teaches physicians and other healthcare professionals through
              lectures, workshops and hands-on courses, in the UAE and as an
              international trainer.
            </p>
          </div>

          <figure>
            <div data-reveal="part" className="overflow-hidden rounded-2xl">
              <Image
                src={course}
                alt="Dr. Christeen, fourth from the left, on stage with seven others beneath a slide that reads Hands on Laser and EBD Teaching Course"
                sizes="(min-width: 1440px) 38rem, (min-width: 1024px) 45vw, 100vw"
                className="h-auto w-full"
              />
            </div>
            <figcaption className="mt-4 text-[0.95rem]/[1.5] text-dusk">
              On stage at a hands-on laser and energy-based device course
            </figcaption>
          </figure>
        </div>

        <ul className="mt-16 grid gap-x-20 lg:mt-24 lg:grid-cols-2">
          {teaching.map((item) => (
            <li
              key={item.title}
              data-reveal="rise"
              className="border-t border-ink/15 pt-6 pb-10"
            >
              <h3 className="text-display-xs">{item.title}</h3>
              {item.when && <p className="mt-1.5 font-medium">{item.when}</p>}
              <p className="prose-brand mt-3 max-w-[48ch]">{item.body}</p>
              {item.link && <RecordLink {...item.link} className="mt-2" />}
            </li>
          ))}
        </ul>
      </Reveals>
    </section>
  );
}
