-- Legendary costs coins: 2 per question answered. Refill with diamonds. Partial XP by progress when the run ends early.
create or replace function public.legendary_charge(p_cost int default 2) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); g int;
begin
  if uid is null then raise exception 'not signed in'; end if;
  p_cost := least(greatest(coalesce(p_cost, 2), 0), 2);
  update wallet set gold = gold - p_cost where user_id = uid and gold >= p_cost returning gold into g;
  if not found then
    select gold into g from wallet where user_id = uid;
    return jsonb_build_object('ok', false, 'gold', coalesce(g, 0));
  end if;
  return jsonb_build_object('ok', true, 'gold', g);
end $$;

create or replace function public.legendary_refill(p_pack text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); price int; coins int; g int; m int;
begin
  if uid is null then raise exception 'not signed in'; end if;
  if p_pack = 'small' then price := 300; coins := 20;
  elsif p_pack = 'full' then price := 450; coins := 40;
  else return jsonb_build_object('ok', false, 'why', 'unknown pack'); end if;
  update wallet set gems = gems - price, gold = gold + coins where user_id = uid and gems >= price returning gold, gems into g, m;
  if not found then
    select gems, gold into m, g from wallet where user_id = uid;
    return jsonb_build_object('ok', false, 'why', 'not enough diamonds', 'gold', coalesce(g, 0), 'gems', coalesce(m, 0));
  end if;
  return jsonb_build_object('ok', true, 'gold', g, 'gems', m);
end $$;

-- A run that ends early still earns some XP by how far it got: up to 15, once a day per lesson, and never after Legendary is passed.
create or replace function public.legendary_partial(p_lesson uuid, p_answered int, p_total int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); cid uuid; x int; got int := 0;
begin
  if uid is null then raise exception 'not signed in'; end if;
  if p_total < 5 or p_answered < 0 or p_answered > p_total then return jsonb_build_object('xp', 0); end if;
  if not exists (select 1 from lesson_progress where user_id = uid and lesson_id = p_lesson) then return jsonb_build_object('xp', 0); end if;
  if exists (select 1 from legendary_done where user_id = uid and lesson_id = p_lesson) then return jsonb_build_object('xp', 0); end if;
  x := floor(15.0 * p_answered / p_total);
  if x <= 0 then return jsonb_build_object('xp', 0); end if;
  select m.course_id into cid from lessons l join modules m on m.id = l.module_id where l.id = p_lesson;
  insert into xp_events(user_id, course_id, amount, reason, source_type, source_id, idempotency_key)
    values (uid, cid, x, 'legendary_try', 'lesson', p_lesson, 'legtry:'||uid||':'||p_lesson||':'||(now() at time zone 'utc')::date) on conflict (idempotency_key) do nothing;
  get diagnostics got = row_count;
  return jsonb_build_object('xp', case when got > 0 then x else 0 end);
end $$;
grant execute on function public.legendary_charge(int), public.legendary_refill(text), public.legendary_partial(uuid,int,int) to authenticated;
