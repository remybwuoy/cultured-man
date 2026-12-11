# The Cultured Man — Bespoke Tailoring Website

Marketing website for The Cultured Man, a luxury menswear and bespoke tailoring brand with African influences.

## Tech stack

- Next.js 15 (App Router), React 19, TypeScript
- Tailwind CSS 3 (+ a few shadcn/ui primitives)
- GSAP + ScrollTrigger for animation, Lenis for smooth scrolling
- three.js with React Three Fiber and drei for the 3D fitting room
- Fonts: Urbanist (display) and Montserrat (body), via `next/font`

## Getting started

Requires Node.js 18.18 or later and npm.

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>.

In production, set `NEXT_PUBLIC_SITE_URL` to the live address (e.g. `https://example.com`) so links shared on social media show the right preview image.

## Scripts

| Script              | What it does                      |
| ------------------- | --------------------------------- |
| `npm run dev`       | Start the dev server              |
| `npm run build`     | Production build                  |
| `npm run start`     | Serve the production build        |
| `npm run lint`      | ESLint (Next.js core-web-vitals)  |
| `npm run typecheck` | TypeScript type check             |

## Project structure

- `app/` — routes. Each folder is a page (`app/about` → `/about`). Old `/pages/*` and `/ai-recommendation` URLs redirect (see `next.config.mjs`).
  - `/lookbook` (filter with `?category=black-tie`), `/lookbook/<look-id>` for each look
  - `/book` — booking (`?look=<look-id>` and `?type=wedding` prefill it)
  - `/search?q=…` — live search over looks and pages
- `app/actions/` — server actions (AI stylist; rule-based suggestions from the lookbook for now)
- `components/home/` — home page sections
- `components/site/` — header, footer, back-to-top button, page hero
- `components/motion/` — animation system (see below)
- `lib/looks.ts` — **the lookbook**: every outfit's name, photo, copy and search tags, plus contact details. Adding a look here adds its page.
- `lib/atelier.ts` — the made-to-measure steps and the appointment types offered on `/book`
- `lib/search.ts` — the search index: ranking, synonyms ("gray" → grey, "office" → corporate) and the list of searchable pages
- `public/images/brand/` — optimised site imagery (WebP)
- `design/original-mockup.jpg` — the original full-page design mockup (not served)

## Light and dark mode

Dark mode follows the visitor's system setting until they use the toggle in the header; the choice is then
remembered. Brand colours (`ink`, `paper`, `stone`, `mute`…) are CSS variables in `app/globals.css` that `.dark`
swaps, so most components need nothing extra. Two conventions:

- `on-dark` on a panel that is dark by design (footer, menu, booking tag) keeps it dark in dark mode.
- Shadows over photographs use `noir` (always near-black) rather than `ink`, which turns light in dark mode.

## Animation system

Declarative, so most pages need no animation code:

- `data-reveal="up" | "fade" | "lines" | "clip" | "stagger"` on any element animates it into view
  (`components/motion/reveal-controller.tsx`). For `lines`, wrap each line as `<span class="mask"><span>…</span></span>`.
- `data-parallax="0.1"` drifts an element against the scroll.
- `data-cursor-label="View"` shows a label beside the cursor (a golden needle trailing a thread, `cursor.tsx`).
- `<PillButton magnetic arrow />` — pill button with rolling label and magnetic pull.
- `<FloatingField items={…} />` with the tailoring SVGs in `tailor-objects.tsx` (buttons, needle, tape, scissors…).
- Page transitions are an ink curtain (`page-transition.tsx`); internal links get it automatically.
- Every page open shows a preloader in that curtain (`preloader.tsx`): a tape measure and counter that follow real
  loading (fonts, page load, the new page's on-screen images). It takes at least 1.4s on a full load and 1.1s from a
  click when moving between pages, and never holds the page for more than 5s.
- Links don't prefetch when they scroll into view (`prefetch={false}`); `page-transition.tsx` prefetches a page when
  the visitor hovers, focuses or touches its link. Keep `prefetch={false}` on new `<Link>`s.
- Kept out of the shared bundle: the search engine and looks index load when search is about to open
  (`header.tsx`), and the cursor code only loads for a mouse (`lazy-cursor.tsx`). Site-wide constants live in
  `lib/site.ts` so the header and footer don't import the looks data.

Everything respects `prefers-reduced-motion`, and an inline script in `app/layout.tsx` makes sure content is
never left hidden if JavaScript is slow or fails.

## Virtual fitting room

The AI stylist page opens with a 3D fitting room (`components/fitting-room/`): a faceless matte
black display mannequin (egg head, sculpted body) on a square metal plate, female or male, dressed
in a top and a skirt (female) or trousers (male). Each garment's
length, fit, sleeves and colour can be changed, and the figure turns by dragging or with the
Front, Side and Back buttons. "Book this look" opens `/book` with the outfit as a note.

- `lib/fitting-room.ts` holds the options (lengths, fits, colours) and the outfit summary; add a
  colour to `palette` or an option to a list there.
- `geometry.ts` builds the bodies and clothes in code as surfaces of revolution, so every option
  is a number and changes animate. There are no 3D model files yet. Real ones (`.glb`) can later
  replace the generated shapes in `stage.tsx`.
- `stage.tsx` is the three.js scene (React Three Fiber). It is only downloaded when the fitting
  room nears the screen, and stops animating while it is off screen.

## Booking and forms

The booking page connects to whichever calendar the atelier uses, set entirely by environment variables
(see `.env.example`):

- **Google Calendar**: live free times from the calendar; bookings become events with an invitation to the client
- **Calendly** or a **Google booking page**: embedded in the form
- **Email** (default): the request opens in the visitor's email app

Setup for each is in [docs/booking.md](docs/booking.md); opening hours and appointment lengths are in `lib/atelier.ts`.
The code lives in `lib/booking/`, `app/actions/booking-actions.ts`, `app/api/booking/google/` and `components/booking/`.

The contact form opens the visitor's email app with the message written out. The AI stylist is rule-based
(`app/actions/stylist-actions.ts`) until a real service is connected.
