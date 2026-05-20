# SkyRoute — Flight Management PWA

A flight search and booking web app built with Next.js 14, Supabase, and Zustand. Book seats, manage bookings, reschedule or cancel — installable as a PWA.

## Stack

- **Next.js 14** (App Router) + TypeScript
- **Tailwind CSS**
- **Supabase** — Postgres, Auth, Realtime
- **Zustand** (persist for search prefs only)
- **next-pwa** — offline shell + caching

## Features

- Search flights by origin, destination, date
- Visual seat map with economy / business / first
- Live seat availability (Supabase Realtime)
- Book with passenger details + auto PNR
- My bookings — cancel (2hr rule) or reschedule
- PWA install prompt + offline page

## Setup

### 1. Supabase project

1. Create a project at [supabase.com](https://supabase.com)
2. Run migrations from `supabase/migrations/` in the SQL editor (in order):
   - `20240520000001_initial_schema.sql`
   - `20240520000002_seed_data.sql`
3. Enable **Realtime** for the `seats` table (should be added by migration)
4. Under Authentication → Providers, enable Email

### 2. Environment

```bash
cp .env.example .env.local
```

Fill in:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

### 3. Install & run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 4. PWA icons (optional)

The manifest references PNG icons. Generate from the SVG:

```bash
# using ImageMagick or any tool
convert -background none public/icons/icon.svg -resize 192x192 public/icons/icon-192.png
convert -background none public/icons/icon.svg -resize 512x512 public/icons/icon-512.png
```

Or drop your own `icon-192.png` / `icon-512.png` into `public/icons/`.

### 5. Production build

```bash
npm run build
npm start
```

PWA service worker is disabled in development (`next.config.mjs`).

## Project structure

```
src/
  app/              # routes (search, seats, checkout, bookings)
  components/       # UI pieces (varied patterns — some client, some server)
  hooks/            # useAuth, useSeatRealtime
  lib/              # supabase clients, types, format helpers
  store/            # zustand stores
supabase/migrations # schema, RLS, RPC, seed
public/             # manifest, icons, PWA assets
```

## Database RPCs

| Function | Purpose |
|----------|---------|
| `reserve_seat_and_book` | Atomic seat lock + booking + passenger |
| `cancel_booking` | Cancel if >2h before departure, free seat |
| `reschedule_booking` | Move to new flight/seat, log fee |

## Auth

Sign up with email/password on `/login`. Bookings are tied to `auth.users` via RLS.

## Notes

- Passport numbers are **not** stored in localStorage (Zustand persist excludes passenger data).
- Seed includes 10 flights with full seat maps.
- Cancellation blocked within 2 hours of `departs_at` (server-side).

## License

MIT — demo / learning project
