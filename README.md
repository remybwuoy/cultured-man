# The Cultured Man — Bespoke Tailoring Website

Marketing website for The Cultured Man, a luxury menswear and bespoke tailoring brand with African influences.

## Tech stack

- Next.js 15 (App Router), React 19, TypeScript
- Tailwind CSS 3 (+ a few shadcn/ui primitives)
- GSAP + ScrollTrigger for animation, Lenis for smooth scrolling
- Fonts: Urbanist (display) and Montserrat (body), via `next/font`

## Getting started

Requires Node.js 18.18 or later and npm.

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>.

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
- `app/actions/` — server actions (AI stylist; rule-based suggestions from the lookbook for now)
- `components/home/` — home page sections
- `components/site/` — header, footer, page hero
- `components/motion/` — animation system (see below)
- `lib/looks.ts` — **the lookbook**: every outfit's name, photo and copy, plus contact details. Edit content here.
- `public/images/brand/` — optimised site imagery (WebP)
- `design/original-mockup.jpg` — the original full-page design mockup (not served)

## Animation system

Declarative, so most pages need no animation code:

- `data-reveal="up" | "fade" | "lines" | "clip" | "stagger"` on any element animates it into view
  (`components/motion/reveal-controller.tsx`). For `lines`, wrap each line as `<span class="mask"><span>…</span></span>`.
- `data-parallax="0.1"` drifts an element against the scroll.
- `data-cursor-label="View"` shows a labelled cursor bubble over an element.
- `<PillButton magnetic arrow />` — pill button with rolling label and magnetic pull.
- `<FloatingField items={…} />` with the tailoring SVGs in `tailor-objects.tsx` (buttons, needle, tape, scissors…).
- Page transitions are an ink curtain (`page-transition.tsx`); internal links get it automatically.

Everything respects `prefers-reduced-motion`, and an inline script in `app/layout.tsx` makes sure content is
never left hidden if JavaScript is slow or fails.
