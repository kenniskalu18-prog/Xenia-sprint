-- Quiz yourself on your own text: pasted text or a note becomes a private set of questions and flashcards, which can be shared by link.
-- The questions are made in the browser and stored with the set; the set's module keeps them with that module's practice. They are NOT added to the
-- shared question bank (machine-made questions from unchecked text are not reviewed).
create table if not exists public.text_sets (
  id uuid primary key default gen_random_uuid(), owner uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80), module_code text check (module_code is null or char_length(module_code) <= 12),
  body text not null check (char_length(body) <= 400000),
  qs jsonb not null default '[]'::jsonb, cards jsonb not null default '[]'::jsonb,
  share_code text unique, created_at timestamptz not null default now());
create table if not exists public.text_set_results (
  id uuid primary key default gen_random_uuid(), set_id uuid not null references public.text_sets(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade, score int not null check (score >= 0), total int not null check (total > 0),
  shared boolean not null default false, created_at timestamptz not null default now());
alter table public.text_sets enable row level security; alter table public.text_set_results enable row level security;
create policy text_sets_own on public.text_sets for all to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
create policy text_results_own on public.text_set_results for select to authenticated using (user_id = auth.uid());

create or replace function public.text_set_save(p_title text, p_module text, p_body text, p_qs jsonb, p_cards jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); v uuid;
begin
  if uid is null then raise exception 'not signed in'; end if;
  if jsonb_typeof(p_qs) <> 'array' or jsonb_typeof(p_cards) <> 'array' or jsonb_array_length(p_qs) > 400 or jsonb_array_length(p_cards) > 400 then raise exception 'too big'; end if;
  if (select count(*) from text_sets where owner = uid) >= 200 then raise exception 'too many sets'; end if;
  insert into text_sets(owner, title, module_code, body, qs, cards) values (uid, left(trim(p_title), 80), nullif(left(p_module, 12), ''), p_body, p_qs, p_cards) returning id into v;
  return v;
end $$;

create or replace function public.text_set_share(p_id uuid) returns text
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); c text;
begin
  if uid is null then raise exception 'not signed in'; end if;
  select share_code into c from text_sets where id = p_id and owner = uid;
  if not found then raise exception 'not yours'; end if;
  if c is null then
    c := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));
    update text_sets set share_code = c where id = p_id;
  end if;
  return c;
end $$;

create or replace function public.text_set_delete(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin delete from text_sets where id = p_id and owner = auth.uid(); end $$;

-- Anyone signed in can open a shared set by its code (never the pasted body).
create or replace function public.text_set_open(p_code text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare s text_sets; nm text;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into s from text_sets where share_code = upper(trim(p_code));
  if not found then return jsonb_build_object('ok', false); end if;
  select display_name into nm from profiles where id = s.owner;
  return jsonb_build_object('ok', true, 'id', s.id, 'title', s.title, 'by', nm, 'qs', s.qs, 'cards', s.cards, 'mine', s.owner = auth.uid());
end $$;

create or replace function public.text_set_submit(p_set uuid, p_score int, p_total int, p_share boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if p_total <= 0 or p_score < 0 or p_score > p_total then return; end if;
  if not exists (select 1 from text_sets where id = p_set and (owner = auth.uid() or share_code is not null)) then return; end if;
  insert into text_set_results(set_id, user_id, score, total, shared) values (p_set, auth.uid(), p_score, p_total, coalesce(p_share, false));
end $$;

-- The owner sees the results of people who ticked "share my result".
create or replace function public.text_set_results(p_set uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not exists (select 1 from text_sets where id = p_set and owner = auth.uid()) then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('name', p.display_name, 'username', p.username, 'score', r.score, 'total', r.total, 'at', r.created_at) order by r.created_at desc)
    from text_set_results r join profiles p on p.id = r.user_id where r.set_id = p_set and r.shared and r.user_id <> auth.uid()), '[]'::jsonb);
end $$;
grant execute on function public.text_set_save(text,text,text,jsonb,jsonb), public.text_set_share(uuid), public.text_set_delete(uuid), public.text_set_open(text), public.text_set_submit(uuid,int,int,boolean), public.text_set_results(uuid) to authenticated;
