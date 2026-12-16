-- Duolingo-style lives: one heart is lost per wrong answer, checked live in the quiz.
create or replace function public.lose_heart() returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then return null; end if;
  perform public.my_hearts();
  update profiles set hearts = greatest(0, hearts - 1),
    hearts_at = case when hearts = 5 then now() else hearts_at end where id = uid;
  return public.my_hearts();
end $$;
revoke all on function public.lose_heart() from public, anon;
grant execute on function public.lose_heart() to authenticated;
