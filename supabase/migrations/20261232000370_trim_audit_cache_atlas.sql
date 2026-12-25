-- 1) Keep the audit log to the last 3 days. It had grown to half the database. A job trims it every night at 02:30 Lagos time.
create or replace function public._trim_audit_logs() returns void language sql security definer set search_path = public as $$
  delete from audit_logs where created_at < now() - interval '3 days'
$$;
revoke all on function public._trim_audit_logs() from public, anon, authenticated;
select cron.schedule('trim-audit-logs', '30 1 * * *', 'select public._trim_audit_logs()');
-- One run right now (the job removes itself after it has run).
select cron.schedule('trim-audit-logs-now', '* * * * *', $$select public._trim_audit_logs(); select cron.unschedule('trim-audit-logs-now')$$);

-- 2) Atlas: the part counts were rebuilt by scanning every question on every visit. Keep them in a small table, refreshed each hour.
create table if not exists public.atlas_part_counts_cache (key text primary key, n int not null);
alter table public.atlas_part_counts_cache enable row level security;
revoke all on public.atlas_part_counts_cache from anon, authenticated;
create or replace function public._refresh_atlas_parts() returns void language sql security definer set search_path = public set work_mem = '32MB' as $$
  with c as (select p as key, count(*)::int n from questions q, unnest(q.parts) p where q.model3d is null and q.parts <> '{}' group by p)
  insert into atlas_part_counts_cache select key, n from c on conflict (key) do update set n = excluded.n;
  delete from atlas_part_counts_cache where key not in (select distinct p from questions q, unnest(q.parts) p where q.model3d is null and q.parts <> '{}');
$$;
revoke all on function public._refresh_atlas_parts() from public, anon, authenticated;
select cron.schedule('atlas-parts', '23 * * * *', 'select public._refresh_atlas_parts()');
select cron.schedule('atlas-parts-now', '* * * * *', $$select public._refresh_atlas_parts(); select cron.unschedule('atlas-parts-now')$$);
create or replace function public.atlas_part_counts() returns table(key text, n integer)
language sql stable security definer set search_path = public as $$ select key, n from atlas_part_counts_cache $$;
revoke all on function public.atlas_part_counts() from public, anon;
grant execute on function public.atlas_part_counts() to authenticated;
