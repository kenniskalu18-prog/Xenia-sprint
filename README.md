# Xenia Sprint

A mobile-first, gamified medical-learning platform (working name) for the incoming 100-level MBBS Xenia class community:
short lessons, MCQs with explanations, XP, daily streaks, badges and weekly class leaderboards for **Anatomy, Physiology and Biochemistry**.
Brand: Xenia black, gold and white, with the **Xenia Bee** mascot. Learning support only; not an official exam or clinical tool.

**Stack:** Next.js (App Router, TypeScript), Tailwind CSS v4, Supabase (Postgres, Auth, RLS, RPC), Vercel.
The app uses only the public *publishable* key and the signed-in user's session. Every permission is enforced by Postgres RLS and
`SECURITY DEFINER` functions, so **no service-role key is needed or used anywhere**.

## Local setup
```bash
npm install
cp .env.example .env.local      # fill in your Supabase URL + publishable key
npm run dev                     # http://localhost:3000
npm test                        # unit tests
npm run lint                    # type-check
npm run build
```

## Environment variables
| Name | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL (Supabase > Project Settings > API) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable (anon) key, safe for browsers |
| `NEXT_PUBLIC_SITE_URL` | Optional; public URL used in confirmation-email links |

Never commit `.env*` (only `.env.example`) or any secret/service-role key.

## Database
Migrations live in `supabase/migrations` and apply in order to a clean project (Supabase SQL editor, `supabase db push`, or MCP):
1. `..._core_schema.sql` tables, constraints, ₦2,000 prize cap
2. `..._logic_and_rls.sql` functions (XP, quiz, streak, leaderboard, roles), triggers, RLS policies, badges, pilot cohort
3. `..._search_path_fixes.sql` hardening

Optional demo content (clearly labelled **[SAMPLE]**, not CCMAS): `supabase/seed/demo_content.sql`.
Schema and security model: [docs/SCHEMA_SECURITY.md](docs/SCHEMA_SECURITY.md).

### Security tests
`supabase/tests/security_tests.sql` runs ~34 assertions as impersonated student/editor/admin/super-admin users inside a transaction
that always rolls back (run it in the SQL editor; the result list is in the raised message). `tests/e2e/smoke.mjs` is a Playwright browser smoke test
(needs two pre-created test accounts; see header comment).

## Roles and bootstrapping the first super admin
Roles (`student`, `editor`, `moderator`, `admin`, `super_admin`) live in `user_roles`, which clients cannot write. There is no admin sign-up route.
1. Sign up normally in the app with the owner's email.
2. In the Supabase **SQL editor** (runs as the database owner) execute:
   ```sql
   select public.bootstrap_super_admin('owner@example.com');
   ```
   The function is not executable by `anon`/`authenticated`, so it cannot be called from the browser.
3. Open `/admin`. A super admin can then grant `admin`; admins grant editor/moderator and create invite codes.
4. Create a cohort invite code under **Admin > People & invites**, share it with the class.

## Deployment
See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) (Vercel, Supabase Auth URLs, post-deploy smoke checklist) and
[docs/CONTENT_AUTHORING.md](docs/CONTENT_AUTHORING.md). Feature status: [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md).
