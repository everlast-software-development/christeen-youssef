import type { Metadata, Viewport } from 'next';
import { Hanken_Grotesk, Ysabeau } from 'next/font/google';
import './globals.css';
import { SmoothScroll } from '@/components/providers/smooth-scroll';
import { SiteHeader } from '@/components/layout/site-header';
import { Footer } from '@/components/ui/footer-section';
import { profile } from '@/data/profile';
import { BROWSER_COLOR, SITE_NAME, SITE_URL } from '@/lib/site';
import { siteStructuredData } from '@/lib/structured-data';
import { JsonLd } from '@/components/seo/json-ld';
import { PageTransition } from '@/components/providers/page-transition';

// Display. Garamond's skeleton with the serifs taken off: what is left when you
// look under the surface of a classical letter, which is the point.
const ysabeau = Ysabeau({
  subsets: ['latin'],
  variable: '--font-ysabeau',
  display: 'swap',
});

// Body and interface.
const hanken = Hanken_Grotesk({
  subsets: ['latin'],
  variable: '--font-hanken',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME}, dermatologist in Abu Dhabi`,
    template: `%s | ${SITE_NAME}`,
  },
  description: profile.summary,
  authors: [{ name: SITE_NAME }],
  // Resolved against the page being rendered, so every page names itself without
  // its query string: /reach-me?treatment=acne is /reach-me.
  alternates: { canonical: './' },
  // No title or description here. Next fills them from the page's own, where a
  // value set at the root would put the home page's name on every shared link.
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_AE',
    url: './',
  },
  twitter: { card: 'summary_large_image' },
  // Indexing is the default. Saying so here would contradict the noindex that
  // Next puts on a 404.
  robots: { 'max-image-preview': 'large' },
  // iOS turns dates and addresses into links of its own, over the ones here.
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  themeColor: BROWSER_COLOR,
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // Lenis stamps `lenis lenis-smooth` onto <html> as soon as it mounts, so the
    // class list legitimately differs from the server render on the first pass.
    <html
      lang="en"
      className={`${ysabeau.variable} ${hanken.variable}`}
      suppressHydrationWarning
    >
      {/* clip, not hidden. `overflow-x: hidden` would make this a scroll
          container and break every `position: sticky` on the site: the home
          page hero, the list of treatments, the article contents and the
          clinic's details beside the booking form. `clip` creates no scroll
          container, so sticky keeps resolving against the viewport, and it does
          not establish a containing block for the fixed header either.
          A guard, not a fix: anything that overflows still wants finding. */}
      <body className="overflow-x-clip">
        {/* Asks the browser to start a refreshed page at the top, where the
            opening plays. Chrome now restores the old position regardless, and
            every page has to stand up to that.

            Handed back once the page has loaded. The setting outlives the
            refresh, and left on manual it stops the Back button returning people
            to their place on every page they visit afterwards.

            A raw inline script, not <Script beforeInteractive>: that strategy
            only queues onto self.__next_s and runs once the Next runtime picks
            it up, which is after restoration. This executes during parse. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var n=performance.getEntriesByType('navigation')[0];if(n&&n.type==='reload'&&'scrollRestoration' in history){history.scrollRestoration='manual';addEventListener('load',function(){setTimeout(function(){history.scrollRestoration='auto'})})}}catch(e){}`,
          }}
        />

        <JsonLd data={siteStructuredData} />

        {/* Entrances hide their elements in CSS so nothing flashes before the
            script takes over. With no script there is nothing to bring them
            back, so this does. The header is one of them. */}
        <noscript>
          <style>{`[data-intro],body>header{opacity:1!important;visibility:visible!important;transform:none!important}`}</style>
        </noscript>

        {/* The same on paper. Whatever has not been scrolled to is still waiting to
            arrive, and a printer does not scroll. The last two are the words in
            "What she researches", which wait cut in half. */}
        <style media="print">{`[data-reveal],.reveal-line,[data-upper]{opacity:1!important;clip-path:none!important;transform:none!important}[data-lower]{display:none!important}`}</style>

        <a
          href="#main"
          className="fixed top-4 left-4 z-[300] -translate-y-24 rounded-full bg-ink px-6 py-3 font-medium text-mount focus:translate-y-0 print:hidden"
        >
          Skip to content
        </a>

        <SmoothScroll>
          <PageTransition>
            <SiteHeader />
            {children}
            {/* Outside {children}, so it is a sibling of each page's <main>
                rather than a child of it, which is where a page's footer
                belongs: <main> is only what changes from one page to the next. */}
            <Footer />
          </PageTransition>
        </SmoothScroll>
      </body>
    </html>
  );
}
