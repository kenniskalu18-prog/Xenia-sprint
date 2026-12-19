alter table public.announcements add column if not exists published_at timestamptz;
update public.announcements set published_at = created_at where published and published_at is null;

-- Publish a message to every learner: it lands in their notifications and opens once as a pop-up. Unpublishing takes it back.
create or replace function public.announcement_publish(p_id uuid, p_publish boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a announcements; n int := 0;
begin
  if not public.is_admin() then return jsonb_build_object('ok', false, 'why', 'admin'); end if;
  select * into a from announcements where id = p_id;
  if not found then return jsonb_build_object('ok', false, 'why', 'none'); end if;
  if p_publish then
    update announcements set published = true, published_at = coalesce(published_at, now()) where id = p_id;
    insert into notifications(user_id, kind, title, body, link, ref)
      select p.id, 'announcement', a.title, nullif(a.body, ''), '/notifications', a.id::text from profiles p
      where not exists (select 1 from notifications x where x.user_id = p.id and x.kind = 'announcement' and x.ref = a.id::text);
    get diagnostics n = row_count;
  else
    update announcements set published = false where id = p_id;
    delete from notifications where kind = 'announcement' and ref = a.id::text;
  end if;
  return jsonb_build_object('ok', true, 'sent', n);
end $$;
revoke all on function public.announcement_publish(uuid, boolean) from public, anon;
grant execute on function public.announcement_publish(uuid, boolean) to authenticated;
