# The Cultured Man — Bespoke Tailoring Website

Marketing website for The Cultured Man, a bespoke menswear tailoring brand.

## Tech stack

- Next.js 15 (App Router)
- React 19
- TypeScript
- Tailwind CSS 3 + shadcn/ui components
- Framer Motion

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

- `app/` — routes (App Router). Each folder is a route (`app/about` → `/about`). Old `/pages/*` URLs permanently redirect.
- `app/actions/` — server actions (AI stylist recommendations, currently mock data)
- `components/` — page sections and shared components; `components/ui/` holds shadcn/ui primitives
- `lib/` — shared utilities
- `public/images/` — site imagery

## Adding shadcn/ui components

```bash
npx shadcn@latest add [component-name]
```

Theme variables live in `app/globals.css`; Tailwind settings in `tailwind.config.ts`.
