# Schema and security

## Key relationships
`cohorts` 1-* `invite_codes`; `auth.users` 1-1 `profiles` (cohort, goal, privacy); `user_roles` (privileged, client-read-only).
Content: `courses` → `modules` → `lessons` → `questions` → `question_options`; answer keys are in **`question_answers`** (staff-only, never selectable by students).
Learner state: `course_enrollments`, `lesson_progress`, `quiz_attempts`/`quiz_responses`, `daily_activity`, `user_achievements`.
XP: append-only `xp_events` ledger with a unique `idempotency_key`. Ops: `reports`, `announcements`, `audit_logs`, `content_reviews`, `monthly_awards`.

## Integrity rules (enforced in the database)
- **XP**: only `submit_quiz` / `complete_lesson` (SECURITY DEFINER) insert XP; clients have no INSERT/UPDATE/DELETE. Keys such as `lesson:<uid>:<lesson>` make every award once-only. Ledger rows cannot be updated (trigger). Totals are sums of the ledger.
- **Quiz**: correct-answer XP only the first time a student sees a question; perfect bonus only on the first attempt of a lesson; answers revealed only in the submit result.
- **Streak/day/week**: computed server-side in `app_settings.timezone` (default `Africa/Lagos`); week starts Monday 00:00 local.
- **Leaderboard**: `leaderboard()` returns display name, avatar, XP, accuracy only; same cohort; opt-out respected. Tie-break: XP, accuracy, earliest to reach XP.
- **Content workflow**: `draft → in_review → approved → published → archived`. Editors can create drafts and submit for review; only admins approve/publish/archive (trigger + RLS). Editors cannot edit approved/published rows. A question cannot be approved without ≥2 options and an answer key. Review stamps `reviewed_by/at`.
- **Roles**: `set_user_role` – admins manage editor/moderator; only a super admin manages admin/super_admin; no one changes their own roles. `bootstrap_super_admin` is not client-callable.
- **Prize cap**: `monthly_awards.approved_value_ngn` has `CHECK (0..2000)`; `app_settings.monthly_prize_cap_ngn` `CHECK (<= 2000)`. Manual fulfilment only; no payment data stored.
- **Audit**: triggers log content status changes, role changes, awards, invite codes and settings in `audit_logs` (immutable).
- RLS is enabled on every table; `anon` has no table privileges; function EXECUTE is revoked from `PUBLIC` and granted per function.

## Tests
`supabase/tests/security_tests.sql` (34 checks) and `tests/logic.test.ts` (9 checks). Results are recorded in IMPLEMENTATION_STATUS.md.
