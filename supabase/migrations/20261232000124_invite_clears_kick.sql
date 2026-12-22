-- Inviting someone the host removed lets them back in.
do $$
declare src text; fixed text;
begin
  src := pg_get_functiondef('public.lobby_invite(text,uuid[])'::regprocedure);
  if position('lobby_kicks' in src) > 0 then return; end if;
  fixed := replace(src, E'    exit when sent >= 200;\n', E'    exit when sent >= 200;\n    delete from lobby_kicks where lobby_id = l.id and user_id = u;\n');
  if fixed = src then raise exception 'no change'; end if;
  execute fixed;
end $$;
