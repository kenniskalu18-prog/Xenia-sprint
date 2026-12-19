# Paystack diamonds: setup and test plan

Stack: Next.js 16 route handlers on Vercel + Supabase (Postgres functions). Server code: `app/api/pay/*`, `lib/pay/*`. Packs and prices live only in `lib/pay/packs.ts`.

## Env vars (Vercel only, never in the repo)
`PAYSTACK_SECRET_KEY` (test key `sk_test_...` first), `PAYSTACK_PUBLIC_KEY` (not used by the server flow; reserved). Shop shows "Buying diamonds opens soon" until the secret key exists.

## Paystack dashboard
Settings > API Keys & Webhooks > Test Webhook URL: `https://xenia-sprint.vercel.app/api/pay/webhook`.

## Tests already run
- `npx vitest run tests/pay.test.ts`: signature accepted / tampered body / wrong key / missing header; packs fixed at 205000, 411000, 822000 kobo.
- Database (run with rollback): wrong amount -> `mismatch`; wrong currency -> `mismatch`; failed charge -> `not_success` (status failed, 0 gems); success -> `credited` (+1200); same success sent twice more -> `already` (still +1200); unknown reference -> `unknown`; wrong secret -> rejected; pending row older than 1 hour -> `expired`; 7th purchase in 10 minutes -> "too many attempts".

## Manual test with Paystack TEST keys (cannot be run from the build sandbox)
1. Success: pick a pack, pay with card 4084 0840 8408 4081, any future expiry, CVV 408, PIN 0000, OTP 123456. Callback page shows "Checking your payment..." then "+N diamonds". Wallet rises once.
2. Declined: use card 4084 0800 0000 5408 (or the dashboard's declined test card). Page says it did not go through; no gems.
3. Abandoned: open the Paystack page, close it. Purchase stays pending; after 1 hour it shows expired; no gems.
4. Webhook twice: in the dashboard, Transactions > the test payment > resend webhook. Gems must not change; /admin/purchases log shows `already`.
5. Check /admin/purchases lists the rows and the payment log.
