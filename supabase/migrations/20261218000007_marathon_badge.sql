insert into public.achievements(code,name,description,position) values ('marathon','Study Marathon','Complete 5 lessons in a single day.',26) on conflict (code) do nothing;

create or replace function public._eval_achievements_extra(p_uid uuid) returns void language plpgsql security definer set search_path to 'public' as $f$
declare v_lessons int; v_best int; v_perfect int; v_xp int; v_q int; v_s int;
begin
  select count(*) into v_lessons from lesson_progress where user_id = p_uid;
  if v_lessons >= 5 then insert into user_achievements values (p_uid,'high_five') on conflict do nothing; end if;
  if v_lessons >= 10 then insert into user_achievements values (p_uid,'double_digits') on conflict do nothing; end if;
  if v_lessons >= 25 then insert into user_achievements values (p_uid,'quarter_century') on conflict do nothing; end if;
  if v_lessons >= 50 then insert into user_achievements values (p_uid,'half_century') on conflict do nothing; end if;
  select coalesce(max(n),0) into v_best from (
    select count(*) n from (select day, day - (row_number() over (order by day))::int g
      from daily_activity where user_id = p_uid and lessons >= 1) x group by g) y;
  if v_best >= 3 then insert into user_achievements values (p_uid,'streak_3') on conflict do nothing; end if;
  if v_best >= 14 then insert into user_achievements values (p_uid,'streak_14') on conflict do nothing; end if;
  if v_best >= 30 then insert into user_achievements values (p_uid,'streak_30') on conflict do nothing; end if;
  select count(*) into v_perfect from quiz_attempts where user_id = p_uid and total >= 3 and score = total;
  if v_perfect >= 3 then insert into user_achievements values (p_uid,'hat_trick') on conflict do nothing; end if;
  if v_perfect >= 10 then insert into user_achievements values (p_uid,'flawless_ten') on conflict do nothing; end if;
  select coalesce(sum(amount),0) into v_xp from xp_events where user_id = p_uid;
  if v_xp >= 500 then insert into user_achievements values (p_uid,'xp_500') on conflict do nothing; end if;
  if v_xp >= 2000 then insert into user_achievements values (p_uid,'xp_2000') on conflict do nothing; end if;
  if exists (select 1 from lesson_progress lp, app_settings a where lp.user_id = p_uid and extract(hour from lp.completed_at at time zone a.timezone) >= 22) then
    insert into user_achievements values (p_uid,'night_owl') on conflict do nothing; end if;
  if exists (select 1 from lesson_progress lp, app_settings a where lp.user_id = p_uid and extract(dow from lp.completed_at at time zone a.timezone) = 6)
     and exists (select 1 from lesson_progress lp, app_settings a where lp.user_id = p_uid and extract(dow from lp.completed_at at time zone a.timezone) = 0) then
    insert into user_achievements values (p_uid,'weekend_warrior') on conflict do nothing; end if;
  select coalesce(sum(score),0), coalesce(sum(total),0) into v_s, v_q from quiz_attempts where user_id = p_uid;
  if v_q >= 100 and v_s::numeric / v_q >= 0.9 then insert into user_achievements values (p_uid,'sharpshooter') on conflict do nothing; end if;
  if exists (select 1 from modules m where exists (select 1 from lessons l where l.module_id = m.id and l.status = 'published')
      and not exists (select 1 from lessons l where l.module_id = m.id and l.status = 'published'
                      and not exists (select 1 from lesson_progress lp where lp.user_id = p_uid and lp.lesson_id = l.id))) then
    insert into user_achievements values (p_uid,'module_conqueror') on conflict do nothing; end if;
  if exists (select 1 from daily_activity where user_id = p_uid and lessons >= 5) then insert into user_achievements values (p_uid,'marathon') on conflict do nothing; end if;
end $f$;
revoke all on function public._eval_achievements_extra(uuid) from public, anon, authenticated;
