-- Accepting a shared item works once; returns whether this call did the accepting.
drop function if exists public.shared_accept(uuid);
create function public.shared_accept(p_id uuid) returns boolean
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update shared_items set accepted = true where id = p_id and to_user = auth.uid() and accepted = false;
  get diagnostics n = row_count;
  return n > 0;
end $$;
revoke all on function public.shared_accept(uuid) from public, anon;
grant execute on function public.shared_accept(uuid) to authenticated;

-- What I have sent, and whether it was accepted.
create or replace function public.shared_sent() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'kind', s.kind, 'title', s.title, 'accepted', s.accepted,
    'created_at', s.created_at, 'to_name', coalesce(p.display_name, 'Friend')) order by s.created_at desc), '[]'::jsonb)
  from shared_items s left join profiles p on p.id = s.to_user
  where s.from_user = auth.uid() and s.kind = 'timetable';
$$;
revoke all on function public.shared_sent() from public, anon;
grant execute on function public.shared_sent() to authenticated;
