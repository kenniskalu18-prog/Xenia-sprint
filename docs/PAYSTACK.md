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

## Sharing one Paystack account with another app (sub-account)
- Use the same API keys as the other app. In Paystack: Subaccounts > Create, with your Xenia bank account and a percentage charge of 0 (the whole amount goes to the sub-account). Put its code (`ACCT_...`) in Vercel as `PAYSTACK_SUBACCOUNT`.
- The webhook URL is per Paystack account, and the other app already uses it. This app does not need its own: the callback page makes the server ask Paystack directly about the payment a few seconds after the player returns, and credits it once.
- Paystack pays sub-accounts out to the bank account on the sub-account by itself on its normal settlement schedule. There is no balance to withdraw inside this app.

## Paying through Levromart (current plan)
Set `XS_PAY_SHARED_SECRET` in Vercel (never in the repo) and the Buy button opens `https://levromart.com/xenia-pay?ref=&amount=&item=&email=&return=&sig=` instead of talking to Paystack. Levromart runs the Paystack payment; this app asks `GET https://levromart.com/api/xenia-pay-status?ref=&sig=` and gives gems once, after the amount matches the stored price. Signing text for the pay link: `ref|amount|item|email|return` (raw values), HMAC-SHA256, lowercase hex. The status request signs the `ref` alone with the same secret. Unfinished purchases are re-checked when the shop opens (`/api/pay/recheck`) and daily by `/api/cron/pay-recheck`. Optional `LEVROMART_BASE_URL` overrides the host (for testing).

Plans use the same two Levromart endpoints as diamond packs. `item` is `plan_bronze`, `plan_silver`, `plan_gold` or `plan_diamond` (diamond packs are `gems500` and so on), `ref` starts `xsp_` for plans and `xs_` for packs, and `amount` is in naira. Levromart should charge the signed `amount` for any item. Plans are paid once and do not renew by themselves.
