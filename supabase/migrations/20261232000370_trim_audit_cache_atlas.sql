-- 1) Removed on 25 December: jobs that deleted old audit_logs rows. The audit_logs_immutable trigger refuses every delete, so the
--    "run once" job failed, never removed itself and scanned the whole table every minute until the database stopped answering.
--    Never schedule a "* * * * *" job that relies on its own success to stop. These lines clear the jobs if they were ever added.
select cron.unschedule(jobid) from cron.job where jobname in ('trim-audit-logs', 'trim-audit-logs-now', 'atlas-parts-now');
drop function if exists public._trim_audit_logs();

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
-- The table fills at the next hourly run (23 minutes past).
create or replace function public.atlas_part_counts() returns table(key text, n integer)
language sql stable security definer set search_path = public as $$ select key, n from atlas_part_counts_cache $$;
revoke all on function public.atlas_part_counts() from public, anon;
grant execute on function public.atlas_part_counts() to authenticated;
