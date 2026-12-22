-- Prizes need an account at least 2 weeks old on a paid plan. Finance history includes diamond packs.
do $do$
declare f text;
begin
  f := pg_get_functiondef('public._award_month(date)'::regprocedure);
  if position('interval ''14 days''' in f) = 0 then
    if position('and p.status = ''active''' in f) = 0 then raise exception '_award_month has changed'; end if;
    execute replace(f, 'and p.status = ''active''', 'and p.status = ''active'' and p.created_at <= now() - interval ''14 days''
        and exists (select 1 from subscriptions s where s.user_id = r.user_id and s.period_end > now())');
  end if;
  f := pg_get_functiondef('public.admin_finance()'::regprocedure);
  if position('''diamonds'' as plan' in f) = 0 then
    if position('from sub_payments p join auth.users u' in f) = 0 then raise exception 'admin_finance has changed'; end if;
    execute replace(f, 'from sub_payments p join auth.users u', 'from (select user_id, plan, amount_kobo, status, created_at from sub_payments
        union all select user_id, ''diamonds'' as plan, amount_kobo, status, created_at from purchases) p join auth.users u');
  end if;
end $do$;

-- Free for everyone until launch. Setting paywall_start again starts the trials.
update public.app_settings set paywall_start = null;

-- Time allowed follows the amount of reading plus thinking time.
with o as (select question_id, sum(length(text)) l from public.question_options group by 1),
c as (select q.id, greatest(case q.qtype::text when 'type' then 30 else 15 end, least(case q.qtype::text when 'type' then 60 when 'fill' then 40 else 45 end,
    (5 * ceil(((length(q.stem) + case when q.qtype::text = 'type' then 0 else coalesce(o.l, 0) end) / 15.0
      + case q.qtype::text when 'type' then 20 when 'fill' then 10 else 7 end
      + case when q.stem ~* '(calculate|how many|what is the (value|concentration|ph)|[0-9] ?(mol|mm|g/|%))' then 20 else 0 end) / 5.0))::int)) nw
  from public.questions q left join o on o.question_id = q.id where q.qtype::text in ('mcq','fill','type') and q.status::text = 'published')
update public.questions q set time_limit = c.nw from c where q.id = c.id and q.time_limit is distinct from c.nw;
