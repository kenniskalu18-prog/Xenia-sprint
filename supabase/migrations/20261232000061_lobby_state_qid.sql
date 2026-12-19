-- lobby_state also returns the id of the question on screen, so players can flag a bad question during a game.
do $$ declare d text; begin
  d := pg_get_functiondef('public.lobby_state(text)'::regprocedure);
  if position('''id'', qq.id, ''stem''' in d) = 0 then
    d := replace(d, '''index'', idx, ''total'', n, ''stem'', qq.stem', '''index'', idx, ''total'', n, ''id'', qq.id, ''stem'', qq.stem');
    execute d;
  end if;
end $$;
