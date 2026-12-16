-- Hearts (lives): max 5, one regenerates every 20 minutes. Lost after a quiz: 1 per 4 wrong answers.
alter table public.profiles add column if not exists hearts smallint not null default 5 check (hearts between 0 and 5);
alter table public.profiles add column if not exists hearts_at timestamptz not null default now();

create or replace function public.my_hearts() returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); h int; t timestamptz; e int;
begin
  if uid is null then return null; end if;
  select hearts, hearts_at into h, t from profiles where id = uid for update;
  if h is null then return null; end if;
  e := floor(extract(epoch from (now() - t)) / 1200);
  if e > 0 and h < 5 then
    h := least(5, h + e);
    t := case when h = 5 then now() else t + (e * interval '20 minutes') end;
    update profiles set hearts = h, hearts_at = t where id = uid;
  elsif h = 5 then
    t := now();
  end if;
  return jsonb_build_object('hearts', h, 'next_in', case when h >= 5 then 0 else greatest(0, 1200 - floor(extract(epoch from (now() - t)))::int) end);
end $$;

create or replace function public.lose_hearts(p_wrong int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); lost int := least(5, greatest(0, p_wrong / 4)); h int;
begin
  if uid is null then return null; end if;
  perform public.my_hearts();
  if lost > 0 then
    update profiles set hearts = greatest(0, hearts - lost),
      hearts_at = case when hearts = 5 then now() else hearts_at end where id = uid;
  end if;
  return public.my_hearts();
end $$;

revoke all on function public.my_hearts() from public, anon;
revoke all on function public.lose_hearts(int) from public, anon;
grant execute on function public.my_hearts() to authenticated;
grant execute on function public.lose_hearts(int) to authenticated;
