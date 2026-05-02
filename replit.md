# tolet.live

## Overview

tolet.live is a full-stack Indian real estate portal. Built as a pnpm monorepo with a React + Vite frontend and an Express 5 API backend.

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

- **tolet.live frontend** (`artifacts/homevista`) — React + Vite app served at `/`
- **API Server** (`artifacts/api-server`) — Express 5 REST API served at `/api`

## Pages

- `/` — Homepage: hero search, trending projects, featured properties, top cities, price trends, featured developers
- `/properties` — Browse all listings with sidebar filters (city, BHK, price, type, verified, furnishing)
- `/properties/:id` — Property detail: image gallery, specs, amenities, InstaVerify, EMI calculator, contact
- `/post-property` — Multi-step form to post a new listing

## API Endpoints

- `GET /api/properties` — List with filters (city, type, bhk, minPrice, maxPrice, verified, forRent, page, limit)
- `GET /api/properties/summary` — Aggregate stats
- `GET /api/properties/:id` — Property detail
- `POST /api/properties` — Create listing
- `GET /api/properties/:id/verification` — Get best on-site verification record for a property
- `POST /api/properties/:id/verifications` — Submit on-site verification with geo-tagged photos (requires Clerk auth)
- `GET /api/cities` — Top cities
- `GET /api/projects/trending` — Trending projects
- `GET /api/developers/featured` — Featured developers
- `GET /api/price-trends` — Price trend data (filterable by city)
- `POST /api/ai/recommend` — AI-powered property recommendations (OpenAI gpt-5.4); accepts city, forRent, budget, bhk, lifestyle[] and returns top-5 ranked properties with match scores and personalised explanations

## Peak-Hour Walk Estimator

Interactive walk-time calculator on every property detail page, placed after "Nearby Places".

**Component**: `artifacts/homevista/src/components/walk-time-calculator.tsx`

**How it works (entirely client-side, no API needed):**
- User picks a destination from the nearby-places dropdown (pre-populated from Overpass API) or enters a custom straight-line distance in km
- Logs walk conditions: number of signals/crossings (slider 0–15), crowd level (Low/Medium/Peak), obstacles (None/Some/Many)
- All calculations happen live in the browser

**Calculation formula:**
1. `straightLineMin = (distanceKm / 5) × 60` (at 5 km/h walking speed)
2. `basePeakTime = straightLineMin × cityMultiplier` (road-network detour factor)
3. `+= signals × 0.75 min` (avg ~45 s signal wait)
4. `+= basePeakTime × (crowdSurcharge + obstacleSurcharge)`
5. Output range: ×0.87–×1.14 of final time

**City road-network multipliers:**
Bengaluru 1.72 · Delhi NCR 1.78 · Mumbai 1.68 · Hyderabad 1.62 · Chennai 1.60 · Pune 1.58

**Accuracy badge (ratio = peakTime / straightLineMin):**
- 🟢 Green "Realistic" — ratio < 1.4
- 🟠 Orange "Somewhat misleading" — ratio 1.4–2.1
- 🔴 Red "Highly inaccurate" — ratio > 2.1

**NearbyPlaces refactor:** `useNearbyPlaces` is now called once in `PropertyDetail` and the result passed as props to both `<NearbyPlaces>` and `<WalkTimeCalculator>` — eliminates duplicate Overpass API calls.

**Live Weather (WeatherUnion by Zomato):**
- `GET /api/properties/:id/weather` — fetches hyperlocal weather from the nearest WeatherUnion automated station (2 km radius); requires `WEATHER_UNION_API_KEY` secret
- Returns: temperature, feels-like (heat index via Steadman formula), humidity, wind speed + compass direction, rain intensity, rain accumulation, AQI PM10/PM2.5
- Server-side: handles WeatherUnion's quirk of returning `status` as a string `"200"` not a number; treats zero values as null (stations report 0 for missing sensors)
- `walkComfortScore` (good/ok/bad) + `walkComfortLabel` derived from temp+rain+humidity
- Frontend `PropertyWeatherWidget`: skeleton loader → stat grid → walk comfort badge → rain warning banner (when raining) → WeatherUnion attribution; has manual refresh button; 3-minute stale time to limit free API quota
- Shown above Nearby Places on every property detail page

**Crowd-sourced walk reports:**
- `walk_reports` DB table stores each user's real walk time + conditions (signals, crowd level, obstacles, distance)
- `GET /api/properties/:id/walk-reports` — public endpoint; returns reports grouped by destination name with aggregated stats (avg, min, max, avgSignals, topCrowdLevel, topObstacles, accuracyScore)
- `POST /api/properties/:id/walk-reports` — requires Clerk auth; submits a new report
- `accuracyScore` (0–100): compares algorithm estimate vs crowd average; deviation × 120 points penalty
- Frontend shows "Crowd-Sourced Data" panel when verified reports exist for the selected destination, with a "% match" label comparing the algorithm to reality
- Users/agents can submit their actual walk time via an expandable inline form (pre-filled with current calculator conditions); destinations with crowd data show a green "verified" chip in the dropdown

## InstaVerify Feature

On-site GPS photo verification flow on each property detail page.

**Component**: `artifacts/homevista/src/components/insta-verify.tsx`
**Backend route**: `artifacts/api-server/src/routes/verification.ts`
**DB table**: `verifications`

**User flow** (7 steps in a full-screen modal):
1. **Landing** — explains the feature, shows existing badge if any
2. **Location Picker** — Leaflet map with draggable marker; user confirms exact property coords
3. **GPS Check** — `navigator.geolocation` with `enableHighAccuracy: true, maximumAge: 0`; blocks if user is >100m from pin; shows live distance and accuracy
4. **Camera** — `getUserMedia({ facingMode: 'environment' })`; live GPS overlay; capture up to 5 photos; blocks capture if distance >100m at moment of capture
5. **Preview** — photo grid with GPS metadata overlay; delete and add more; retry upload on error
6. **Uploading** — compresses each photo via canvas (max 1200px, 0.82 JPEG quality); uploads to Replit Object Storage via presigned URL; shows progress bar
7. **Result** — animated score ring (0–100), badge, stats (photo count, min distance, avg GPS accuracy)

**Verification Score** (server-side):
- 10 base points
- +12 per photo within 100m (max 5 photos = 60)
- +10 if all photos within 50m and ≥2 photos
- +15 if avg GPS accuracy <10m, +10 if <25m, +5 if <50m
- Max: 95 → capped at 100

**Badges**: `fully-verified` (≥80), `geo-verified` (≥60), `partially-verified` (≥40), `attempted` (<40)

**GPS spoofing hardening**: `maximumAge: 0` (no cached readings), `enableHighAccuracy: true`, GPS is re-checked before every photo capture (not just at step entry), accuracy shown to user.

**Side effect**: if score ≥ 60, the property's `verified` flag is set to `true` in the DB.

## AI Features

- **AI Property Advisor** (`artifacts/homevista/src/components/ai-advisor.tsx`) — interactive form on the homepage; user picks city/budget/BHK/lifestyle tags, calls `POST /api/ai/recommend`, displays top-5 properties with AI match scores (0-100) and personalised "why it fits" explanations
- Uses Replit AI Integrations (OpenAI) — no API key required, billed to credits
- Integration libs: `lib/integrations-openai-ai-server` (server client + batch utilities), `lib/integrations-openai-ai-react` (voice hooks — not yet used)
- Env vars auto-set: `AI_INTEGRATIONS_OPENAI_BASE_URL`, `AI_INTEGRATIONS_OPENAI_API_KEY`

## Codegen Notes

- Run: `pnpm --filter @workspace/api-spec run codegen`
- The `zod` orval output uses `mode: "single"` with a direct file target (no workspace barrel) to avoid a stale `api.schemas.ts` reference. `lib/api-zod/src/index.ts` exports only `./generated/api`.
- The `api-client-react` output uses `mode: "split"` and generates both `api.ts` + `api.schemas.ts`.

## Database Tables

- `properties` — 22 seeded listings across 6 Indian cities
- `cities` — 6 top cities
- `projects` — 6 trending developer projects
- `developers` — 6 featured developers (Sobha, DLF, Godrej, Prestige, Brigade, Lodha)
- `price_trends` — Monthly price per sqft data
- `subscriptions` — User subscription records (plan: free/pro/premium)
- `verifications` — On-site verification records with geo-tagged photo metadata and scores

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)

## Authentication

- **Provider**: Replit-managed Clerk (whitelabel)
- **Packages**: `@clerk/react` + `@clerk/themes` (frontend), `@clerk/express` + `http-proxy-middleware` (backend)
- **Proxy middleware**: `artifacts/api-server/src/middlewares/clerkProxyMiddleware.ts` — proxies at `/api/__clerk`, active in production only
- **ClerkProvider**: wraps the app in `App.tsx` with `shadcn` theme, tolet.live branding, green color variables
- **Routes**: `/sign-in/*?` and `/sign-up/*?` — custom branded sign-in/sign-up pages
- **Dev fix**: `clerk.browser.js` (v6.7.9) is copied to `public/` and served locally to avoid CDN blocks. It is passed via `__internal_clerkJSUrl` prop.

## Brand

- App name: tolet.live
- Primary color: `#006241` (deep green)
- Logo: custom house+keyhole SVG (`artifacts/homevista/src/components/layout/logo-icon.tsx`)
- Dark mode: fully supported via next-themes
- Indian price formatting: ₹L and ₹Cr notation
