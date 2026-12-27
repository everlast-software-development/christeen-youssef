# Design guide: Dr. Christeen Youssef

## The idea

**Lines of least tension.** Skin has a grain. Surgeons call the directions it runs in Langer's lines, or tension lines, and a cut made along them closes with a finer scar. Dr. Christeen's research is about how skin closes, so the site is built out of those lines.

They appear in three forms:

| Form | Where | What it says |
| --- | --- | --- |
| Lines parting around her | Home hero | Her subject, and her in the middle of it |
| The fibres in a cut, healing in four stages | Home, "How skin closes" | What she researches |
| A fingerprint, one ridge per year since 2006 | Home, "One ridge for every year" | How long she has done it |

These three are the loud moments. Everything around them stays quiet: plain grounds, large type, real photographs, a lot of space. Do not add a fourth.

### The healing drawing

"How skin closes" is skin in cross section, in the colours of a stained slide, drawn by `components/healing/skin-shader.ts` from one number, 0 (intact) to 4 (a scar a year on). Scrolling moves the number, the clock and the labels follow it, and a loupe follows the mouse.

- It is a medical drawing. What it shows at each stage, the times and the labels in `data/healing.ts` have to agree with each other and be approved by Dr. Christeen.
- The ground is `mount` and the header stays light over it. The tissue is drawn only in palette colours, plus one let-down violet for the epidermis.
- With reduced motion, without WebGL 2, or on a screen under 600px tall, the section is a list with four stills, `assets/healing/stage-1.webp` to `stage-4.webp`. They are renders of the same shader: if the drawing changes, render them again.
- Its two layouts have their own Tailwind variants, `live:` and `still:`, defined in `globals.css`. Turning a phone or tablet keeps the reader at the same stage (`components/healing/use-held-place.ts`).

## Colour

The palette is the haematoxylin and eosin stain, the one skin is looked at through under a microscope. All tokens are in `src/app/globals.css` and usable as Tailwind colours.

| Token | Hex | Use |
| --- | --- | --- |
| `ink` | #25122f | Text; dark sections |
| `ink-soft` | #46324f | Secondary headings |
| `ink-raised` | #341d40 | Surfaces on ink |
| `dusk` | #6d5a76 | Body copy on light |
| `eosin` | #e0507a | Marks, lines, fills. Never small text |
| `eosin-deep` | #b02a58 | Small coloured text and links on light |
| `eosin-light` | #f6a3b8 | Small coloured text on ink |
| `rose` | #efb3c0 | A whole field of colour |
| `rose-soft` | #f9e4e8 | A quieter field |
| `mount` | #fcf9fb | The page |
| `mount-deep` | #f3ecf1 | Insets on the page |

- Body text on ink: `text-mount/85`; secondary `text-mount/65`, no lower.
- Hairlines: `border-ink/15` on light, `border-mount/15` on ink.
- No gradients as decoration, no blurred glows, no drop shadows on cards.
- There is no gold and no cream. They belong to the previous identity.

## Type

- **Ysabeau** (`font-display`), weight 400. All headings get it by default. Sizes: `text-display-lg`, `-md`, `-sm`, `-xs`, which carry their own line height.
- **Hanken Grotesk** (`font-body`), for everything else. Body copy is `prose-brand` (17px, dusk). Nothing below 15px except legal lines at 14px.
- Sentence case everywhere, including buttons and navigation. No tracked-out capitals.
- No small label above a heading. If a heading needs a label to make sense, rewrite the heading.
- No rule under a heading. No 01/02/03 unless the order is information.

## Layout

- `shell` is the page measure and gutter. Every section uses it, so left edges line up down the whole page.
- Sections breathe: `py-24 lg:py-36` is the normal pace.
- Asymmetric two-column grids and left-aligned text. Centre almost nothing.
- Prefer a ruled list to a grid of cards.
- Corners: pictures `rounded-2xl` or square to the edge of the screen; controls are pills.
- Every page's `<main>` has `id="main"`. The fixed header is about 6.5rem tall; page openings start at `pt-36 lg:pt-44`.
- Mark a section `data-header-surface="dark"` when it is ink, and `"rose"` when it is `bg-rose`, so the header recolours over it.

## Motion

One gesture: **things part from a horizontal seam, and close again.** The page transition, button fills and image reveals all do it.

- `useReveals(ref)` from `components/motion/use-reveals` (or `<Reveals>` in a server component) handles arrivals. Mark elements:
  - `data-reveal="lines"` for a heading
  - `data-reveal="rise"` for copy, lists and controls
  - `data-reveal="part"` for a picture. Put it on the clipping wrapper around the image.
  - Above the fold, also add `data-intro` and `motion-safe:opacity-0`, so nothing flashes before hydration.
- Anything beyond that must be tied to scroll or to a direct action by the reader. Nothing loops for decoration.
- Easing: `ease-brand` for arrivals, `ease-part` for opening and closing.
- Reduced motion is not optional. `useReveals` handles itself. Any other GSAP goes behind `prefersReducedMotion()` or `gsap.matchMedia` with `MOTION_OK`. The page must be complete and readable with no motion at all.
- GSAP: import from `@/lib/gsap` only. If an element starts hidden in CSS, use `fromTo`, never `from`. Selectors inside `useGSAP({ scope })` are scoped; use `document.querySelector` to reach outside.
- Never animate `width`, `height`, `top` or `left`.

## Shared parts

| Part | Import | Notes |
| --- | --- | --- |
| `CtaPill` | `ui/cta-pill` | `href, label, variant: 'solid' \| 'quiet', onDark` |
| `CtaSubmit` | `ui/cta-pill` | The same button for forms: `label, pendingLabel, pending` |
| `TransitionLink` | `ui/transition-link` | Every internal link |
| `BookingBand` | `sections/booking-band` | How every page ends, except booking. `title, body, treatment` |
| `TensionField` | `brand/tension-field` | The line field. Parent must be `relative`. Already on every page through `BookingBand` |
| `BrandMark`, `BrandLockup` | `brand/brand-mark` | Colour from `currentColor` |
| `ClinicStatus` | `ui/clinic-status` | "Open now, until 6pm", live |
| `CompareSlider` | `ui/compare-slider` | Before and after |

Data: `data/treatments.ts` (what she treats, and `bookingHref(slug)`), `data/career.ts`, `data/profile.ts`, `data/healing.ts`, `data/about.ts`, `data/blog.ts`, `data/schedule.ts`. Contact links and hours come from `lib/clinic.ts`. Do not retype a phone number, an address or an opening hour.

## Words

Write as a calm, exact person would say it to a patient in the room.

- Plain verbs, short sentences, active voice. Say what a thing is before saying why it is good.
- Never: journey, transform, unlock, elevate, radiance, cutting-edge, state-of-the-art, world-class, premier, passion, bespoke, landmark.
- Not "X, not Y" constructions, and no three-part lists for rhythm.
- Use commas, colons and full stops. No em dashes in interface copy.
- UK spelling. She is "Dr. Christeen" in running text, "Dr. Christeen Youssef" the first time.
- One action, one name: **Book a consultation**. On the form the button is **Send booking request** and success is **Booking request sent**.
- Errors say what happened and what to do next. They do not apologise.

## Facts

This is a doctor's site. A wrong fact here is a medical or professional claim.

- Practising in the UAE since **2006**. Never "12+ years", "over a decade" or a count that goes stale.
- Founder and Medical Director, Everlast Wellness Medical Center, since 2015. Medical Director, Everlast Academy, since 2018. Associate Professor of Dermatology, Zagazig University, since 2015.
- Best Abstract Award, EVSS (Emirates Vascular Surgery Society) 2025, for a case using stromal vascular fraction in a diabetic foot ulcer.
- Lectured at the 44th ISDS Annual Meeting, Abu Dhabi, October 2025. Presented at EWMA 2026. Took part in TERMIS-EU 2026.
- Signed research agreements with the German University (3 February 2026) and the American Board of Education (9 February 2026).
- Do not use: patient counts, procedure counts, award counts, Harvard. Add one back only once the clinic has supplied it for this site.
- Do not promise results. Do not name the treatment shown in a before-and-after case; they are labelled "Case 01" to "Case 12" until the clinic names them.
- Do not write testimonials or feature the existing ones.
