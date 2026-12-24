"use client";
// Offline practice store: lessons, notes, questions with answers, flashcards and diagrams kept in IndexedDB on this device.
import { supabaseBrowser } from "@/lib/supabase/client";
import { nz, nzs, nearAnswer, hasKeywords, numNorm } from "@/lib/offlineGrade";
import { syn } from "@/lib/synonyms";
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

async function getKV<T>(key: string): Promise<T | null> {
  try { const db = await open(); const r = await new Promise<T | null>((ok, no) => { const q = db.transaction("meta").objectStore("meta").get(key); q.onsuccess = () => ok((q.result as T) ?? null); q.onerror = () => no(q.error); }); db.close(); return r; } catch { return null; }
}
async function setKV(key: string, v: unknown) { const db = await open(); const t = db.transaction("meta", "readwrite"); t.objectStore("meta").put(v, key); await done(t); db.close(); }
/** Replace everything saved for these lessons, so rows deleted online disappear here too. */
async function replaceLessons(ids: string[], p: { lessons: OLesson[]; sections: OSection[]; questions: unknown[]; cards: OCard[]; diagrams: ODia[] }) {
  const set = new Set(ids);
  // Step 1: clear the old rows and wait for it to finish. Writing the new rows in the same step lets the clearing pass delete them again.
  const db = await open(); const t1 = db.transaction(["lessons", "sections", "questions", "cards", "diagrams"], "readwrite");
  for (const st of ["sections", "questions", "cards", "diagrams"] as const) {
    const c = t1.objectStore(st).openCursor();
    c.onsuccess = () => { const cur = c.result; if (!cur) return; if (set.has((cur.value as { lesson_id: string }).lesson_id)) cur.delete(); cur.continue(); };
  }
  for (const id of ids) t1.objectStore("lessons").delete(id);
  await done(t1);
  // Step 2: save the new rows.
  const t2 = db.transaction(["lessons", "sections", "questions", "cards", "diagrams"], "readwrite");
  const put = (st: S, rows: unknown[]) => { const o = t2.objectStore(st); for (const r of rows) o.put(r); };
  put("lessons", p.lessons); put("sections", p.sections); put("questions", p.questions); put("cards", p.cards); put("diagrams", p.diagrams);
  await done(t2); db.close();
}

export type SyncResult = "updated" | "uptodate";

/** Check what changed online and download only that. A download that was cut short carries on from where it stopped. */
export async function syncOffline(onProgress?: (p: Progress) => void): Promise<SyncResult> {
  const sb = supabaseBrowser();
  onProgress?.({ phase: "Checking for updates", done: 0, total: 1 });
  const late = new Promise<never>((_, no) => setTimeout(() => no(new Error("no connection")), 25000));   // a dead network must not leave "Checking" on screen for ever
  const [{ data: mods, error: e1 }, { data: ls, error: e2 }, man] = await Promise.race([late, Promise.all([
    sb.from("modules").select("id,code,title,position,course:courses(slug,position)").order("position"),
    sb.from("lessons").select("id,module_id,title,position").eq("status", "published").order("position"),
    sb.rpc("offline_manifest"),
  ])]);
  if (e1 || e2 || !mods || !ls) throw new Error(`course list: ${e1?.message ?? e2?.message ?? "empty"}`);
  const remote = (man.data ?? {}) as Record<string, string>;
  const have = (await getKV<Record<string, string>>("hashes-v2")) ?? {};
  const existing = await getMeta();
  const ids = ls.map((l) => l.id as string);
  const todo = ids.filter((id) => !remote[id] || have[id] !== remote[id]); 
  const gone = Object.keys(have).filter((id) => !remote[id] && !ids.includes(id));
  if (existing && todo.length === 0 && gone.length === 0) { try { localStorage.setItem("xs-offline-chk", String(Date.now())); localStorage.removeItem("xs-offline-pending"); } catch { /* ignore */ } return "uptodate"; }
  try { localStorage.setItem("xs-offline-pending", "1"); } catch { /* ignore */ }
  try { await navigator.storage?.persist?.(); } catch { /* ignore */ }
  const per = 3, batches: string[][] = []; for (let i = 0; i < todo.length; i += per) batches.push(todo.slice(i, i + per));
  const images = new Set<string>(); let bytes = existing?.bytes ?? 0;
  const nq = new Map((existing?.lessons ?? []).map((l) => [l.id, l.nq]));
  const metaFor = (only: (id: string) => boolean): OMeta => ({
    at: Date.now(), bytes,
    mods: mods.map((m) => ({ id: m.id as string, code: m.code as string, title: m.title as string, position: m.position as number, slug: ((m.course as unknown as { slug?: string } | null)?.slug) ?? "" })),
    lessons: ls.filter((l) => only(l.id as string)).map((l) => ({ id: l.id as string, module_id: l.module_id as string, title: l.title as string, position: l.position as number, nq: nq.get(l.id as string) ?? 0 })),
  });
  for (let b = 0; b < batches.length; b++) {
    onProgress?.({ phase: existing ? "Downloading what is new" : "Downloading lessons and questions", done: b, total: batches.length });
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
    try { await replaceLessons(batches[b], p); } catch (e) { throw new Error(`saving: ${e instanceof Error ? e.message : String(e)}`); }
    for (const id of batches[b]) { have[id] = remote[id]; nq.set(id, 0); }
    for (const q of p.questions) nq.set(q.lesson_id, (nq.get(q.lesson_id) ?? 0) + 1);
    await setKV("hashes-v2", have); // saved batch by batch, so an interrupted download keeps what it got
    await setMeta(metaFor((id) => !!have[id]));   // and what it got can be used offline straight away
    for (const q of p.questions) if (q.image) images.add(q.image);
    for (const c of p.cards) { if (c.image) images.add(c.image); if (c.image_back) images.add(c.image_back); }
    for (const d of p.diagrams) { images.add(d.labeled); images.add(d.unlabeled); }
  }
  for (const id of gone) delete have[id];
  await setKV("hashes-v2", have);
  nq.clear(); for (const q of await loadQuestions()) nq.set(q.lesson_id, (nq.get(q.lesson_id) ?? 0) + 1);
  const meta = metaFor(() => true);
  await setMeta(meta);
  try { await prune(new Set(ids)); } catch { /* ignore */ }
  // Pictures: fetching them once lets the service worker keep them for offline use.
  const list = [...images]; let k = 0; let got = 0;
  const worker = async () => { for (;;) { const i = k++; if (i >= list.length) return; try { await fetch(`/media/${list[i]}`); } catch { /* skip */ } got++; if (got % 10 === 0) onProgress?.({ phase: "Saving pictures", done: got, total: list.length }); } };
  await Promise.all([worker(), worker(), worker(), worker()]);
  onProgress?.({ phase: "Done", done: 1, total: 1 });
  try { localStorage.setItem("xs-offline-at", String(meta.at)); localStorage.setItem("xs-offline-chk", String(Date.now())); localStorage.removeItem("xs-offline-pending"); } catch { /* ignore */ }
  return "updated";
}

/** One download job for the whole app. It lives outside any page, so it keeps going while the learner moves around. */
export type Job = { running: boolean; prog: Progress | null; err: string; last: SyncResult | null };
let job: Job = { running: false, prog: null, err: "", last: null };
const subs = new Set<(j: Job) => void>();
const emit = () => subs.forEach((f) => f(job));
export const jobState = () => job;
export function subscribeJob(f: (j: Job) => void) { subs.add(f); return () => { subs.delete(f); }; }
export function startSync(): Promise<void> {
  if (job.running) return Promise.resolve();
  job = { running: true, prog: { phase: "Checking for updates", done: 0, total: 1 }, err: "", last: null }; emit();
  return syncOffline((p) => { job = { ...job, prog: p }; emit(); })
    .then((r) => { job = { running: false, prog: null, err: "", last: r }; })
    .catch((e) => { job = { running: false, prog: null, err: `The download stopped (${e instanceof Error ? e.message : "unknown"}). It will carry on from here next time.`, last: null }; })
    .finally(emit);
}

/** Mirrors the database's grade_explain: enough key points of the model answer must be mentioned. */
function gradeExplain(k: { need?: number; points?: string[][] } | null, r: string): boolean {
  const toks = r.toLowerCase().replace(/(\d),(\d)/g, "$1$2").replace(/[^a-z0-9.]+/g, " ").replace(/\.(?!\d)/g, " ").split(/\s+/).filter(Boolean);
  if (!toks.length || !k?.points) return false;
  const num = /^\d+(\.\d+)?$/;
  const has = (w: string) => num.test(w) ? toks.some((y) => num.test(y) && Math.abs(Number(y) - Number(w)) <= 0.01 * Math.abs(Number(w))) : toks.some((y) => y.slice(0, 6) === w.slice(0, 6));
  return k.points.filter((p) => p.length > 0 && p.filter(has).length >= Math.ceil(p.length * 0.4)).length >= Math.max(1, k.need ?? 1);
}

/** Same checks as the server's check_answer and grade_x, run against the saved answers. */
export type Verdict = { correct: boolean; correct_option_id: string; explanation: string; key?: unknown; option?: string };
export function gradeLocal(q: OQ, resp: unknown): Verdict {
  const ok = q.ok ?? "";
  if (!q.qtype || q.qtype === "mcq") return { correct: ok === resp, correct_option_id: ok, explanation: q.ex };
  const k = q.key; let good = false;
  if (q.qtype === "type") {
    const r = typeof resp === "string" ? resp : ""; const ks = Array.isArray(k) ? (k as unknown[]).map(String) : [];
    good = nz(r).length > 0 && ks.some((a) => nz(a) === nz(r) || nzs(a) === nzs(r) || nearAnswer(a, r) || hasKeywords(a, r) || nz(numNorm(a)) === nz(numNorm(r)) || hasKeywords(numNorm(a), numNorm(r)) || nzs(syn(a)) === nzs(syn(r)) || nearAnswer(syn(a), syn(r)) || hasKeywords(syn(a), syn(r)));
  } else if (q.qtype === "explain") {
    good = gradeExplain(k as { need?: number; points?: string[][] } | null, typeof resp === "string" ? resp : "");
  } else if (q.qtype === "multi") {
    const s = (v: unknown) => JSON.stringify((Array.isArray(v) ? [...v] : []).sort());
    good = s(resp) === s(k);
  } else good = JSON.stringify(resp) === JSON.stringify(k);
  const bad = q.options.find((o) => o.id !== ok)?.id;
  return { correct: good, correct_option_id: (good ? ok : bad) ?? ok, option: (good ? ok : bad) ?? ok, explanation: q.ex, key: k } as Verdict;
}
