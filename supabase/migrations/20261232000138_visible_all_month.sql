-- A prize needs the person visible on the General leaderboard for the whole month. Every time someone hides is remembered.
create table if not exists public.board_hidden (user_id uuid not null references auth.users(id) on delete cascade, hidden_at timestamptz not null default now(), shown_at timestamptz);
create index if not exists board_hidden_user on public.board_hidden(user_id);
alter table public.board_hidden enable row level security;
create or replace function public._note_hidden() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if coalesce(old.show_on_general, true) and not coalesce(new.show_on_general, true) then insert into board_hidden(user_id) values (new.id);
  elsif not coalesce(old.show_on_general, true) and coalesce(new.show_on_general, true) then update board_hidden set shown_at = now() where user_id = new.id and shown_at is null; end if;
  return new;
end $$;
revoke all on function public._note_hidden() from public, anon, authenticated;
drop trigger if exists note_hidden on public.profiles;
create trigger note_hidden after update of show_on_general on public.profiles for each row execute function public._note_hidden();
insert into public.board_hidden(user_id) select p.id from public.profiles p where not coalesce(p.show_on_general, true)
  and not exists (select 1 from public.board_hidden h where h.user_id = p.id and h.shown_at is null);

do $do$
declare f text;
begin
  f := pg_get_functiondef('public._award_month(date)'::regprocedure);
  if position('board_hidden' in f) = 0 then
    if position('and coalesce(p.show_on_general, true)' in f) = 0 or position('if hi > now() then return 0; end if;' in f) = 0 then raise exception '_award_month has changed'; end if;
    f := replace(f, 'and coalesce(p.show_on_general, true)', 'and coalesce(p.show_on_general, true)
        and not exists (select 1 from board_hidden h where h.user_id = r.user_id and h.hidden_at < hi and coalesce(h.shown_at, ''infinity'') > lo)');
    -- Counting for prizes starts in January 2027.
    f := replace(f, 'if hi > now() then return 0; end if;', 'if hi > now() or p_month < date ''2027-01-01'' then return 0; end if;');
    execute f;
  end if;
  f := pg_get_functiondef('public.month_board()'::regprocedure);
  if position('''school''' in f) = 0 then
    if position('p.username, p.avatar,' in f) = 0 or position('''tier'', tier,' in f) = 0 then raise exception 'month_board has changed'; end if;
    f := replace(f, 'p.username, p.avatar,', 'p.username, p.avatar, case when p.show_school then p.school end school,');
    execute replace(f, '''tier'', tier,', '''tier'', tier, ''school'', school,');
  end if;
end $do$;
