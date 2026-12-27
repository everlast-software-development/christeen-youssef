# Dr. Christeen Youssef

The website of Dr. Christeen Youssef, a consultant dermatologist in Abu Dhabi. It says who she is, what she treats and what she researches, and it takes booking requests.

**Read [DESIGN.md](DESIGN.md) before changing anything a visitor sees.** It holds the idea behind the site (the lines skin runs in), the palette, type, motion, the voice, and a list of facts that may and may not be used. This is a doctor's site, so a wrong fact is a medical or professional claim.

## Run it

Needs Node 20.9 or later. `.node-version` pins 24.

```bash
npm install
cp .env.example .env.local   # mail settings, see "Environment variables"
npm run dev                  # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serves the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |

Everything works without `.env.local` except sending a booking request.

## Built with

| For | Uses |
| --- | --- |
| Framework | Next.js 16, App Router. It differs from earlier versions: read the guide in `node_modules/next/dist/docs/` before using an API |
| Styling | Tailwind CSS 4, configured in `src/app/globals.css` |
| Scroll animation | GSAP, always imported from `src/lib/gsap.ts` |
| Header, menu and scroll bar | Motion |
| Smooth scrolling | Lenis |
| Form | react-hook-form, checked by Zod |
| Mail | Nodemailer |
| Icons | Lucide, and inlined brand marks in `components/icons` |

## Pages

| Address | In the menu as | File |
| --- | --- | --- |
| `/` | Home | `src/app/page.tsx` |
| `/about-me` | About | `src/app/about-me/page.tsx` |
| `/treatments` | Treatments | `src/app/treatments/page.tsx` |
| `/before-and-after` | Results | `src/app/before-and-after/page.tsx` |
| `/blog`, `/blog/<slug>` | Journal | `src/app/blog/` |
| `/reach-me` | Book a consultation | `src/app/reach-me/page.tsx` |

Addresses are older than the menu labels and are kept because search engines and printed material point at them. Retired addresses redirect from `next.config.ts`.

## Where things are

```
src/
  app/            Pages, the two API routes, and the files search engines read
  components/
    about/ blog/ booking/ treatments/   Parts of one page
    sections/     Home page sections, and BookingBand, which ends most pages
    brand/        The CY mark and the field of tension lines
    motion/       How things arrive on screen
    layout/       Header, menu, scroll bar
    providers/    Smooth scrolling and the page transition
    seo/          Structured data
    ui/           Buttons, fields, links, the before-and-after slider, the footer
  data/           Everything the site says that is a fact
  lib/            Booking rules, clinic contact links, dates, GSAP setup
  assets/         Photographs
DESIGN.md         The design guide
_legacy/          The site before Next.js. Reference only, never compiled
```

`PROJECT_PLAN (1).md` describes an earlier design and no longer applies.

## Changing the content

Content lives in `src/data`. Change it there and every page that uses it, the booking form, the structured data and the emails follow.

| File | Holds |
| --- | --- |
| `profile.ts` | Her name, role, posts, and the description search engines show |
| `career.ts` | Her career, year by year |
| `about.ts` | Appointments, research, talks and teaching |
| `treatments.ts` | What she treats |
| `healing.ts` | The four stages in "How skin closes" |
| `before-after.ts` | The cases on the Results page |
| `blog.ts` | Journal articles |
| `schedule.ts` | Clinic name, address, phone, days and hours |
| `socials.ts` | Social profiles and the WhatsApp number |
| `navigation.ts` | The menu |
| `countries.ts` | Dial codes for the phone field |

The clinic's email address is in `src/lib/clinic.ts`.

### Treatments

Edit `src/data/treatments.ts`. Each entry feeds the home page list, its section on `/treatments`, a choice on the booking form and the structured data. The order in the file is the order on the page.

- `slug` is the anchor (`/treatments#acne`) and the booking link (`/reach-me?treatment=acne`). Changing one breaks links to it, so search `src` for the old slug first. `regenerative` also has its own layout, in `components/treatments/repair-section.tsx`.
- `offers` is the list of what the clinic does under that heading. Add only what the clinic confirms.
- `reading` lists journal articles by slug.

### Career years

Edit `src/data/career.ts`. The fingerprint on the home page draws one ridge for every year from 2006 to the last entry, so the years have to join up:

- `from` is the first year of an entry, and `until` is the year the next entry starts. It is not the year a post ended.
- `period` is the real dates, as shown on the page.
- For a new year, add an entry with `from: 2027, until: 2028`, or raise `until` on the last entry.

### Opening hours

Edit `src/data/schedule.ts`. The hours are there twice, as words (`hours: '11am - 6pm'`) and as numbers (`opensAt: 11, closesAt: 18`). Change both. The numbers decide the "Open now" line, the times on the booking form and what search engines are told.

`workingDays` decides which days can be booked. The site writes it as "first day to last day", so if the clinic closes in the middle of the week, `CLINIC_HOURS` in `src/lib/clinic.ts` needs changing too.

There is no list of public holidays. The clinic confirms every request by hand.

### Before and after

Edit `src/data/before-after.ts`. Cases read "Case 01" to "Case 12" because only the clinic knows what each one treated. When it says, replace `label`. Do not guess: a treatment name on a patient's photograph is a clinical claim. `view` is the alt text and says only what can be seen.

A new case needs two photographs of the same shape in `src/assets/before-after`. The two shown on the home page are chosen in `components/sections/results-section.tsx`.

### Journal articles

Add an entry to `src/data/blog.ts`, with its photographs in `src/assets/blogs` as `.webp`. Git ignores JPEGs in that folder, so one used there would work on your machine and break the deployed build. Dates are written `DD/MM/YYYY`. In `content`, a line starting `##` begins a section. The fields are described in `src/types/index.ts`. The article gets its own page, and joins the Journal and the sitemap, at the next build.

## Booking a consultation

1. The form on `/reach-me` asks what it is about, when would suit and how to reach the person. `?treatment=<slug>` arrives with that treatment chosen. What is typed is kept while the person looks at another page, in memory only, and is gone when the tab closes (`components/booking/draft.ts`).
2. Days run from tomorrow to 60 days ahead, on working days only, with one time for each hour the clinic is open. Both are optional. The rules are in `src/lib/booking.ts` and are applied by the form and again by the server.
3. The form posts to `/api/contact`, which emails the clinic. The person's address is the reply-to, so replying to that email writes to them.
4. The page then says "Booking request sent". It is a request: nothing is stored on the site or put in a calendar, and the patient gets no automatic email. The clinic contacts them to confirm. "Send another request" opens the form again with the same phone number and email.
5. If the mail cannot be sent, the form keeps what was typed and offers the same request as a WhatsApp message, with the phone number beside it.

Phone numbers are put into the form that dials from abroad before they are sent: `fullPhone` in `src/lib/booking.ts` adds the country code and drops the 0 used at home, except in the countries that keep it.

The form has a hidden field for bots. A request with anything in it is refused as if the mail had failed, so a person whose browser filled it in is offered WhatsApp.

The route refuses more than 8 requests in 10 minutes from one address, and anything over 16 KB. The count is kept in memory, so it is per server and resets on restart.

`/api/country` gives the visitor's country, to choose the dial code. It reads Cloudflare's header and asks nobody else, so without Cloudflare in front the form starts on the UAE.

## Environment variables

Copy `.env.example` to `.env.local`, or set them on the host.

| Name | Needed | For |
| --- | --- | --- |
| `EMAIL_HOST` | Yes | Mail server |
| `EMAIL_USER` | Yes | Its account, and the address requests are sent from |
| `EMAIL_PASS` | Yes | Its password |
| `EMAIL_PORT` | No | 587 if left out |
| `EMAIL_SECURE` | No | `true` for port 465 |
| `EMAIL_TLS_NAME` | No | The name on the mail server's certificate, if it is not `EMAIL_HOST` |
| `EMAIL_TO` | No | Where requests go. The clinic's address if left out |

**Without the first three, no booking request is delivered.** The form says so and offers WhatsApp, and the server log names what is missing. Send yourself a test request after every new deployment.

## Search and sharing

- Titles: a page sets a short `title` and the root layout adds "| Dr. Christeen Youssef". Canonical addresses are worked out from the page's own address.
- Link previews use the page's title and description with `src/app/opengraph-image.jpg`. Journal pages use their own photograph. Next replaces `openGraph` rather than merging it, so a page that sets its own has to give the image, the site name and the address again.
- `src/lib/structured-data.ts` describes her and the clinic to search engines, from the data files. It has no ratings or reviews and should not get any.
- `sitemap.ts`, `robots.ts` and `manifest.ts` are in `src/app`. A new page has to be added to the list in `sitemap.ts`.
- `src/app/apple-icon.png` was made from `src/app/icon.svg`, 180 pixels square with square corners. If the icon changes, make it again.
- The site's address is set once, in `src/lib/site.ts`.

## Deployment

Railway installs with `npm ci --include=dev`, builds with `npm run build` and starts with `npm start`. The build needs the development packages, which is why they are included. The reasons are in `nixpacks.toml`.

Cloudflare sits in front. `src/proxy.ts` answers vulnerability scanners with a short 404 before they reach the site: if a new address looks like one of its patterns (`/admin/`, `/backup`, anything ending `.zip`), it will be blocked.
