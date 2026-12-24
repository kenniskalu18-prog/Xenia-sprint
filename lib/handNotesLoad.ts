import type { SupabaseClient } from "@supabase/supabase-js";
import { OWN_DECKS } from "@/lib/ownSlides";
import type { HandData } from "@/lib/handNotes";

type Row = { id: string; title: string; body: string | null; summary: string | null; lessons: { title: string; modules: { code: string } } };
const COLS = "id,title,body,summary,lessons!inner(title,modules!inner(code))";

async function shape(sb: SupabaseClient, s: Row): Promise<HandData> {
  const { data } = await sb.from("flashcards").select("front,back").eq("section_id", s.id).order("position").limit(200);
  return { module: s.lessons.modules.code, lesson: s.lessons.title, title: s.title, body: s.body ?? "", summary: s.summary ?? "", cards: (data ?? []) as HandData["cards"] };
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
