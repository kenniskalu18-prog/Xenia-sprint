-- In-app class invites: a class admin sends people a notification with the class code.
create or replace function public.class_invite(p_cohort uuid, p_users uuid[]) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); u uuid; sent int := 0; nm text; cn text; cd text;
begin
  if uid is null or not _owns(p_cohort) then return jsonb_build_object('ok', false); end if;
  select name into cn from cohorts where id = p_cohort;
  select i.code into cd from invite_codes i where i.cohort_id = p_cohort and i.active order by i.created_at desc limit 1;
  select display_name into nm from profiles where id = uid;
  foreach u in array coalesce(p_users, '{}') loop
    exit when sent >= 100;
    continue when u = uid or exists (select 1 from class_members where cohort_id = p_cohort and user_id = u);
    continue when exists (select 1 from notifications where user_id = u and kind = 'class_invite' and ref = p_cohort::text and created_at > now() - interval '1 day');
    insert into notifications(user_id, kind, title, body, link, actor_id, ref) values (u, 'class_invite', 'Class invite', coalesce(nm, 'A friend') || ' invited you to join ' || coalesce(cn, 'a class') || coalesce('. Class code ' || cd, ''), '/class', uid, p_cohort::text);
    sent := sent + 1;
  end loop;
  return jsonb_build_object('ok', true, 'sent', sent);
end $$;
grant execute on function public.class_invite(uuid, uuid[]) to authenticated;
