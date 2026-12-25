import type { SupabaseClient } from "@supabase/supabase-js";
import { BOOKS, HISTO_BOOKS, BOOK_PAGES } from "@/lib/ownSlides";
import { DRIVE_COPIES } from "@/lib/driveCopies";

/** Textbooks are locked for everyone except admins. Set to false to open them again (and drop the textbook_lock policy). */
export const TEXTBOOKS_LOCKED = true;

export async function textbooksHidden(sb: SupabaseClient) {
  return TEXTBOOKS_LOCKED && (await sb.rpc("is_admin")).data !== true;
}

const KNOWN = new Set<string>([...Object.values(BOOKS).flat().map((b) => b.id), ...Object.values(HISTO_BOOKS).map((b) => b.id), ...Object.keys(BOOK_PAGES)]);
for (const [from, to] of Object.entries(DRIVE_COPIES)) if (KNOWN.has(from)) KNOWN.add(to);

/** True when this file is a textbook and this user may not open it. */
export async function textbookLocked(sb: SupabaseClient, id: string) {
  if (!(await textbooksHidden(sb))) return false;
  if (KNOWN.has(id)) return true;
  const { data } = await sb.from("lesson_sections").select("id").contains("slides", JSON.stringify([{ id, kind: "textbook" }])).limit(1);
  return !!data?.length;
}
