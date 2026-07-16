# Beacon — uptime monitoring & status pages

A full-stack SaaS that watches your URLs on a schedule, records status and response times, tracks incidents automatically, and gives you a shareable public **status page**. Built with **Next.js 16 (App Router)**, **Supabase** (Postgres + Auth + RLS), and **Vercel Cron**.

**Live:** [beacon-ten-murex.vercel.app](https://beacon-ten-murex.vercel.app/)

<p align="center">
  <img src=".github/screenshots/monitor.png" width="49%" alt="Monitor detail with response-time chart" />
  <img src=".github/screenshots/status.png" width="49%" alt="Public status page showing a down system" />
</p>

Built by [Perfecto II Cayabyab](https://perfectocayabyab.com/) as a second SaaS alongside [Storefront Copilot](https://github.com/PerfectoCayabyab/storefront-copilot) — deliberately a different domain (DevOps monitoring) that adds the pieces an AI e-commerce app doesn't show: **scheduled background jobs** and **public, unauthenticated pages** on a multi-tenant database.

## What it does

- **Add a monitor** (name + URL) and Beacon starts checking it.
- **Scheduled checks** run every 5 minutes via Vercel Cron — each check records the HTTP status, response time, and any error.
- **Automatic incidents** — the moment a check fails, an incident opens; it auto-resolves when the endpoint recovers. Full incident history per monitor.
- **Response-time chart** and uptime % per monitor (Recharts).
- **Check now** for an instant on-demand check (no waiting for the cron).
- **Public status page** at `/status/{slug}` — flip any monitor public and share a live status page with no login required.

## Architecture

- **Multi-tenant with Row Level Security.** Every table (`monitors`, `checks`, `incidents`, `status_pages`) is scoped to `auth.uid()`. Public status pages work through **public-read RLS policies** on `is_public` monitors — no service-role key on the read path.
- **One check pipeline, two callers.** `recordCheck()` runs the HTTP check, stores the result, and advances the incident state machine. The **"Check now"** button calls it with the user's RLS-scoped session client; the **cron** calls it with the service-role client so it can sweep every tenant. Same code, different privilege.
- **Pure, tested core.** The check evaluation, incident state machine, uptime math, and scheduling live in `src/lib/monitor.ts` as pure functions, covered by `scripts/test-monitor.ts` (19 assertions, run with `npx tsx scripts/test-monitor.ts`).
- **Next.js 16 conventions.** Middleware is `src/proxy.ts`; route handlers `await cookies()`/`params`. Dashboard and status routes are `force-dynamic`.
- **Cron security.** `/api/cron/check` requires `Authorization: Bearer $CRON_SECRET`; Vercel Cron sends it automatically.

## Stack

Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · Supabase (`@supabase/ssr`, Postgres, Auth, RLS) · Recharts · Vercel Cron

## Local development

```bash
npm install
cp .env.example .env.local        # fill in your Supabase keys (see below)
npm run dev
npx tsx scripts/test-monitor.ts   # run the pure-logic tests (19 assertions)
```

## Deploying (Supabase + Vercel, free tier)

1. **Create a Supabase project** and run [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) in the SQL editor (creates the tables + RLS policies).
2. **Env vars** (Supabase → Settings → API):
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` — used **only** by the cron to check across tenants
   - `CRON_SECRET` — any random string
3. **Deploy to Vercel** and add the same env vars.
4. **Schedule the checks.** Vercel's Hobby (free) plan only allows a cron to run **once per day**, so:
   - `vercel.json` registers a daily fallback check (`0 9 * * *`) — Vercel injects `Authorization: Bearer $CRON_SECRET` automatically.
   - For real ~5-minute monitoring on the free tier, a **GitHub Actions** workflow ([`.github/workflows/monitor.yml`](.github/workflows/monitor.yml)) pings the endpoint every 5 minutes. Add two repo secrets: `BEACON_CRON_URL` (`https://<your-app>.vercel.app/api/cron/check`) and `CRON_SECRET` (same value as in Vercel). On Vercel Pro, just bump the `vercel.json` schedule instead.
5. Sign up, add a monitor, hit **Check now**, and share your `/status/{slug}` page.

## License

MIT — see [LICENSE](./LICENSE).
