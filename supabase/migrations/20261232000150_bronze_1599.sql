-- Bronze is 1,599 naira (class rate stays 800).
create or replace function public._plan_naira(p text, p_class boolean) returns integer language sql immutable as $$
  select case when p_class then case p when 'bronze' then 800 when 'silver' then 2400 when 'gold' then 4800 when 'diamond' then 9600 end
              else case p when 'bronze' then 1599 when 'silver' then 4224 when 'gold' then 8160 when 'diamond' then 15744 end end $$;
