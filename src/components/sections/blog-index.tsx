'use client';

import { Suspense, useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLenis } from 'lenis/react';
import {
  clearJournalFilters,
  fetchArticleTexts,
  followAddress,
  forgetJournalFilters,
  setJournalCategory,
  setListPassed,
  useArticleTexts,
  useJournalCategory,
  useJournalQuery,
} from '@/components/layout/blog-search-store';
import { PostMeta } from '@/components/blog/post-meta';
import { PostPhoto } from '@/components/blog/post-photo';
import { PostRow } from '@/components/blog/post-row';
import { PostTitle } from '@/components/blog/post-title';
import { useReveals } from '@/components/motion/use-reveals';
import { BookingBand } from '@/components/sections/booking-band';
import { TransitionLink } from '@/components/ui/transition-link';
import {
  categoryLabel,
  searchPosts,
  type JournalEntry,
  type SearchResult,
} from '@/lib/blog-content';
import { parseBlogDate, unbroken } from '@/lib/blog-date';
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap';
import { cn } from '@/lib/utils';

/** The kinds of article there are, the commonest first. */
const categoriesOf = (posts: JournalEntry[]) =>
  [...new Set(posts.map((post) => post.category))]
    .map((category) => ({
      slug: category.toLowerCase(),
      label: categoryLabel(category),
      size: posts.filter((post) => post.category === category).length,
    }))
    .sort((a, b) => b.size - a.size || a.label.localeCompare(b.label));

const inCategory = (slug: string) => (result: SearchResult) =>
  !slug || result.post.category.toLowerCase() === slug;

function byYear(results: SearchResult[]) {
  const years = new Map<number, SearchResult[]>();
  for (const result of results) {
    const { year } = parseBlogDate(result.post.date);
    years.set(year, [...(years.get(year) ?? []), result]);
  }
  return [...years].sort(([a], [b]) => b - a);
}

/** Hears about address changes that fire no event, such as a link to /blog. */
function AddressWatch() {
  const params = useSearchParams();
  useEffect(followAddress, [params]);
  return null;
}

/**
 * The Journal, given its articles newest first. The first has the opening to
 * itself, and the rest are a ledger by year beneath it. As soon as anything is
 * filtered the opening steps aside, so what was asked for is the first thing
 * under the controls.
 */
export function BlogIndex({ posts }: { posts: JournalEntry[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const filtersRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const query = useJournalQuery();
  const texts = useArticleTexts();
  const hash = useJournalCategory();
  const lenis = useLenis();
  useReveals(rootRef);

  const [newest] = posts;
  const categories = useMemo(() => categoriesOf(posts), [posts]);

  // A hash can say anything. Only a category filters.
  const category = categories.find(({ slug }) => slug === hash);
  // Nothing is searched until there is something to search.
  const term = texts ? query.trim() : '';
  const filtering = Boolean(category || term);

  const found = useMemo(
    () => searchPosts(posts, term, texts ?? {}),
    [posts, term, texts],
  );
  const results = found.filter(inCategory(category?.slug ?? ''));
  const listed = filtering
    ? results
    : results.filter(({ post }) => post !== newest);
  const filterKey = `${category?.slug ?? ''}/${results.map(({ post }) => post.slug).join()}`;

  useEffect(() => forgetJournalFilters, []);

  // A shared address can arrive with its search already in it, before anyone has
  // touched the field.
  useEffect(() => {
    if (query) fetchArticleTexts();
  }, [query]);

  // Tells the phone's search row when there is nothing left under it to search.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const observer = new IntersectionObserver(
      ([entry]) =>
        setListPassed(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { rootMargin: '-140px 0px 0px' },
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  // On a phone the categories are a strip, and a link can arrive on one that is
  // off the end of it.
  useEffect(() => {
    const strip = filtersRef.current;
    const pressed = strip?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!strip || !pressed) return;

    strip.scrollTo({
      left: pressed.offsetLeft - (strip.clientWidth - pressed.offsetWidth) / 2,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }, [category]);

  // The search field stays in the header all the way down the list, so whoever
  // uses it may be a long way below the part that changes.
  useEffect(() => {
    const list = resultsRef.current;
    if (!term || !list) return;

    const top = list.getBoundingClientRect().top;
    if (top >= 0 && top < window.innerHeight * 0.6) return;

    const target = Math.max(0, top + window.scrollY - window.innerHeight * 0.3);
    if (lenis) lenis.scrollTo(target);
    else window.scrollTo(0, target);
  }, [term, lenis]);

  // The list closes up around what is left.
  const settled = useRef(filterKey);
  useGSAP(
    () => {
      if (settled.current === filterKey) return;
      settled.current = filterKey;
      if (prefersReducedMotion()) return;

      gsap.fromTo(
        '[data-result]',
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.04,
          overwrite: true,
          clearProps: 'transform,opacity',
        },
      );
    },
    { scope: resultsRef, dependencies: [filterKey] },
  );

  return (
    <main id="main" className="bg-mount text-ink">
      <Suspense fallback={null}>
        <AddressWatch />
      </Suspense>

      <div ref={rootRef} className="shell pt-44 pb-24 lg:pb-36">
        <div className="grid gap-x-12 gap-y-5 lg:grid-cols-12 lg:items-end">
          <h1
            data-reveal="lines"
            data-intro
            className="text-display-lg motion-safe:opacity-0 lg:col-span-5"
          >
            Journal
          </h1>
          <p
            data-reveal="rise"
            data-intro
            className="prose-brand max-w-[40ch] motion-safe:opacity-0 lg:col-span-7 lg:pb-2"
          >
            Lectures, research and teaching from Dr.&nbsp;Christeen Youssef’s work
            in dermatology, newest first.
          </p>
        </div>

        {/* ---------------- Filters ---------------- */}
        <div
          data-reveal="rise"
          data-intro
          className="mt-10 flex flex-col gap-4 motion-safe:opacity-0 lg:mt-14 xl:flex-row xl:items-center xl:justify-between xl:gap-10"
        >
          <div
            ref={filtersRef}
            role="group"
            aria-label="Filter by category"
            className="relative -mx-5 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 xl:shrink-0"
          >
            <FilterButton
              label="All"
              count={found.length}
              pressed={!category}
              onClick={() => setJournalCategory('')}
            />
            {categories.map(({ slug, label }) => (
              <FilterButton
                key={slug}
                label={label}
                count={found.filter(inCategory(slug)).length}
                pressed={category?.slug === slug}
                onClick={() =>
                  setJournalCategory(category?.slug === slug ? '' : slug)
                }
              />
            ))}
          </div>

          <p
            role="status"
            className="text-[0.9375rem] wrap-anywhere text-dusk xl:text-right"
          >
            {results.length} {results.length === 1 ? 'article' : 'articles'}
            {category && ` in ${category.label}`}
            {term && (
              <>
                {' '}
                matching <span className="text-ink">“{term}”</span>
              </>
            )}
          </p>
        </div>

        <div ref={resultsRef} className="mt-8 lg:mt-10">
          {/* Hidden rather than removed, so its arrival is not lost to someone
              who lands on a filtered address and clears it. */}
          <article
            data-result
            hidden={filtering}
            className={cn(
              'group relative gap-x-12 gap-y-7 lg:grid-cols-12 lg:items-end',
              !filtering && 'grid',
            )}
          >
            <PostPhoto
              post={newest}
              decorative
              sizes="(min-width: 1024px) 57vw, 100vw"
              className="lg:order-last lg:col-span-7"
            />
            {/* The words rise and the link stays still: it is stretched over the
                whole entry, and a moving box around it would shrink it to the
                words, which browsers count as the page shifting. */}
            <div className="lg:col-span-5 lg:pb-2">
              <h2 className="text-display-sm">
                <TransitionLink
                  href={`/blog/${newest.slug}`}
                  className="transition-colors duration-300 group-hover:text-eosin-deep after:absolute after:inset-0"
                >
                  <span
                    data-reveal="rise"
                    data-intro
                    className="block motion-safe:opacity-0"
                  >
                    <PostTitle>{newest.title}</PostTitle>
                  </span>
                </TransitionLink>
              </h2>
              <div
                data-reveal="rise"
                data-intro
                className="mt-5 motion-safe:opacity-0"
              >
                <p className="prose-brand max-w-[46ch]">
                  {unbroken(newest.excerpt)}
                </p>
                <PostMeta post={newest} className="mt-5" />
              </div>
            </div>
          </article>

          {/* ---------------- By year ---------------- */}
          <div className={cn(!filtering && 'mt-20 lg:mt-32')}>
            {byYear(listed).map(([year, entries]) => (
              <section
                key={year}
                aria-labelledby={`year-${year}`}
                className="grid gap-x-12 pt-10 first:pt-0 lg:grid-cols-12 lg:pt-20 lg:first:pt-0"
              >
                <h2
                  id={`year-${year}`}
                  className="pb-5 text-display-sm lg:sticky lg:top-24 lg:col-span-3 lg:self-start lg:pt-5 lg:pb-0 lg:text-display-md"
                >
                  {year}
                </h2>
                <ul className="lg:col-span-9">
                  {entries.map(({ post, extract }) => (
                    <li key={post.slug} data-result>
                      <div data-reveal="rise">
                        <PostRow post={post} extract={extract} summary />
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          {results.length === 0 && (
            <Empty
              term={term}
              category={category?.label}
              elsewhere={found.length}
            />
          )}
        </div>
      </div>

      <BookingBand />
    </main>
  );
}

function FilterButton({
  label,
  count,
  pressed,
  onClick,
}: {
  label: string;
  count: number;
  pressed: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        'flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-5 font-body text-[0.975rem] font-medium transition-colors duration-300',
        pressed
          ? 'border-ink bg-ink text-mount'
          : 'border-ink/25 text-ink hover:border-ink',
      )}
    >
      {label}{' '}
      <span
        className={cn(
          'font-normal tabular-nums',
          pressed ? 'text-mount/70' : 'text-dusk',
        )}
      >
        {count}
      </span>
    </button>
  );
}

const TEXT_BUTTON =
  'min-h-11 cursor-pointer font-medium text-eosin-deep underline decoration-eosin/40 underline-offset-[0.35em] transition-colors duration-300 hover:decoration-eosin';

function Empty({
  term,
  category,
  elsewhere,
}: {
  term: string;
  category?: string;
  /** How many the search finds with the category taken off. */
  elsewhere: number;
}) {
  return (
    <div data-result className="max-w-[44rem] border-t border-ink/15 py-12 lg:py-16">
      <h2 className="text-display-sm wrap-anywhere">
        No article {category && `in ${category} `}mentions “{term}”
      </h2>
      <p className="prose-brand mt-4 max-w-[52ch]">
        {elsewhere > 0
          ? 'It does come up in other categories.'
          : 'The search looks through titles, dates and the full text. A shorter word, or the name of a condition or a conference, may find it.'}
      </p>
      <div className="mt-6 flex flex-wrap gap-x-8 gap-y-1 text-[1.0625rem]">
        {elsewhere > 0 && (
          <button
            type="button"
            onClick={() => setJournalCategory('')}
            className={TEXT_BUTTON}
          >
            Look in every category
          </button>
        )}
        <button
          type="button"
          onClick={clearJournalFilters}
          className={TEXT_BUTTON}
        >
          Show every article
        </button>
      </div>
    </div>
  );
}
