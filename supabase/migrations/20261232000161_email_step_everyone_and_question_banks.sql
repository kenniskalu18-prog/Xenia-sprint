-- Applied 2026-12-24.
-- 1. Every account finishes signing in from its email (Play Store reviewer excepted).
create or replace function public.require_email_step() returns void language plpgsql security definer set search_path = public as $$
declare c jsonb := nullif(current_setting('request.jwt.claims', true), '')::jsonb;
begin
  if c is null or c->>'role' is distinct from 'authenticated' then return; end if;
  if exists (select 1 from jsonb_array_elements(coalesce(c->'amr', '[]'::jsonb)) a where a->>'method' in ('otp', 'magiclink', 'recovery', 'email/signup')) then return; end if;
  if c->>'email' = 'playreview@xeniasprint.com' and not exists (select 1 from public.user_roles where user_id = (c->>'sub')::uuid and role <> 'student') then return; end if;
  raise exception 'Confirm this sign-in from your email first' using errcode = '42501';
end $$;

-- 2. Question banks: helpers _card_text, _card_stem and _bank_from_cards(module) build DRAFT questions from flashcards
--    (source_ref "AI-written, built from the lesson flashcards..."). Their definitions live in the database
--    (migrations bank_from_flashcards_helper and bank_from_flashcards_cleaner). Nothing is published by them.

-- 3. publish_module_drafts publishes at most 1500 questions per tap.
