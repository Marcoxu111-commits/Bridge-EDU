# Bridge EDU

Free peer tutoring for students in under-resourced communities — built by
students, for the Bridge EDU pilot. Students register, take a universal
math/English diagnostic, get matched with trained volunteer tutors, book
recurring sessions, join a supervised virtual classroom, use class-matched
resources, and both sides see measurable growth (delta growth from first to
latest diagnostic).

## What is inside

| Feature | Where |
| --- | --- |
| Landing page + mission | `/` |
| Student registration (academics + consent) | `/register/student` |
| Tutor registration (profile, availability, AI teaching simulation) | `/register/tutor` |
| Universal diagnostics (math + English, per grade band, gap review) | `/assessment` |
| Tutor matching suggestions + booking with recurring sessions | `/find-tutor` |
| Calendar, availability editor, session lifecycle | `/schedule` |
| Supervised virtual classroom (Daily.co, chat, report button, attendance, AI lesson-plan assistant) | `/classroom/[id]` |
| Class-based resource library (e.g. "Ethiopia Curriculum — Level 4 English"), homework with turn-in | `/classes`, `/resources` |
| Attendance, participation, volunteer hours, delta growth | `/progress` |
| Feedback system (platform + per-session, both roles) | `/feedback` |
| Safeguarding: code of conduct, privacy promise, reporting, admin queue | `/safety`, `/report`, `/admin/reports` |
| Admin console: tutor approvals, classes, safeguarding, feedback | `/admin/*` |

## Tech

- **Frontend + backend:** Next.js (App Router) — all data access goes through
  server-side API routes (`app/api/**`); the browser never touches the
  database.
- **Database & auth:** Supabase (Postgres + Supabase Auth). Schema lives in
  `supabase/schema.sql`.
- **Video:** Daily.co prebuilt rooms (free tier), rooms created lazily and
  always joined with a short-lived server-minted token.
- **AI:** optional Anthropic key, called only from the server. Without a key,
  every AI feature falls back to a high-quality deterministic template so the
  pilot still demos perfectly.
- **Matching:** tutors are suggested by subject/grade/language/availability fit
  with an urgency multiplier per region (from the Bridge planning doc), and the
  student always picks.

## Quickstart (demo mode — no keys needed)

```bash
npm install
npm run dev
```

Open http://localhost:3000 and click **Sign in** — the app runs with a seeded
demo dataset and one-click demo accounts (student, tutor, admin) so you can
click through every feature.

## Go live with Supabase

1. Create a project at [supabase.com](https://supabase.com) (free tier works).
2. Open the SQL editor and paste all of `supabase/schema.sql`, then run it.
3. Create one admin user for yourself (Authentication → Users → add user,
   auto-confirm). Then in the SQL editor give them the admin role:

   ```sql
   insert into profiles (id, role, full_name, email, avatar_seed)
   values ('<that-user-uuid>', 'admin', 'Your Name', 'you@example.org', 'YN');
   ```

4. Copy `.env.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
     `SUPABASE_SERVICE_ROLE_KEY` (Project Settings → API)
   - optional: `ANTHROPIC_API_KEY` to make the AI features live
   - optional: `DAILY_API_KEY` + `DAILY_DOMAIN` (create a free Daily.co
     account) to enable real video
5. `npm run dev` — demo mode is now off; registration creates real auth users.

## Deploy

1. Push this repo to GitHub (origin is already configured if it was pushed).
2. Import the repo on Vercel, add the same env vars, deploy.
3. Recommended: point the backend origin anywhere — everything is in one
   Next.js app, so no second service is needed.

## Safety & privacy notes (important)

- RLS is enabled on every table with **no** client policies — all reads/writes
  go through the API, which authenticates users server-side.
- Session chat is stored on our side and is reviewable by admins for
  safeguarding.
- Reports can be anonymous and are always reviewed by a human; serious reports
  are escalated.
- Registration records guardian consent status for minors.
- AI is advisory only: it drafts lesson plans, simulates the tutor assessment
  and writes feedback summaries — humans make every eligibility and safety
  decision.

## Development

```bash
npm run dev        # dev server
npm run lint       # eslint
npm run typecheck  # tsc
npm run build      # production build
```
