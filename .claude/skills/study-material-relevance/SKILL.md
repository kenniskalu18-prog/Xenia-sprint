---
name: study-material-relevance
description: Use whenever you add or edit lessons, sections, slides, handwritten decks or textbook pages for any module (ANA, PHS, BCH). Every slide, deck and textbook page shown in a section must be about that section's own topic. Run the audit before pushing.
---

# Study material must match the section

The owner's rule: a lesson on subclavian, axillary and brachial arteries must never show brachial plexus slides or textbook pages. Each section shows only the slides, handwritten notes and textbook pages that cover that section's topic. Nothing generic, nothing "nearby".

## How material reaches a section
- `lesson_sections.slides` (stored JSON) holds hand-picked items.
- `lib/attach.ts` `studyFor()` adds handwritten decks (`OWN_DECKS`) and textbook pages (`BOOK_WORDS`, `BOOK_PAGES`) at render time, and filters stored items.
- `lib/ownSlides.ts` `OWN_KEY` holds the regex that decides which lesson or section a topic belongs to.

## Rules
1. Match on whole topic words. `/brachial/` or `/axill/` are too loose: "axillary artery" is not the axilla, "brachial artery" is not the brachial plexus. Use `\b` and two-word phrases.
2. A new lesson that overlaps an older topic (arteries, veins, nerves, clinical) must be curated: store the exact items in `lesson_sections.slides` and set `"curated": true` on the first item. Curated sections get no automatic additions.
3. A deck is shown once per lesson, in the section whose title it fits best. Decks that fit no section are dropped. Generic textbook entries ("Vishram Singh: Textbook ...") are never shown.
4. Textbook pages need a verified page range in `BOOK_PAGES`. If there is no range for the topic, show none.
5. Never claim material is lecturer-verified.

## Before every push
1. Dump sections: `select m.code, l.position lp, l.title lt, s.position sp, s.title st, slides from lesson_sections ...` to JSON.
2. Run `npx tsx` on a small script that calls `studyFor()` for every section and prints `section title => items`.
3. Read the list. For each section ask: is every item about exactly this topic? Fix `OWN_KEY` or curate the section if not.
4. Do this for every module you touch, and for any module when you change `OWN_KEY`, `BOOK_WORDS` or `attach.ts`.
