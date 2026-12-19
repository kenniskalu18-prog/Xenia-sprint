-- Match Madness: spend 15 coins for a round of up to 9 matching levels, 20 XP per level cleared. Three paid rounds a day.
create table if not exists public.match_rounds (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  cost int not null, started_at timestamptz not null default now(), finished_at timestamptz, levels int not null default 0, xp int not null default 0);
alter table public.match_rounds enable row level security;
create policy "own match rounds" on public.match_rounds for select using (user_id = auth.uid());

create or replace function public.match_status() returns jsonb language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); g int := 0; n int := 0;
begin
  if uid is null then return null; end if;
  select coalesce(gold, 0) into g from wallet where user_id = uid;
  select count(*) into n from match_rounds where user_id = uid and started_at >= date_trunc('day', now());
  return jsonb_build_object('coins', coalesce(g, 0), 'cost', 15, 'levels', 9, 'xp_per', 20, 'left', greatest(0, 3 - n));
end $$;

create or replace function public.match_start() returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); g int; n int; rid uuid; pairs jsonb;
begin
  if uid is null then raise exception 'Sign in first'; end if;
  select gold into g from wallet where user_id = uid for update;
  if coalesce(g, 0) < 15 then raise exception 'You need 15 coins'; end if;
  select count(*) into n from match_rounds where user_id = uid and started_at >= date_trunc('day', now());
  if n >= 3 then raise exception 'You have played 3 rounds today. Come back tomorrow.'; end if;
  select jsonb_agg(jsonb_build_object('id', id, 'q', q, 'a', a)) into pairs from (
    select id, q, a from (select distinct on (lower(a)) f.id, f.front q, trim(split_part(f.back, '.', 1)) a
      from flashcards f join lessons l on l.id = f.lesson_id
      where l.status = 'published' and f.image is null and f.image_back is null and length(f.front) <= 70 and length(trim(split_part(f.back, '.', 1))) between 2 and 40
      order by lower(trim(split_part(f.back, '.', 1))), random()) d order by random() limit 45) z;
  if pairs is null or jsonb_array_length(pairs) < 45 then raise exception 'Not enough cards yet'; end if;
  update wallet set gold = gold - 15 where user_id = uid;
  insert into match_rounds (user_id, cost) values (uid, 15) returning id into rid;
  return jsonb_build_object('round', rid, 'pairs', pairs, 'coins', g - 15);
end $$;

create or replace function public.match_finish(p_round uuid, p_levels int) returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); r match_rounds; lv int := greatest(0, least(9, coalesce(p_levels, 0))); xpv int;
begin
  select * into r from match_rounds where id = p_round and user_id = uid for update;
  if r.id is null or r.finished_at is not null then return jsonb_build_object('ok', false); end if;
  if extract(epoch from now() - r.started_at) < lv * 8 then lv := floor(extract(epoch from now() - r.started_at) / 8)::int; end if;
  xpv := lv * 20;
  update match_rounds set finished_at = now(), levels = lv, xp = xpv where id = r.id;
  if xpv > 0 then insert into xp_events (user_id, amount, reason, source_type, source_id, idempotency_key) values (uid, xpv, 'match_madness', 'match', r.id, 'match:' || r.id) on conflict do nothing; end if;
  return jsonb_build_object('ok', true, 'levels', lv, 'xp', xpv);
end $$;

revoke all on function public.match_status(), public.match_start(), public.match_finish(uuid, int) from public, anon;
grant execute on function public.match_status(), public.match_start(), public.match_finish(uuid, int) to authenticated;
