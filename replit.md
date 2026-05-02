# HomeVista

## Overview

HomeVista is a full-stack Indian real estate portal inspired by Housing.com. Built as a pnpm monorepo with a React + Vite frontend and an Express 5 API backend.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React 19 + Vite + Tailwind CSS + shadcn/ui + Wouter routing
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec → React Query hooks)
- **Build**: esbuild (CJS bundle for API server)
- **State / themes**: TanStack Query, next-themes (dark mode)
- **Charts**: Recharts (price trends)

## Artifacts

- **HomeVista frontend** (`artifacts/homevista`) — React + Vite app served at `/`
- **API Server** (`artifacts/api-server`) — Express 5 REST API served at `/api`

## Pages

- `/` — Homepage: hero search, trending projects, featured properties, top cities, price trends, featured developers
- `/properties` — Browse all listings with sidebar filters (city, BHK, price, type, verified, furnishing)
- `/properties/:id` — Property detail: image gallery, specs, amenities, EMI calculator, contact
- `/post-property` — Multi-step form to post a new listing

## API Endpoints

- `GET /api/properties` — List with filters (city, type, bhk, minPrice, maxPrice, verified, forRent, page, limit)
- `GET /api/properties/summary` — Aggregate stats
- `GET /api/properties/:id` — Property detail
- `POST /api/properties` — Create listing
- `GET /api/cities` — Top cities
- `GET /api/projects/trending` — Trending projects
- `GET /api/developers/featured` — Featured developers
- `GET /api/price-trends` — Price trend data (filterable by city)
- `POST /api/ai/recommend` — AI-powered property recommendations (OpenAI gpt-5.4); accepts city, forRent, budget, bhk, lifestyle[] and returns top-5 ranked properties with match scores and personalised explanations

## AI Features

- **AI Property Advisor** (`artifacts/homevista/src/components/ai-advisor.tsx`) — interactive form on the homepage; user picks city/budget/BHK/lifestyle tags, calls `POST /api/ai/recommend`, displays top-5 properties with AI match scores (0-100) and personalised "why it fits" explanations
- Uses Replit AI Integrations (OpenAI) — no API key required, billed to credits
- Integration libs: `lib/integrations-openai-ai-server` (server client + batch utilities), `lib/integrations-openai-ai-react` (voice hooks — not yet used)
- Env vars auto-set: `AI_INTEGRATIONS_OPENAI_BASE_URL`, `AI_INTEGRATIONS_OPENAI_API_KEY`
- After codegen, `lib/api-zod/src/index.ts` must export only `./generated/api` (not `./generated/api.schemas` — that file doesn't exist in this project's orval config)

## Database Tables

- `properties` — 22 seeded listings across 6 Indian cities (Bengaluru, Mumbai, Pune, Hyderabad, Chennai, Delhi NCR)
- `cities` — 6 top cities (Bengaluru, Mumbai, Pune, Hyderabad, Chennai, Delhi NCR)
- `projects` — 6 trending developer projects
- `developers` — 6 featured developers (Sobha, DLF, Godrej, Prestige, Brigade, Lodha)
- `price_trends` — Monthly price per sqft data for Bengaluru, Mumbai, Pune
- `subscriptions` — User subscription records (plan: free/pro/premium, status, expiry)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec (note: after codegen, manually set `lib/api-zod/src/index.ts` to `export * from "./generated/api";` to avoid duplicate exports)
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)

## Authentication

- **Provider**: Replit-managed Clerk (whitelabel)
- **Packages**: `@clerk/react` + `@clerk/themes` (frontend), `@clerk/express` + `http-proxy-middleware` (backend)
- **Proxy middleware**: `artifacts/api-server/src/middlewares/clerkProxyMiddleware.ts` — proxies at `/api/__clerk`, active in production only
- **ClerkProvider**: wraps the app in `App.tsx` with `shadcn` theme, HomeVista branding, blue color variables
- **Routes**: `/sign-in/*?` and `/sign-up/*?` — custom branded sign-in/sign-up pages
- **Navbar**: shows user avatar + dropdown (My Listings, Saved Properties, Sign Out) when signed in; "Sign In" button when signed out
- **Dev fix**: `clerk.browser.js` (v6.7.9) is copied to `public/` and served locally to avoid CDN blocks. It is passed via `__internal_clerkJSUrl` prop (the correct internal prop that `@clerk/react` reads — `clerkJSUrl` is silently ignored). The Clerk FAPI (`vocal-tiger-60.clerk.accounts.dev`) takes ~1.2s to respond from the Replit environment.
- **Loading state**: `ClerkLoading`/`ClerkLoaded` wrappers show an animated skeleton card on `/sign-in` and `/sign-up` while Clerk initializes, so the page never appears blank.
- **Logo**: `artifacts/homevista/public/logo.svg` — branded SVG used in Clerk sign-in/sign-up cards

## Brand

- Primary color: `#0066FF` (electric blue)
- Dark mode: fully supported via next-themes
- Indian price formatting: ₹L and ₹Cr notation
