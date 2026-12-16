# Implementation status (Phase 1 MVP)

Legend: DONE = built and verified; PARTIAL; NOT DONE.

## Phase 1
| Item | Status | Notes |
|---|---|---|
| New project, repo structure | DONE locally | Git repo committed locally. **Not pushed: GitHub token invalid.** |
| Supabase project + migrations | DONE | Project `xenia-sprint`, ref `tqazuypqnjlpjgbmicli`, region eu-west-2, 3 migrations applied |
| Auth + onboarding (email/password, invite code, courses, goal) | DONE | Verified in browser against the live database |
| Cohorts, invite codes, roles | DONE | Admin UI for invites and roles; bootstrap via SQL |
| Course enrolment (any combination of 3 courses) | DONE | |
| Editable course/module/lesson structure, order, prerequisites | DONE | Admin > Content; no drag-and-drop (numeric order) |
| Learning map, lesson page | DONE | |
| MCQ quizzes with feedback/explanations | DONE | |
| Progress saved | DONE | Verified across logout/login |
| Trusted XP ledger, idempotent | DONE | DB functions; tests below |
| Daily goal + streak (Africa/Lagos) | DONE | |
| Weekly/all-time overall + per-course leaderboards | DONE | Privacy-safe; tie-break documented |
| Core badges | DONE (10) | Others in the brief (Quiz Champion, Diamond Scholar, Comeback, Helpful Scholar) need Phase 2/3 features |
| Basic admin console | DONE | Content, review queue, users/roles, invites, reports, announcements, settings (XP rules), audit log, awards |
| Content workflow + audit | DONE | draft/in review/approved/published/archived |
| Responsive design | DONE | Verified at 390px and 1280px |
| **Vercel deployment** | **NOT DONE** | Blocked (see handover) |

## Phase 2 (not implemented unless listed)
Awards: **PARTIAL** - monthly award records with the hard NGN 2,000 cap, approval and manual fulfilment fields, audited (Admin > Awards). Automated fairness-score shortlist, Scholar of the Week, Hall of Fame page, certificates: NOT DONE.
Leagues (Bronze-Medical Elite), recurring weekly challenges and schedule: NOT DONE. Aggregate analytics: PARTIAL (overview stats).

## Phase 3: NOT DONE
Classmate battles, squads, peer recognition, flashcards, image identification, CSV import, advanced reporting. Avatars are a stored field only (one default). No file storage buckets are used.

## Known gaps / notes
- Supabase built-in email is rate-limited; configure SMTP before inviting a class.
- Privacy and terms pages are drafts for review by class leadership.
- All course content is [SAMPLE] demonstration text, not CCMAS.
- Mascot: the supplied Xenia Bee artwork sheet, cut out into poses (public/mascot). The supplied emblem is used unmodified (only downscaled) on a light surface.

## Tests actually run
- `npm test`: 9 passed (Lagos day boundary, streaks, tie-break, prize cap, XP rules).
- `supabase/tests/security_tests.sql` against the live project: 34/34 PASS (student/editor/admin/super-admin boundaries, XP idempotency, audit, prize cap, immutable ledger).
- Playwright smoke test (local production build against live Supabase): 20/20 PASS, 0 console errors.
- `next build` and `tsc --noEmit`: clean.

## UI redesign (Dec 2026)
Duolingo-style flat UI: Nunito font, chunky 3D buttons, icon-only mobile tab bar, flat auth pages, a winding learning path per subject
(`/learn`, with a subject switcher and `/subjects` picker), one-question-at-a-time lessons, profile pictures (upload or Xenia Bee pose,
stored in the public `avatars` bucket; see migration `20261217000004`), skeleton loading screens, and `getClaims()` + request caching to cut
page-load round trips. Vercel functions pinned to `lhr1` (next to the Supabase project) via `vercel.json`.
