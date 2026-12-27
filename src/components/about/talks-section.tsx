import Image from 'next/image';
import { Reveals } from '@/components/motion/reveals';
import { talks } from '@/data/about';
import moderators from '@/assets/blogs/ISDS/moderators.webp';
import recognition from '@/assets/blogs/ISDS/session-recognition.webp';
import { RecordLink } from './record-link';

function IsdsPhotographs() {
  return (
    <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-5">
      <figure className="sm:col-span-5">
        <div data-reveal="part" className="overflow-hidden rounded-2xl">
          <Image
            src={moderators}
            alt="Dr. Christeen writing notes beside a fellow moderator at the moderators’ table"
            sizes="(min-width: 1440px) 54rem, (min-width: 1024px) 60vw, 100vw"
            className="h-auto w-full"
          />
        </div>
        <figcaption className="mt-4 text-[0.95rem]/[1.5] text-dusk">
          With a fellow moderator, between sessions
        </figcaption>
      </figure>

      <figure className="sm:col-span-3 sm:col-start-3">
        <div data-reveal="part" className="overflow-hidden rounded-2xl">
          <Image
            src={recognition}
            alt="Dr. Christeen, on the left, with four colleagues on stage after the session"
            sizes="(min-width: 1440px) 32rem, (min-width: 640px) 36vw, 100vw"
            className="h-auto w-full"
          />
        </div>
        <figcaption className="mt-4 text-[0.95rem]/[1.5] text-dusk">
          After the session on cell therapy and regenerative medicine
        </figcaption>
      </figure>
    </div>
  );
}

/** By year, because when she spoke is part of what is being claimed. */
export function TalksSection() {
  return (
    <section
      id="talks"
      aria-labelledby="talks-title"
      className="border-t border-ink/15 bg-mount text-ink"
    >
      <Reveals className="shell py-24 lg:py-36">
        <div className="grid gap-x-20 gap-y-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:items-end">
          <h2 id="talks-title" data-reveal="lines" className="text-display-md">
            Talks and conferences
          </h2>
          <p data-reveal="rise" className="prose-brand max-w-[52ch]">
            She speaks on wound healing, scars, aesthetics and tissue
            engineering, from her own cases and her research.
          </p>
        </div>

        {talks.map(({ year, events }) => (
          <div
            key={year}
            className="mt-16 grid gap-x-20 gap-y-8 border-t border-ink/15 pt-8 lg:mt-24 lg:pt-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]"
          >
            <h3
              data-reveal="rise"
              className="text-display-lg text-eosin-deep tabular-nums lg:sticky lg:top-32 lg:self-start"
            >
              {year}
            </h3>

            <ul>
              {events.map((event) => (
                <li
                  key={event.id}
                  className="border-t border-ink/15 pt-7 pb-12 first:border-t-0 first:pt-0 last:pb-0"
                >
                  <div data-reveal="rise">
                    <h4 className="text-display-sm">{event.title}</h4>
                    {event.where && (
                      <p className="mt-2 text-[1.0625rem]/[1.5] font-medium">
                        {event.where}
                      </p>
                    )}
                    <p className="prose-brand mt-4 max-w-[54ch]">{event.body}</p>
                    {event.link && <RecordLink {...event.link} className="mt-3" />}
                  </div>
                  {event.id === 'isds' && <IsdsPhotographs />}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Reveals>
    </section>
  );
}
