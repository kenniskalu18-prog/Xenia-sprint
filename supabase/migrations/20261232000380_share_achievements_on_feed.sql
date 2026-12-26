-- Each person decides whether their achievements and finished lessons appear on their followers' feeds. On by default.
alter table public.profiles add column if not exists share_feed boolean not null default true;
do $$
declare d text;
begin
  d := pg_get_functiondef('public.my_feed()'::regprocedure);
  if position('p.show_on_leaderboards' in d) = 0 then raise exception 'pattern missing in my_feed'; end if;
  execute replace(d, 'p.show_on_leaderboards', 'p.show_on_leaderboards and coalesce(p.share_feed, true)');
end $$;
