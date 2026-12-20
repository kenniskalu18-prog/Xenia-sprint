-- Everyone is on the leaderboard from sign-up (they can hide themselves in Settings > Privacy).
create or replace function public._enrol_new_profile() returns trigger language plpgsql security definer set search_path = public as $$
begin perform public.league_enrol(new.id); return new; end $$;
drop trigger if exists profiles_enrol_league on public.profiles;
create trigger profiles_enrol_league after insert on public.profiles for each row execute function public._enrol_new_profile();

-- Opening an invite link makes the two people follow each other, so they can start a Friend Streak.
create or replace function public.invite_accept(p_username text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); t profiles;
begin
  if uid is null then return jsonb_build_object('ok', false); end if;
  select * into t from profiles where lower(username) = lower(trim(p_username));
  if not found or t.id = uid then return jsonb_build_object('ok', false); end if;
  if exists (select 1 from user_blocks where (blocker = t.id and blocked = uid) or (blocker = uid and blocked = t.id)) then return jsonb_build_object('ok', false); end if;
  insert into follows(follower, followee) values (uid, t.id), (t.id, uid) on conflict do nothing;
  return jsonb_build_object('ok', true, 'name', t.display_name, 'username', t.username);
end $$;
grant execute on function public.invite_accept(text) to authenticated;
