create table if not exists public.note_books (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 60), module_code text check (module_code is null or char_length(module_code) <= 12),
  paper text not null default 'lined' check (paper in ('lined','plain','grid')), color text not null default 'blue' check (color in ('blue','green','orange','purple','pink','yellow')),
  created_at timestamptz not null default now());
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  book_id uuid not null references public.note_books(id) on delete cascade,
  title text not null default '' check (char_length(title) <= 80), html text not null default '' check (char_length(html) <= 120000),
  sticky boolean not null default false, color text not null default 'yellow' check (color in ('blue','green','orange','purple','pink','yellow')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create index if not exists notes_book_idx on public.notes(book_id, updated_at desc);
alter table public.note_books enable row level security; alter table public.notes enable row level security;
create policy note_books_own on public.note_books for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy notes_own on public.notes for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and exists (select 1 from public.note_books b where b.id = book_id and b.user_id = auth.uid()));
create or replace function public.note_clip(p_note uuid, p_html text) returns jsonb language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is null or char_length(coalesce(p_html,'')) > 20000 then return jsonb_build_object('ok', false); end if;
  update notes set html = left(html || p_html, 120000), updated_at = now() where id = p_note and user_id = auth.uid();
  return jsonb_build_object('ok', found);
end $$;
grant execute on function public.note_clip(uuid, text) to authenticated;
