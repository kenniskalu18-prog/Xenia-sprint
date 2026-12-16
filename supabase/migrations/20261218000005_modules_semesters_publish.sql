-- Semesters/modules, per-module leaderboard, admin publish helpers (applied live via apply_migration).
alter table public.modules add column if not exists semester int not null default 1 check (semester between 1 and 3);
alter table public.modules add column if not exists code text not null default '';
alter table public.modules add column if not exists summary text not null default '';
-- leaderboard(p_scope, p_course, p_module): see live DB definition (module filter uses xp_events.source_id).
-- publish_module(uuid) and archive_sample_content(): admin-only SECURITY DEFINER, publish a reviewed module in one click.
