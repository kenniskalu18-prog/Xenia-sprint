-- Free mode opens one slide file and one video per module (the first of each). Everything else in the library is locked and unnamed.
alter policy plan_gate on public.library_items using ((select public.has_access()));

create or replace function public._module_media(p_module uuid) returns table(kind text, id text, title text, topic text, pos int, o bigint) language sql stable security definer set search_path to 'public' as $$
  select x.kind, x.id, x.title, l.title, l.position, s.position * 1000 + x.o
    from lessons l join lesson_sections s on s.lesson_id = l.id
    cross join lateral (
      select 'slides' kind, e->>'id' id, e->>'title' title, o from jsonb_array_elements(coalesce(s.slides, '[]'::jsonb)) with ordinality t(e, o) where coalesce(e->>'kind', 'slides') <> 'textbook'
      union all select 'video', e->>'id', e->>'title', o from jsonb_array_elements(coalesce(s.videos, '[]'::jsonb)) with ordinality t(e, o)) x
    where l.module_id = p_module and l.status = 'published'
  union all
  select i.kind, i.drive_id, i.title, coalesce(nullif(i.topic, ''), 'More'), 100000, i.sort from library_items i join modules m on m.code = i.module_code where m.id = p_module and i.kind in ('slides','video') $$;

create or replace function public.free_open_ids() returns text[] language sql stable security definer set search_path to 'public' as $$
  select coalesce(array_agg(id), '{}') from (
    select distinct on (m.id, x.kind) x.id from modules m cross join lateral public._module_media(m.id) x order by m.id, x.kind, x.pos, x.o) a $$;

create or replace function public.free_library(p_code text) returns jsonb language sql stable security definer set search_path to 'public' as $$
  with m as (select id from modules where code = p_code limit 1),
  items as (select distinct on (x.kind, x.id) x.* from m cross join lateral public._module_media(m.id) x order by x.kind, x.id, x.pos, x.o),
  marked as (select i.*, i.id = any(public.free_open_ids()) as open from items i),
  grouped as (select topic, min(pos) p, min(o) q, jsonb_agg(jsonb_build_object('kind', kind, 'id', case when open then id end, 'title', case when open then title end) order by open desc, kind, pos, o) list from marked group by topic)
  select jsonb_build_object(
    'topics', coalesce((select jsonb_agg(jsonb_build_object('name', topic, 'items', list) order by p, q) from grouped), '[]'::jsonb),
    'books', coalesce((select jsonb_agg(distinct title) from library_items where module_code = p_code and kind = 'textbook'), '[]'::jsonb))
  where auth.uid() is not null $$;
revoke all on function public._module_media(uuid) from public, anon, authenticated;
revoke all on function public.free_open_ids(), public.free_library(text) from public, anon;
grant execute on function public.free_open_ids(), public.free_library(text) to authenticated;

create or replace function public._ref_joined() returns trigger language plpgsql security definer set search_path to 'public' as $$
declare nm text;
begin
  select display_name into nm from profiles where id = new.referee;
  insert into notifications(user_id, kind, title, body, link, actor_id) values (new.referrer, 'shop', 'Your referral code was used', coalesce(nm, 'A friend') || ' joined with your code. You get 20% off when they pay.', '/referrals', new.referee);
  return new;
end $$;
create or replace trigger ref_joined after insert on public.referrals for each row execute function public._ref_joined();
revoke all on function public._ref_joined() from public, anon, authenticated;

do $do$ declare d text; begin
  d := pg_get_functiondef('public._ref_paid()'::regprocedure);
  d := replace(d, 'You get 20% off your next month.', '20% has been taken off your next month.');
  execute d;
  d := pg_get_functiondef('public._ref_price(uuid,text)'::regprocedure);
  d := replace(d, 'off := floor(month * 0.2 * (n + friend));', 'off := round(month * 0.2 * (n + friend));');
  execute d;
end $do$;
