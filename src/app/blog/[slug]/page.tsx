import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArticleBody, Inline } from '@/components/blog/article-body';
import { ArticleHero } from '@/components/blog/article-hero';
import { ArticleStats } from '@/components/blog/article-stats';
import { ArticleToc } from '@/components/blog/article-toc';
import { PostRow } from '@/components/blog/post-row';
import { Reveals } from '@/components/motion/reveals';
import { JsonLd } from '@/components/seo/json-ld';
import { BookingBand } from '@/components/sections/booking-band';
import { CtaPill } from '@/components/ui/cta-pill';
import { TransitionLink } from '@/components/ui/transition-link';
import { blogPosts, journalPosts, studies } from '@/data/blog';
import { profile } from '@/data/profile';
import { findTreatment, treatments, type Treatment } from '@/data/treatments';
import { categoryLabel, parseArticle, tableOfContents } from '@/lib/blog-content';
import { byNewest, isoBlogDate } from '@/lib/blog-date';
import { heroAlt } from '@/lib/blog-image';
import { DOCTOR_ID } from '@/lib/structured-data';
import { SITE_URL } from '@/lib/site';
import type { BlogPost } from '@/types';

type Params = { params: Promise<{ slug: string }> };

/** Shorter than this and a list of contents is longer than the reading. */
const CONTENTS_FROM = 3;
const RELATED_COUNT = 3;

/** About as much as a search result shows, ending on a whole word. */
function forSearch(text: string, limit = 158) {
  if (text.length <= limit) return text;
  return `${text.slice(0, text.lastIndexOf(' ', limit - 1)).replace(/[\s,;:.]+$/, '')}…`;
}

const findPost = (slug: string) => blogPosts.find((post) => post.slug === slug);

// Every post is known at build time, so all of them prerender.
export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = findPost(slug);
  if (!post) return {};

  const { title } = post;
  const description = forSearch(post.excerpt);
  const images = [
    {
      url: post.image.src,
      width: post.image.width,
      height: post.image.height,
      alt: heroAlt(post),
    },
  ];

  return {
    title: post.searchTitle ?? title,
    description,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      type: 'article',
      siteName: profile.name,
      locale: 'en_AE',
      url: `/blog/${slug}`,
      publishedTime: isoBlogDate(post.date),
      section: categoryLabel(post.category),
      title,
      description,
      images,
    },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}

function articleJsonLd(post: BlogPost) {
  const url = `${SITE_URL}/blog/${post.slug}`;
  // Described in full by the graph in the root layout. The name is repeated for
  // readers of this block that do not follow the reference.
  const person = {
    '@type': 'Person',
    '@id': DOCTOR_ID,
    name: profile.name,
    url: `${SITE_URL}/about-me`,
  };

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    url,
    headline: post.title,
    description: post.excerpt,
    image: [new URL(post.image.src, SITE_URL).href],
    datePublished: isoBlogDate(post.date),
    articleSection: categoryLabel(post.category),
    inLanguage: 'en',
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    author: person,
    publisher: person,
  };
}

/** Which treatment an article is about. `reading` in treatments.ts says most of it. */
const ALSO_ABOUT: Record<string, string> = {
  'sabah-al-emarat-revolutionary-scarfree': 'regenerative',
};

const treatmentFor = (slug: string) =>
  treatments.find((treatment) => treatment.reading?.includes(slug)) ??
  findTreatment(ALSO_ABOUT[slug]);

/** The same kind of article first, then the newest. */
function relatedTo(post: BlogPost) {
  const others = [...journalPosts]
    .sort(byNewest)
    .filter(({ slug }) => slug !== post.slug);

  return [
    ...others.filter(({ category }) => category === post.category),
    ...others.filter(({ category }) => category !== post.category),
  ].slice(0, RELATED_COUNT);
}

/** From what she wrote about a subject to what the clinic does about it. */
function TreatmentLink({ treatment }: { treatment: Treatment }) {
  return (
    <>
      What Dr. Christeen offers for this:{' '}
      <TransitionLink
        href={`/treatments#${treatment.slug}`}
        className="font-medium text-eosin-deep underline decoration-eosin/40 underline-offset-[0.3em] transition-colors duration-300 hover:decoration-eosin"
      >
        {treatment.name}
      </TransitionLink>
    </>
  );
}

export default async function ArticlePage({ params }: Params) {
  const { slug } = await params;
  const post = findPost(slug);
  if (!post) notFound();

  const sections = parseArticle(post.content ?? post.excerpt);
  const contents = tableOfContents(sections);
  const treatment = treatmentFor(slug);
  const study = studies[slug];

  // A single paragraph is not a page of reading. It sits with the title.
  const [only] = sections.length === 1 && !contents.length ? sections[0].blocks : [];
  const note = only?.kind === 'paragraph' ? only.text : null;

  return (
    <main id="main" className="bg-mount text-ink">
      <JsonLd data={articleJsonLd(post)} />

      <Reveals>
        <article>
          <ArticleHero post={post}>
            {note && (
              <>
                <p className="mt-8 max-w-[36rem] text-[1.25rem]/[1.55] text-ink">
                  <Inline text={note} />
                </p>
                {treatment && (
                  <p className="mt-6 text-[1.0625rem]/[1.6]">
                    <TreatmentLink treatment={treatment} />
                  </p>
                )}
              </>
            )}
          </ArticleHero>

          {post.stats && study && <ArticleStats stats={post.stats} study={study} />}

          {!note && (
            <div className="shell grid gap-x-12 pt-14 lg:grid-cols-12 lg:pt-24">
              {contents.length >= CONTENTS_FROM && <ArticleToc items={contents} />}
              <div className="min-w-0 lg:col-span-9 lg:col-start-4">
                <ArticleBody sections={sections} figures={post.figures} />

                {treatment && (
                  <p className="mt-14 max-w-[34.5rem] border-t border-ink/15 pt-6 text-[1.0625rem]/[1.6] lg:mt-20">
                    <TreatmentLink treatment={treatment} />
                  </p>
                )}
              </div>
            </div>
          )}
        </article>

        <section
          aria-labelledby="related-title"
          className="shell grid gap-x-12 gap-y-8 py-24 lg:grid-cols-12 lg:py-36"
        >
          <h2
            id="related-title"
            data-reveal="lines"
            className="max-w-[10ch] text-display-sm lg:col-span-3"
          >
            More from the Journal
          </h2>
          <div className="lg:col-span-9">
            <ul>
              {relatedTo(post).map((entry) => (
                <li key={entry.slug} data-reveal="rise">
                  <PostRow post={entry} />
                </li>
              ))}
            </ul>
            <div data-reveal="rise" className="border-t border-ink/15 pt-8">
              <CtaPill href="/blog" label="All articles" variant="quiet" />
            </div>
          </div>
        </section>
      </Reveals>

      <BookingBand
        treatment={treatment?.slug}
        body={
          treatment &&
          `It is where the plan is made. The booking form will open with “${treatment.name}” already chosen.`
        }
      />
    </main>
  );
}
