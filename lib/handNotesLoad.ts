import type { SupabaseClient } from "@supabase/supabase-js";
import { OWN_DECKS } from "@/lib/ownSlides";
import type { HandData } from "@/lib/handNotes";

type Row = { id: string; lesson_id: string; title: string; body: string | null; summary: string | null; lessons: { title: string; thumb: string | null; modules: { code: string } } };
const COLS = "id,lesson_id,title,body,summary,lessons!inner(title,thumb,modules!inner(code))";

// Small drawn tiles and covers are not reference pictures.
const PLAIN = /^(mod|bt|sc|p|q|b203|bch203|bch205|b|pdf)-/;
const words = (t: string) => new Set(t.toLowerCase().match(/[a-z]{4,}/g) ?? []);

async function shape(sb: SupabaseClient, s: Row): Promise<HandData> {
  const [{ data: f }, { data: dc }] = await Promise.all([
    sb.from("flashcards").select("front,back,image").eq("section_id", s.id).order("position").limit(200),
    sb.from("diagram_cards").select("title,labeled").eq("lesson_id", s.lesson_id).order("position").limit(60),
  ]);
  const cards = (f ?? []) as { front: string; back: string; image: string | null }[];
  // The lesson's labelled diagrams that share the most words with this section come first.
  const about = words(`${s.title} ${s.body ?? ""}`);
  const drawn = ((dc ?? []) as { title: string; labeled: string }[]).map((x) => ({ x, n: [...words(x.title)].filter((w) => about.has(w)).length }))
    .sort((a, b) => b.n - a.n).filter((r, i) => r.n > 0 || i < 1).slice(0, 3).map((r) => ({ name: r.x.labeled, caption: r.x.title }));
  const seen = new Set(drawn.map((p) => p.name));
  const fromCards = cards.filter((c) => c.image && !PLAIN.test(c.image) && !seen.has(c.image) && seen.add(c.image)).slice(0, 3)
    .map((c) => ({ name: c.image as string, caption: c.back.length <= 70 ? c.back : c.front.length <= 70 ? c.front : "" }));
  return { module: s.lessons.modules.code, lesson: s.lessons.title, title: s.title, body: s.body ?? "", summary: s.summary ?? "", cards, hero: s.lessons.thumb ?? undefined, pictures: [...drawn, ...fromCards] };
}

export async function loadSection(sb: SupabaseClient, sectionId: string): Promise<HandData | null> {
  const { data } = await sb.from("lesson_sections").select(COLS).eq("id", sectionId).maybeSingle();
  return data ? shape(sb, data as unknown as Row) : null;
}

/** The section a written deck was made from. Null keeps the ready-made file (PHS 201a decks come from class notes). */
export async function loadDeck(sb: SupabaseClient, id: string): Promise<HandData | null> {
  const d = OWN_DECKS.find((x) => x.id === id);
  if (!d || !d.sub.startsWith("Written notes") || d.module === "PHS 201a") return null;
  const { data } = await sb.from("lesson_sections").select(COLS).ilike("title", d.title.replace(/[\\%_]/g, "\\$&")).eq("lessons.modules.code", d.module).limit(5);
  const rows = (data ?? []) as unknown as Row[];
  const s = rows.find((r) => r.lessons.title.toLowerCase() === d.topic.toLowerCase()) ?? (rows.length === 1 ? rows[0] : null);
  return s ? shape(sb, s) : null;
}
