-- Textbooks are locked for everyone except admins. To open them again: drop policy textbook_lock on public.library_items;
-- and set TEXTBOOKS_LOCKED to false in lib/textbookLock.ts.
create policy textbook_lock on public.library_items as restrictive for select
  using (kind <> 'textbook' or (select public.is_admin()));
