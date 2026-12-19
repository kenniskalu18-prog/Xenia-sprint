-- Switch the class shown on your leaderboard between classes you own or help run.
create or replace function public.switch_class(p_cohort uuid) returns jsonb language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is null then raise exception 'sign in'; end if;
  if not public._owns(p_cohort) then raise exception 'not allowed'; end if;
  update profiles set cohort_id = p_cohort where id = auth.uid();
  return jsonb_build_object('ok', true);
end $$;
grant execute on function public.switch_class(uuid) to authenticated;
