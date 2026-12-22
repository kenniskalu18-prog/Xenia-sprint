-- The computer opponent is Blitz the bee, not "Xenia Bot".
do $$
declare src text; fixed text;
begin
  src := pg_get_functiondef('public.lobby_state(text)'::regprocedure);
  fixed := replace(replace(src, '''Xenia Bot''', '''Blitz'''), '''bee-neura''', '''bee-blitz''');
  if fixed <> src then execute fixed; end if;
end $$;
