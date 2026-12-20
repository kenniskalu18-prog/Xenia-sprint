-- Short share links for Blitz and flashcards. Whoever opens a link may tick "let the owner see my result" before submitting.
create table if not exists public.share_links (
  code text primary key, owner uuid not null references auth.users(id) on delete cascade,
  path text not null check (char_length(path) <= 1500 and (path like '/blitz/%' or path like '/flashcards/%')),
  label text not null default '', created_at timestamptz not null default now(), unique (owner, path));
create table if not exists public.link_results (
  id uuid primary key default gen_random_uuid(), code text not null references public.share_links(code) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade, score int not null check (score >= 0), total int not null check (total > 0),
  shared boolean not null default false, created_at timestamptz not null default now());
alter table public.share_links enable row level security; alter table public.link_results enable row level security;
create policy share_links_own on public.share_links for select to authenticated using (owner = auth.uid());
create policy link_results_own on public.link_results for select to authenticated using (user_id = auth.uid());

create or replace function public.share_link_make(p_path text, p_label text) returns text
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); c text;
begin
  if uid is null then raise exception 'not signed in'; end if;
  if p_path is null or not (p_path like '/blitz/%' or p_path like '/flashcards/%') or char_length(p_path) > 1500 or p_path ~ '[[:space:]]' or p_path ~ '//' then raise exception 'bad path'; end if;
  select code into c from share_links where owner = uid and path = p_path;
  if c is null then
    if (select count(*) from share_links where owner = uid) >= 300 then raise exception 'too many links'; end if;
    c := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 7));
    insert into share_links(code, owner, path, label) values (c, uid, p_path, left(coalesce(p_label, ''), 80));
  end if;
  return c;
end $$;

create or replace function public.share_link_open(p_code text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare s share_links; nm text;
begin
  select * into s from share_links where code = upper(trim(p_code));
  if not found then return jsonb_build_object('ok', false); end if;
  select display_name into nm from profiles where id = s.owner;
  return jsonb_build_object('ok', true, 'path', s.path, 'label', s.label, 'by', nm, 'mine', s.owner = auth.uid());
end $$;

create or replace function public.link_result_submit(p_code text, p_score int, p_total int, p_share boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if p_total <= 0 or p_score < 0 or p_score > p_total then return; end if;
  if not exists (select 1 from share_links where code = upper(trim(p_code))) then return; end if;
  insert into link_results(code, user_id, score, total, shared) values (upper(trim(p_code)), auth.uid(), p_score, p_total, coalesce(p_share, false));
end $$;

-- The owner's links with the results people chose to share.
create or replace function public.my_share_links() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('code', l.code, 'label', l.label, 'path', l.path, 'at', l.created_at,
    'plays', (select count(*) from link_results r where r.code = l.code and r.user_id <> l.owner),
    'results', coalesce((select jsonb_agg(jsonb_build_object('name', p.display_name, 'username', p.username, 'score', r.score, 'total', r.total, 'at', r.created_at) order by r.created_at desc)
      from link_results r join profiles p on p.id = r.user_id where r.code = l.code and r.shared and r.user_id <> l.owner), '[]'::jsonb))
    order by l.created_at desc), '[]'::jsonb)
  from share_links l where l.owner = auth.uid();
$$;
grant execute on function public.share_link_make(text,text), public.share_link_open(text), public.link_result_submit(text,int,int,boolean), public.my_share_links() to authenticated;
