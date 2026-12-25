-- XP restructure (25 December): 300 a day across every source; smaller rewards. Applied as xp_restructure_daily_cap_300.
update public.app_settings set xp_rules = xp_rules || '{"daily_cap":300,"perfect_quiz":5,"unit_complete":30,"quiz_complete":5,"lesson_complete":10}'::jsonb;

create or replace function public._xp_cap() returns trigger language plpgsql security definer set search_path to 'public' as $f$
declare v_cap int; v_today int;
begin
  if new.amount is null or new.amount <= 0 then return new; end if;
  select coalesce((xp_rules ->> 'daily_cap')::int, 0) into v_cap from app_settings;
  if v_cap <= 0 then return new; end if;
  perform pg_advisory_xact_lock(hashtext('xpcap:' || new.user_id::text));
  select coalesce(sum(amount), 0) into v_today from xp_events where user_id = new.user_id and local_day(created_at) = local_day(now());
  if v_today >= v_cap then return null; end if;
  new.amount := least(new.amount, v_cap - v_today);
  return new;
end $f$;
revoke execute on function public._xp_cap() from public, anon, authenticated;
drop trigger if exists xp_zcap on public.xp_events;
create trigger xp_zcap before insert on public.xp_events for each row execute function public._xp_cap();

do $do$
declare
  edits text[][] := array[
    ['_complete_lesson', $a$least(30, 3 * $a$, $b$least(10, 3 * $b$],
    ['quiz_finish', $a$when v_ratio <= 0.35 then 10 when v_ratio <= 0.5 then 6 when v_ratio <= 0.7 then 3 else 0$a$, $b$when v_ratio <= 0.35 then 3 when v_ratio <= 0.5 then 2 when v_ratio <= 0.7 then 1 else 0$b$],
    ['quiz_finish', $a$v_xp := v_xp + public._award(uid, v_course, 5, 'quiz_endurance'$a$, $b$v_xp := v_xp + public._award(uid, v_course, 0, 'quiz_endurance'$b$],
    ['_streak_bonus', $a$n int := 0; amt int;$a$, $b$n int := 0; amt int; planned int := 0;$b$],
    ['_streak_bonus', $a$amt := least(amt, 10);$a$, $b$amt := least(amt, greatest(10 - planned, 0)); planned := planned + amt;$b$],
    ['replay_award', $a$cid, 40, 'legendary'$a$, $b$cid, 20, 'legendary'$b$],
    ['replay_award', $a$then 40 else 0 end, 'passed'$a$, $b$then 20 else 0 end, 'passed'$b$],
    ['replay_award', $a$source_id = p_lesson) < 3 then$a$, $b$source_id = p_lesson) < 2 then$b$],
    ['legendary_partial', $a$floor(15.0 * p_answered / p_total)$a$, $b$floor(5.0 * p_answered / p_total)$b$],
    ['match_finish', $a$least(30, lv * r.xp_per)$a$, $b$least(10, lv * r.xp_per)$b$],
    ['bonus_finish', $a$when 3 then 10 when 2 then 6 else 3 end$a$, $b$when 3 then 5 when 2 then 3 else 2 end$b$],
    ['lobby_settle', $a$greatest(0, 600 - ux)$a$, $b$greatest(0, 100 - ux)$b$],
    ['lobby_settle', $a$round(10 + 20 * acc * dm)::int, 30)$a$, $b$round(5 + 10 * acc * dm)::int, 15)$b$]
  ];
  i int; f record; d text;
begin
  for i in 1 .. array_length(edits, 1) loop
    for f in select p.oid from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = edits[i][1] loop
      d := pg_get_functiondef(f.oid);
      if position(edits[i][2] in d) > 0 then execute replace(d, edits[i][2], edits[i][3]); end if;
    end loop;
  end loop;
end $do$;

create or replace function public._match_xp_per() returns integer language sql stable security definer set search_path to 'public' as $m$ select 1 $m$;
