-- Lobby invites can be shared as short links with a game preview.
do $$
declare src text; fixed text;
begin
  src := pg_get_functiondef('public.share_link_make(text,text)'::regprocedure);
  if position('/lobby/%' in src) > 0 then return; end if;
  fixed := replace(src, 'p_path like ''/flashcards/%'')', 'p_path like ''/flashcards/%'' or p_path ~ ''^/lobby/[A-Za-z0-9]{3,12}$'')');
  if fixed = src then raise exception 'no change'; end if;
  execute fixed;
end $$;
