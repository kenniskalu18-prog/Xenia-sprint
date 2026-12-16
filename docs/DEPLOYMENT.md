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
