"use client";
// Offline practice store: lessons, notes, questions with answers, flashcards and diagrams kept in IndexedDB on this device.
import { supabaseBrowser } from "@/lib/supabase/client";
import { nz, nzs, nearAnswer } from "@/lib/offlineGrade";
import type { SecQ } from "@/components/Sections";

export type OMod = { id: string; code: string; title: string; position: number; slug: string };
export type OLesson = { id: string; module_id: string; title: string; position: number; body: string; objectives: string[] | null };
export type OSection = { id: string; lesson_id: string; position: number; title: string; body: string; summary: string };
export type OQ = SecQ & { lesson_id: string; d: number; position: number; ok: string | null; ex: string; key: unknown };
export type OCard = { id: string; lesson_id: string; front: string; back: string; image?: string | null; image_back?: string | null };
export type ODia = { id: string; lesson_id: string; title: string; labeled: string; unlabeled: string };
export type OMeta = { at: number; mods: OMod[]; lessons: { id: string; module_id: string; title: string; position: number; nq: number }[]; bytes?: number };

const DB = "xenia-offline", V = 1;
const STORES = ["meta", "lessons", "sections", "questions", "cards", "diagrams"] as const;
type S = (typeof STORES)[number];

function open(): Promise<IDBDatabase> {
  return new Promise((ok, no) => {
    const r = indexedDB.open(DB, V);
    r.onupgradeneeded = () => { const db = r.result; for (const s of STORES) if (!db.objectStoreNames.contains(s)) db.createObjectStore(s, s === "meta" ? undefined : { keyPath: "id" }); };
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
}
const done = (t: IDBTransaction) => new Promise<void>((ok, no) => { t.oncomplete = () => ok(); t.onerror = () => no(t.error); t.onabort = () => no(t.error); });
async function putAll(store: S, rows: { id: string }[]) { const db = await open(); const t = db.transaction(store, "readwrite"); const o = t.objectStore(store); for (const r of rows) o.put(r); await done(t); db.close(); }
async function all<T>(store: S): Promise<T[]> { const db = await open(); const r = await new Promise<T[]>((ok, no) => { const q = db.transaction(store).objectStore(store).getAll(); q.onsuccess = () => ok(q.result as T[]); q.onerror = () => no(q.error); }); db.close(); return r; }
export async function getMeta(): Promise<OMeta | null> {
  try { const db = await open(); const r = await new Promise<OMeta | null>((ok, no) => { const q = db.transaction("meta").objectStore("meta").get("meta"); q.onsuccess = () => ok((q.result as OMeta) ?? null); q.onerror = () => no(q.error); }); db.close(); return r; } catch { return null; }
}
async function setMeta(m: OMeta) { const db = await open(); const t = db.transaction("meta", "readwrite"); t.objectStore("meta").put(m, "meta"); await done(t); db.close(); }
export async function clearOffline() { const db = await open(); const t = db.transaction([...STORES], "readwrite"); for (const s of STORES) t.objectStore(s).clear(); await done(t); db.close(); }

/** Drop saved rows of lessons that no longer exist online. */
async function prune(keep: Set<string>) {
  const db = await open(); const t = db.transaction(["lessons", "sections", "questions", "cards", "diagrams"], "readwrite");
  for (const st of ["lessons", "sections", "questions", "cards", "diagrams"] as const) {
    const c = t.objectStore(st).openCursor();
    c.onsuccess = () => { const cur = c.result; if (!cur) return; const v = cur.value as { id: string; lesson_id?: string }; if (!keep.has(st === "lessons" ? v.id : v.lesson_id ?? "")) cur.delete(); cur.continue(); };
  }
  await done(t); db.close();
}

export const loadQuestions = () => all<OQ>("questions");
export const loadLessons = () => all<OLesson>("lessons");
export const loadSections = () => all<OSection>("sections");
export const loadCards = () => all<OCard>("cards");
export const loadDiagrams = () => all<ODia>("diagrams");

export type Progress = { phase: string; done: number; total: number };

/** Download every published lesson's notes, questions, flashcards and diagrams, then warm the image cache. */
export async function syncOffline(onProgress?: (p: Progress) => void): Promise<OMeta> {
  const sb = supabaseBrowser();
  onProgress?.({ phase: "Reading the course list", done: 0, total: 1 });
  const [{ data: mods, error: e1 }, { data: ls, error: e2 }] = await Promise.all([
    sb.from("modules").select("id,code,title,position,course:courses(slug,position)").order("position"),
    sb.from("lessons").select("id,module_id,title,position").eq("status", "published").order("position"),
  ]);
  if (e1 || e2 || !mods || !ls) throw new Error(`course list: ${e1?.message ?? e2?.message ?? "empty"}`);
  const ids = ls.map((l) => l.id as string);
  const per = 3, batches: string[][] = []; for (let i = 0; i < ids.length; i += per) batches.push(ids.slice(i, i + per));
  const counts = new Map<string, number>(); const images = new Set<string>();
  let bytes = 0;
  // Keep what is already saved: new rows are written over the old ones, and the old copy is only tidied once the whole download has worked.
  try { await navigator.storage?.persist?.(); } catch { /* ignore */ }
  for (let b = 0; b < batches.length; b++) {
    onProgress?.({ phase: "Downloading lessons and questions", done: b, total: batches.length });
    let data: unknown = null, error: { message: string } | null = null;
    for (let t = 0; t < 4 && !data; t++) {
      if (t) await new Promise((ok) => setTimeout(ok, 700 * t));
      const r = await sb.rpc("offline_pack", { p_lessons: batches[b] }); data = r.data; error = r.error;
      if (!data && batches[b].length > 1 && t >= 1) { // a heavy batch: fetch its lessons one at a time
        const parts: Record<string, unknown[]> = { lessons: [], sections: [], questions: [], cards: [], diagrams: [] };
        for (const id of batches[b]) { const x = await sb.rpc("offline_pack", { p_lessons: [id] }); if (x.error || !x.data) { error = x.error ?? { message: "empty" }; parts.lessons = []; break; } const d = x.data as Record<string, unknown[]>; for (const k of Object.keys(parts)) parts[k].push(...(d[k] ?? [])); }
        if (parts.lessons.length) { data = parts; error = null; }
      }
    }
    if (error || !data) throw new Error(error?.message ?? "Download failed");
    const p = data as { lessons: OLesson[]; sections: OSection[]; questions: (SecQ & { lesson_id: string })[]; cards: OCard[]; diagrams: ODia[] };
    bytes += JSON.stringify(p).length;
    try { await Promise.all([putAll("lessons", p.lessons), putAll("sections", p.sections), putAll("questions", p.questions as unknown as { id: string }[]), putAll("cards", p.cards), putAll("diagrams", p.diagrams)]); } catch (e) { throw new Error(`saving: ${e instanceof Error ? e.message : String(e)}`); }
    for (const q of p.questions) { counts.set(q.lesson_id, (counts.get(q.lesson_id) ?? 0) + 1); if (q.image) images.add(q.image); }
    for (const c of p.cards) { if (c.image) images.add(c.image); if (c.image_back) images.add(c.image_back); }
    for (const d of p.diagrams) { images.add(d.labeled); images.add(d.unlabeled); }
  }
  const meta: OMeta = {
    at: Date.now(), bytes,
    mods: mods.map((m) => ({ id: m.id as string, code: m.code as string, title: m.title as string, position: m.position as number, slug: ((m.course as unknown as { slug?: string } | null)?.slug) ?? "" })),
    lessons: ls.map((l) => ({ id: l.id as string, module_id: l.module_id as string, title: l.title as string, position: l.position as number, nq: counts.get(l.id as string) ?? 0 })),
  };
  await setMeta(meta);
  try { await prune(new Set(ids)); } catch { /* ignore */ }
  // Pictures: fetching them once lets the service worker keep them for offline use.
  const list = [...images]; let k = 0; let got = 0;
  const worker = async () => { for (;;) { const i = k++; if (i >= list.length) return; try { await fetch(`/media/${list[i]}`); } catch { /* skip */ } got++; if (got % 10 === 0) onProgress?.({ phase: "Saving pictures", done: got, total: list.length }); } };
  await Promise.all([worker(), worker(), worker(), worker()]);
  onProgress?.({ phase: "Done", done: 1, total: 1 });
  try { localStorage.setItem("xs-offline-at", String(meta.at)); } catch { /* ignore */ }
  return meta;
}

/** Same checks as the server's check_answer and grade_x, run against the saved answers. */
export type Verdict = { correct: boolean; correct_option_id: string; explanation: string; key?: unknown; option?: string };
export function gradeLocal(q: OQ, resp: unknown): Verdict {
  const ok = q.ok ?? "";
  if (!q.qtype || q.qtype === "mcq") return { correct: ok === resp, correct_option_id: ok, explanation: q.ex };
  const k = q.key; let good = false;
  if (q.qtype === "type") {
    const r = typeof resp === "string" ? resp : ""; const ks = Array.isArray(k) ? (k as unknown[]).map(String) : [];
    good = nz(r).length > 0 && ks.some((a) => nz(a) === nz(r) || nzs(a) === nzs(r) || nearAnswer(a, r));
  } else if (q.qtype === "multi") {
    const s = (v: unknown) => JSON.stringify((Array.isArray(v) ? [...v] : []).sort());
    good = s(resp) === s(k);
  } else good = JSON.stringify(resp) === JSON.stringify(k);
  const bad = q.options.find((o) => o.id !== ok)?.id;
  return { correct: good, correct_option_id: (good ? ok : bad) ?? ok, option: (good ? ok : bad) ?? ok, explanation: q.ex, key: k } as Verdict;
}
