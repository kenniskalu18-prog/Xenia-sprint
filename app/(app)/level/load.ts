import { readFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import path from "node:path";
import type { SupabaseClient } from "@supabase/supabase-js";

type Row = Record<string, unknown>;
type Seed = Record<"courses" | "modules" | "lessons" | "sections" | "cards" | "questions" | "options" | "answers", Row[]>;

/** Adds the JUPEB lessons with the signed-in admin's own access. Safe to run again: rows already there are left alone. */
export async function loadJupeb(sb: SupabaseClient): Promise<string | null> {
  const seed = JSON.parse(gunzipSync(await readFile(path.join(process.cwd(), "private-assets/jupeb/seed.json.gz"))).toString()) as Seed;
  const tables: [keyof Seed, string, string, number][] = [
    ["courses", "courses", "id", 50], ["modules", "modules", "id", 50], ["lessons", "lessons", "id", 100],
    ["sections", "lesson_sections", "id", 100], ["cards", "flashcards", "id", 600], ["questions", "questions", "id", 300],
    ["options", "question_options", "id", 800], ["answers", "question_answers", "question_id", 500],
  ];
  for (const [key, table, id, size] of tables) {
    for (let i = 0; i < seed[key].length; i += size) {
      const { error } = await sb.from(table).upsert(seed[key].slice(i, i + size), { onConflict: id, ignoreDuplicates: true });
      if (error) return `${table}: ${error.message}`;
    }
  }
  // Questions go live only after their options and answers exist; the course itself goes last.
  for (const key of ["questions", "lessons", "modules", "courses"] as const) {
    const ids = seed[key].map((r) => r.id as string);
    for (let i = 0; i < ids.length; i += 150) {
      const { error } = await sb.from(key).update({ status: "published" }).in("id", ids.slice(i, i + 150)).eq("status", "draft");
      if (error) return `${key}: ${error.message}`;
    }
  }
  return null;
}
