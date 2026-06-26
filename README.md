# API Uptime Monitor

A portfolio-ready uptime monitoring MVP for small businesses. Users can add websites or APIs, see live status, receive downtime and recovery email alerts, and review weekly uptime reports.

![Dashboard screenshot](public/screenshots/dashboard.svg)

## Features

- Email/password login and registration through Supabase Auth.
- Monitor websites or APIs with expected HTTP status code validation.
- Dashboard statuses: Online, Slow, and Down.
- Stores response time, status code, and failure logs.
- Supabase scheduled function checks enabled monitors every 10 minutes.
- Resend alerts after 2 consecutive failed checks, plus recovery emails.
- Weekly reports with uptime %, downtime incidents, downtime minutes, and average response time.
- Demo data renders locally before Supabase credentials are configured.

## Screenshots

![Monitor details screenshot](public/screenshots/details.svg)

![Weekly report screenshot](public/screenshots/report.svg)

## Tech Stack

- Next.js App Router, TypeScript, Tailwind CSS
- Supabase Auth, Postgres, Row Level Security, Edge Functions
- Resend for transactional email
- Recharts for dashboard/report charts
- Vitest for calculation tests

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` from `.env.example` and add your keys:

   ```bash
   cp .env.example .env.local
   ```

3. Create a Supabase project and run the migration in `supabase/migrations/001_initial_schema.sql`.

4. Deploy the Edge Functions:

   ```bash
   supabase functions deploy check-monitors
   supabase functions deploy generate-weekly-reports
   ```

5. Schedule the functions in Supabase:

   - `check-monitors`: every 10 minutes
   - `generate-weekly-reports`: weekly on Monday after midnight

6. Start the app:

   ```bash
   npm run dev
   ```

## Environment Variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser/server anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Used by Supabase Edge Functions |
| `RESEND_API_KEY` | Sends downtime and recovery emails |
| `RESEND_FROM_EMAIL` | Verified sender address |
| `APP_URL` | Public app URL for deployment |

## Sample Data

The app includes local demo data in `lib/demo-data.ts`, so it can be viewed immediately without credentials. A SQL seed file is also included at `supabase/seed.sql`; replace the placeholder user UUID with a real `auth.users.id` before using it in Supabase.

## Free Deployment Notes

- Host the Next.js app on Vercel.
- Use Supabase for Postgres, Auth, and scheduled Edge Functions.
- Use Resend's free tier for portfolio/demo alert emails.
- Do not use Vercel Hobby Cron for 5-10 minute checks; the MVP schedules monitoring through Supabase instead.

## Verification

```bash
npm run test
npm run build
```
