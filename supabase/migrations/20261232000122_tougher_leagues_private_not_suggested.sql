-- Weekly XP needed per league is much higher: Bronze 500, Silver 1100, Gold 2300 ... Diamond 10000.
create or replace function public.league_target(t int) returns int language sql immutable as $$
  select (array[500,1100,2300,3500,4700,6000,7300,8600,9400,10000])[greatest(0, least(9, t)) + 1]
$$;

-- Private accounts are never suggested to other people.
do $$
declare src text; fixed text;
begin
  src := pg_get_functiondef('public.suggest_people()'::regprocedure);
  if position('is_private' in src) > 0 then return; end if;
  fixed := replace(src, 'p.id <> uid and p.show_on_leaderboards', 'p.id <> uid and not p.is_private and p.show_on_leaderboards');
  if fixed = src then raise exception 'no change'; end if;
  execute fixed;
end $$;
