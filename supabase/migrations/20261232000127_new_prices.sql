-- 1,200 naira a month (class rate 800), with 12.5, 15 and 18 percent off the longer standard plans.
create or replace function public._plan_naira(p text, p_class boolean) returns int language sql immutable as $$
  select case when p_class then case p when 'bronze' then 800 when 'silver' then 2400 when 'gold' then 4800 when 'diamond' then 9600 end
              else case p when 'bronze' then 1200 when 'silver' then 3150 when 'gold' then 6120 when 'diamond' then 11808 end end $$;
revoke all on function public._plan_naira(text,boolean) from public, anon, authenticated;
