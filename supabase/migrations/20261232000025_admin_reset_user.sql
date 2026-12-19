-- Admin: reset one person's XP and progress (their account, class and roles stay).
create or replace function public.admin_reset_user(p_user uuid, p_what text default 'all')
returns void language plpgsql security definer set search_path = public as $$
declare t text;
  xp_tables text[] := array['xp_events','daily_activity','practice_log','league_state','streak_freeze_days'];
  all_tables text[] := array['quiz_attempts','quiz_sessions','quiz_violations','answer_log','lesson_progress','section_progress','check_progress','legendary_done','library_progress','library_totals','usage_minutes','user_achievements','chest_claims'];
begin
  if not public.is_admin() then raise exception 'Administrators only'; end if;
  perform public._admin_claim();
  foreach t in array xp_tables loop execute format('delete from public.%I where %s = $1', t, 'user_id') using p_user; end loop;
  update public.streak_state set freezes = 0, awarded_upto = 0, seen = 0, saved_days = 0, earned_new = false where user_id = p_user;
  if p_what = 'all' then
    foreach t in array all_tables loop execute format('delete from public.%I where user_id = $1', t) using p_user; end loop;
    update public.wallet set gems = 0, gold = 0 where user_id = p_user;
  end if;
end $$;
revoke all on function public.admin_reset_user(uuid, text) from public, anon;
grant execute on function public.admin_reset_user(uuid, text) to authenticated;
