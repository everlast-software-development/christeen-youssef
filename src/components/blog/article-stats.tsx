import { CLEAR_OF_HEADER } from '@/components/layout/clear-of-header';
import { cn } from '@/lib/utils';

/**
 * The figures an article turns on. They belong to the study it discusses, and
 * the band says so, and names it, before it shows them.
 */
export function ArticleStats({
  stats,
  study,
}: {
  stats: { value: string; label: string }[];
  study: { name: string; href: string };
}) {
  return (
    <section
      aria-labelledby="figures-title"
      className="mt-16 bg-rose-soft text-ink lg:mt-24"
    >
      <div className="shell grid gap-x-12 gap-y-10 py-16 lg:grid-cols-12 lg:py-20">
        <div data-reveal="rise" className="lg:col-span-3">
          <h2 id="figures-title" className="text-display-xs">
            What the study found
          </h2>
          <p className="mt-3 max-w-[34ch] text-[0.9375rem]/[1.55] text-ink-soft">
            From the trial discussed below, which had no comparison group:{' '}
            <a
              href={study.href}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                CLEAR_OF_HEADER,
                'font-medium text-eosin-deep underline decoration-eosin/40 underline-offset-[0.3em] transition-colors duration-300 hover:decoration-eosin',
              )}
            >
              {study.name}
            </a>
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 lg:col-span-9">
          {stats.map((stat) => (
            <div
              key={stat.label}
              data-reveal="rise"
              className="flex flex-col-reverse justify-end gap-3"
            >
              <dt className="max-w-[20ch] text-balance text-[0.9375rem]/[1.45]">
                {stat.label}
              </dt>
              <dd className="font-display text-display-md whitespace-nowrap lining-nums">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
