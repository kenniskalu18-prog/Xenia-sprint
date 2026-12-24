-- A friend's code can only be used in the first 7 days of a new account (and only ever once: referrals.referee is the primary key).
do $do$ declare f regprocedure; d text; begin
  foreach f in array array['public.invite_accept(text)'::regprocedure, 'public.my_referrals()'::regprocedure] loop
    d := pg_get_functiondef(f);
    if position('interval ''14 days''' in d) = 0 then raise exception '% has changed', f; end if;
    execute replace(d, 'interval ''14 days''', 'interval ''7 days''');
  end loop;
end $do$;
