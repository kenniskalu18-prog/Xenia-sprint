alter table match_rounds add column if not exists kind text not null default 'match';

create or replace function public.match_start() returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); g int; b int; n int; rid uuid; pairs jsonb; per int; mine uuid[];
begin
  if uid is null then raise exception 'Sign in first'; end if;
  select gold, match_bonus into g, b from wallet where user_id = uid for update;
  if coalesce(g, 0) < 15 then raise exception 'You need 15 coins'; end if;
  select count(*) into n from match_rounds where user_id = uid and kind = 'match' and started_at >= date_trunc('day', now());
  if n >= 3 and coalesce(b, 0) < 1 then raise exception 'You have played 3 rounds today. Come back tomorrow, or buy an extra round in the shop.'; end if;
  select array_agg(distinct lesson_id) into mine from lesson_progress where user_id = uid;
  for pass in 1..2 loop
    select jsonb_agg(jsonb_build_object('id', x.id, 'q', x.q, 'a', x.ans)) into pairs from (
      select d.id, d.q, d.ans from (
        select distinct on (lower(trim(split_part(f.back, '.', 1)))) f.id, f.front q, trim(split_part(f.back, '.', 1)) ans
        from flashcards f join lessons l on l.id = f.lesson_id
        where l.status = 'published' and f.image is null and f.image_back is null and length(f.front) <= 70 and length(trim(split_part(f.back, '.', 1))) between 2 and 40
          and (pass = 2 or l.id = any (coalesce(mine, '{}')))
        order by lower(trim(split_part(f.back, '.', 1))), random()) d
      order by random() limit 45) x;
    exit when pairs is not null and jsonb_array_length(pairs) >= 45;
  end loop;
  if pairs is null or jsonb_array_length(pairs) < 45 then raise exception 'Not enough cards yet'; end if;
  per := public._match_xp_per();
  update wallet set gold = gold - 15, match_bonus = case when n >= 3 then match_bonus - 1 else match_bonus end where user_id = uid;
  insert into match_rounds (user_id, cost, xp_per) values (uid, 15, per) returning id into rid;
  return jsonb_build_object('round', rid, 'pairs', pairs, 'coins', g - 15, 'xp_per', per);
end $function$;

-- Map bonus round: 15 coins, 5 pairs from the unit's lesson (topped up from lessons you have practised), up to 10 XP by stars.
create or replace function public.bonus_start(p_lesson uuid) returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); g int; rid uuid; pairs jsonb; mine uuid[];
begin
  if uid is null then raise exception 'Sign in first'; end if;
  select gold into g from wallet where user_id = uid for update;
  if coalesce(g, 0) < 15 then raise exception 'You need 15 coins'; end if;
  select array_agg(distinct lesson_id) into mine from lesson_progress where user_id = uid;
  select jsonb_agg(jsonb_build_object('id', x.id, 'q', x.q, 'a', x.ans)) into pairs from (
    select d.id, d.q, d.ans from (
      select distinct on (lower(trim(split_part(f.back, '.', 1)))) f.id, f.front q, trim(split_part(f.back, '.', 1)) ans, (f.lesson_id = p_lesson) own
      from flashcards f join lessons l on l.id = f.lesson_id
      where l.status = 'published' and f.image is null and f.image_back is null and length(f.front) <= 70 and length(trim(split_part(f.back, '.', 1))) between 2 and 40
        and (f.lesson_id = p_lesson or f.lesson_id = any (coalesce(mine, '{}')))
      order by lower(trim(split_part(f.back, '.', 1))), random()) d
    order by d.own desc, random() limit 5) x;
  if pairs is null or jsonb_array_length(pairs) < 5 then raise exception 'Not enough cards yet'; end if;
  update wallet set gold = gold - 15 where user_id = uid;
  insert into match_rounds (user_id, cost, xp_per, kind) values (uid, 15, 10, 'bonus') returning id into rid;
  return jsonb_build_object('round', rid, 'pairs', pairs, 'coins', g - 15);
end $function$;

create or replace function public.bonus_finish(p_round uuid, p_mistakes integer) returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); r match_rounds; m int := greatest(0, coalesce(p_mistakes, 0)); stars int; xpv int;
begin
  select * into r from match_rounds where id = p_round and user_id = uid and kind = 'bonus' for update;
  if r.id is null or r.finished_at is not null then return jsonb_build_object('ok', false); end if;
  if extract(epoch from now() - r.started_at) < 6 then m := greatest(m, 5); end if;
  stars := case when m = 0 then 3 when m <= 2 then 2 else 1 end;
  xpv := case stars when 3 then 10 when 2 then 6 else 3 end;
  update match_rounds set finished_at = now(), levels = stars, xp = xpv where id = r.id;
  insert into xp_events (user_id, amount, reason, source_type, source_id, idempotency_key) values (uid, xpv, 'match_madness', 'match', r.id, 'bonus:' || r.id) on conflict do nothing;
  return jsonb_build_object('ok', true, 'stars', stars, 'xp', xpv);
end $function$;
grant execute on function public.bonus_start(uuid), public.bonus_finish(uuid, integer) to authenticated;
