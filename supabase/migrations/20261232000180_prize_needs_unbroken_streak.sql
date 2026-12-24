-- A monthly prize needs the streak kept on every day of that month (a streak freeze keeps it).
create or replace function public._kept_streak(p_uid uuid, p_from date, p_to date) returns boolean language sql stable security definer set search_path to 'public' as $$
  select not exists (
    select 1 from generate_series(p_from, p_to, interval '1 day') g
    where not exists (select 1 from daily_activity a where a.user_id = p_uid and a.day = g::date and a.lessons >= 1)
      and not exists (select 1 from streak_touch_days t where t.user_id = p_uid and t.day = g::date)
      and not exists (select 1 from streak_freeze_days f where f.user_id = p_uid and f.day = g::date));
$$;
revoke all on function public._kept_streak(uuid, date, date) from public, anon, authenticated;
do $do$
declare def text := pg_get_functiondef('public._award_month(date)'::regprocedure);
begin
  if position('_kept_streak' in def) = 0 then
    def := replace(def, 'and public._hidden_days(r.user_id, lo, hi) <= 3',
      'and public._hidden_days(r.user_id, lo, hi) <= 3
        and public._kept_streak(r.user_id, date_trunc(''month'', p_month)::date, (date_trunc(''month'', p_month) + interval ''1 month - 1 day'')::date)');
    if position('_kept_streak' in def) = 0 then raise exception 'award rule not found'; end if;
    execute def;
  end if;
end $do$;
