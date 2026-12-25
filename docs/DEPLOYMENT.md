# Deployment guide
## Supabase
1. Apply the three migrations in order (clean project). Optionally run `supabase/seed/demo_content.sql`.
2. **Authentication > URL Configuration**: Site URL = your Vercel URL; add `https://<your-domain>/auth/callback` and `http://localhost:3000/auth/callback` to Redirect URLs.
3. **Authentication > Providers > Email**: keep *Confirm email* on for production. The built-in mailer is heavily rate-limited; configure custom SMTP before inviting the class.
4. Bootstrap the first super admin (see README).
## Vercel
1. Import the GitHub repo (framework: Next.js; defaults are fine).
2. Environment variables (Production and Preview): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL`.
3. Deploy. Do not add a custom domain until approved.
## Post-deployment smoke test
- [ ] `/` and `/login` load; `/home` redirects to login when signed out.
- [ ] Sign up → (confirm email) → onboarding with an invite code → pick courses.
- [ ] Open a lesson, submit a quiz: feedback and explanations appear, XP shows on Profile; resubmitting adds no XP.
- [ ] `/compete` lists display names only; `/achievements` shows First Steps.
- [ ] A student visiting `/admin` is redirected to `/home`.
- [ ] Super admin opens `/admin`, content tree, people, audit pages.
- [ ] Browser console free of errors; page source contains no secret keys.
## Cloudflare Workers
Built with OpenNext (`open-next.config.ts`, `wrangler.jsonc`, `worker.ts`, `tools/cloudflare-build.mjs`). Needs the Workers Paid plan: the free plan allows 10 ms of processing a request.
1. Workers & Pages > Create > import the GitHub repo. Worker name `xenia-sprint`, production branch `main` (every push to it deploys), build command `npm run cf:build`, deploy command `npx wrangler deploy`.
2. Build variable: `NEXT_PUBLIC_VAPID_PUBLIC_KEY`.
3. Worker secrets (Settings > Variables and Secrets): `CRON_SECRET`, `PAYSTACK_SECRET_KEY`, `PAYSTACK_SUBACCOUNT` (required), `XS_PAY_SHARED_SECRET` (if used), `VAPID_PRIVATE_KEY`. Copy the same values as Vercel: `CRON_SECRET` must match the database, and a new VAPID pair would drop every phone already subscribed.
4. Domains: add `xeniasprint.com` as a custom domain. Copy every existing DNS record first, email records included.
5. Do not change the Paystack webhook: the account is shared and the other app uses it (see docs/PAYSTACK.md).

How it differs from Vercel: private files are copied into the Worker's own storage under a folder name that changes on every build and that `worker.ts` refuses to serve. Every request except `/_next/static` passes through `proxy.ts`, so paid files stay gated. The daily jobs run from `triggers.crons`; change the times in `worker.ts` too.
