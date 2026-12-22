-- A second or third place prize: one month of whichever plan is bought (or auto renewed) costs the prize price.
create or replace function public._deal_naira(p_user uuid, p_plan text) returns integer language sql stable security definer set search_path to 'public' as $$
  select case when d.n is null then b.k else least(b.k, ceil(b.k * (_plan_months(p_plan) - 1)::numeric / _plan_months(p_plan))::int + d.n) end
  from (select _plan_naira(p_plan, _class_rate(p_user)) k) b,
       (select min(discount_naira) n from month_prizes where user_id = p_user and reward = 'discount' and used_at is null) d
$$;
revoke all on function public._deal_naira(uuid, text) from public, anon, authenticated;

create or replace function public._use_deal() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if new.status = 'completed' and old.status is distinct from 'completed' and new.amount_kobo = _deal_naira(new.user_id, new.plan) * 100
     and new.amount_kobo < _plan_naira(new.plan, _class_rate(new.user_id)) * 100 then
    update month_prizes set used_at = now() where ctid = (select ctid from month_prizes where user_id = new.user_id and reward = 'discount'
      and used_at is null order by discount_naira limit 1);
  end if;
  return new;
end $$;

do $do$
declare f text; a int; b int;
begin
  f := pg_get_functiondef('public.sub_create(text,uuid,text,text,boolean)'::regprocedure);
  if position('_deal_naira' in f) = 0 then
    a := position('k := _plan_naira(p_plan, _class_rate(p_user));' in f); b := position('insert into sub_payments' in f);
    if a = 0 or b <= a then raise exception 'sub_create has changed'; end if;
    execute left(f, a - 1) || E'k := _deal_naira(p_user, p_plan);\n  ' || substr(f, b);
  end if;
  f := pg_get_functiondef('public.sub_due(text)'::regprocedure);
  if position('_deal_naira' in f) = 0 then
    if position('_plan_naira(r.plan, r.c)' in f) = 0 then raise exception 'sub_due has changed'; end if;
    execute replace(f, '_plan_naira(r.plan, r.c)', '_deal_naira(r.user_id, r.plan)');
  end if;
end $do$;
