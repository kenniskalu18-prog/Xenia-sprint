-- Per-learner ticks for library items (videos, slides, textbooks) and the module totals used for the percentage on the library home.
create table if not exists public.library_progress (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  item_key text not null check (char_length(item_key) between 3 and 200),
  module_code text,
  created_at timestamptz not null default now(),
  primary key (user_id, item_key)
);
create table if not exists public.library_totals (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  module_code text not null,
  total int not null check (total >= 0),
  primary key (user_id, module_code)
);
alter table public.library_progress enable row level security;
alter table public.library_totals enable row level security;
create policy lp_select on public.library_progress for select to authenticated using (user_id = auth.uid());
create policy lp_insert on public.library_progress for insert to authenticated with check (user_id = auth.uid());
create policy lp_delete on public.library_progress for delete to authenticated using (user_id = auth.uid());
create policy lt_select on public.library_totals for select to authenticated using (user_id = auth.uid());
create policy lt_insert on public.library_totals for insert to authenticated with check (user_id = auth.uid());
create policy lt_update on public.library_totals for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, delete on public.library_progress to authenticated;
grant select, insert, update on public.library_totals to authenticated;
