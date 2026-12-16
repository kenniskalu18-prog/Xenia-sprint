-- 14 more badges with real award rules (evaluated by _eval_achievements after lessons/quizzes).
insert into public.achievements(code,name,description,position) values
 ('high_five','High Five','Complete 5 lessons.',11),
 ('double_digits','Double Digits','Complete 10 lessons.',12),
 ('quarter_century','Quarter Century','Complete 25 lessons.',13),
 ('half_century','Half Century','Complete 50 lessons.',14),
 ('streak_3','On a Roll','Learn on three consecutive days.',15),
 ('streak_14','Fortnight of Fire','Learn on fourteen consecutive days.',16),
 ('streak_30','Unstoppable','Learn on thirty consecutive days.',17),
 ('hat_trick','Hat-trick','Get three perfect quizzes.',18),
 ('flawless_ten','Flawless Ten','Get ten perfect quizzes.',19),
 ('xp_500','XP Hunter','Earn 500 XP.',20),
 ('xp_2000','XP Legend','Earn 2,000 XP.',21),
 ('night_owl','Night Owl','Complete a lesson after 10 pm.',22),
 ('weekend_warrior','Weekend Warrior','Learn on a Saturday and a Sunday.',23),
 ('sharpshooter','Sharpshooter','Keep 90% accuracy across 100+ quiz questions.',24),
 ('module_conqueror','Module Conqueror','Complete every lesson in a module.',25)
on conflict (code) do nothing;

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
end $f$;
revoke all on function public._eval_achievements_extra(uuid) from public, anon, authenticated;

create or replace function public._eval_achievements(p_uid uuid) returns void language plpgsql security definer set search_path to 'public' as $f$
declare v_lessons int; v_best int; v_perfect int; s text; v_units int;
begin
  select count(*) into v_lessons from public.lesson_progress where user_id = p_uid;
  if v_lessons >= 1 then insert into public.user_achievements values (p_uid,'first_steps') on conflict do nothing; end if;
  if v_lessons >= 100 then insert into public.user_achievements values (p_uid,'century_club') on conflict do nothing; end if;
  select coalesce(max(n),0) into v_best from (
    select count(*) n from (select day, day - (row_number() over (order by day))::int g
      from public.daily_activity where user_id = p_uid and lessons >= 1) x group by g) y;
  if v_best >= 7 then insert into public.user_achievements values (p_uid,'streak_7') on conflict do nothing; end if;
  select count(*) into v_perfect from public.quiz_attempts where user_id = p_uid and total >= 3 and score = total;
  if v_perfect >= 1 then insert into public.user_achievements values (p_uid,'perfectionist') on conflict do nothing; end if;
  if v_perfect >= 5 then insert into public.user_achievements values (p_uid,'brain_power') on conflict do nothing; end if;
  if exists (select 1 from public.lesson_progress lp, public.app_settings a
    where lp.user_id = p_uid and extract(hour from lp.completed_at at time zone a.timezone) < a.early_start_hour) then
    insert into public.user_achievements values (p_uid,'early_start') on conflict do nothing;
  end if;
  foreach s in array array['anatomy','physiology','biochemistry'] loop
    if exists (select 1 from public.courses c where c.slug = s and c.status = 'published'
         and exists (select 1 from public.lessons l join public.modules m on m.id = l.module_id and m.course_id = c.id and l.status = 'published')
         and not exists (select 1 from public.lessons l join public.modules m on m.id = l.module_id and m.course_id = c.id
                         where l.status = 'published' and not exists (select 1 from public.lesson_progress lp where lp.user_id = p_uid and lp.lesson_id = l.id))) then
      insert into public.user_achievements values (p_uid, 'master_' || s) on conflict do nothing;
    end if;
  end loop;
  select count(distinct x.course_id) into v_units from public.xp_events x join public.courses c on c.id = x.course_id
   where x.user_id = p_uid and x.reason = 'unit_complete' and c.slug in ('anatomy','physiology','biochemistry');
  if v_units = 3 then insert into public.user_achievements values (p_uid,'triple_threat') on conflict do nothing; end if;
  perform public._eval_achievements_extra(p_uid);
end $f$;
