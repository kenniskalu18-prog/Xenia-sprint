-- Staff show on the Everyone board like anyone else. _award_month still leaves them out of the prizes.
do $do$
declare f text;
begin
  f := pg_get_functiondef('public.month_board()'::regprocedure);
  execute regexp_replace(f, '\s+and not exists \(select 1 from user_roles u where u\.user_id = p\.id and u\.role::text <> ''student''\)', '');
end $do$;
