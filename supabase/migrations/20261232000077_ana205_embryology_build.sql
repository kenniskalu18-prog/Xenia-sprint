-- ANA 205 General Embryology: map structure and content (applied live through the Supabase connector; this file is a record).
-- Map (24 rows): 18 lessons, 5 clinical levels (45, 85, 125, 155, 185) and the final boss (2000). Existing lessons moved to 50, 60, 70, 80 and 2000.
-- Order follows the CCMAS outline: gametogenesis, ovarian and uterine cycles, fertilization to week 2, gastrulation, neurulation, somites, folding,
-- fetal membranes, placenta, cord and twinning, limbs, teratology, anomalies and syndromes.
-- Content was loaded with public._gen_many(jsonb) (a wrapper around _gen_lesson, see 20261230000001_content_loader_helpers.sql):
-- each lesson has 3 sections of facts that generate flashcards and questions; clinical levels hold patient-case questions; the boss is filled with _fill_boss.
-- All questions are AI-written practice questions, not lecturer verified. Videos are attached to 13 sections from the owner's watch list
-- (only videos whose YouTube link could be confirmed are attached).
create or replace function public._gen_many(p jsonb) returns jsonb language sql security definer set search_path to 'public' as $$ select jsonb_agg(public._gen_lesson(e)) from jsonb_array_elements(p) e $$;
