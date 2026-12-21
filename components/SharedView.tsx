"use client";
import Link from "next/link";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { cleanHtml } from "@/lib/notes";
import { load, save, type Session } from "@/lib/planner";
import { Icon } from "@/components/Icons";

type NoteIn = { title?: string; html?: string; sticky?: boolean; color?: string };
type Item = { id: string; kind: "book" | "note" | "timetable"; title: string; accepted: boolean; from_name: string; from_username: string; payload: { book?: { title?: string; module_code?: string | null; paper?: string; color?: string }; notes?: NoteIn[]; sessions?: Partial<Session>[] } };
const str = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : "");

export function SharedView({ item, userId }: { item: Item; userId: string }) {
  const [done, setDone] = useState(item.accepted); const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [dest, setDest] = useState(item.kind === "timetable" ? "/planner" : "/planner/notes");
  const p = item.payload ?? {}; const count = item.kind === "timetable" ? (p.sessions?.length ?? 0) : (p.notes?.length ?? 0);
  const accept = async () => {
    setBusy(true); setErr(""); const sb = supabaseBrowser();
    try {
      const { data: first, error: ae } = await sb.rpc("shared_accept", { p_id: item.id });
      if (ae) throw new Error("accept");
      if (first === false) { setDone(true); setBusy(false); return; }
      if (item.kind === "timetable") {
        const cur = load(userId); const add: Session[] = (p.sessions ?? []).slice(0, 60).map((s, i) => ({ id: `sh${Date.now().toString(36)}${i}`, course: str(s.course, 20), goal: str(s.goal, 120), days: Array.isArray(s.days) ? s.days.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6) : [], start: /^\d{2}:\d{2}$/.test(str(s.start, 5)) ? str(s.start, 5) : "18:00", mins: Math.min(600, Math.max(5, Number(s.mins) || 30)), remind: typeof s.remind === "number" ? s.remind : null }));
        const sig = (s: Session) => `${s.course}|${s.goal}|${[...s.days].sort().join(",")}|${s.start}|${s.mins}`;
        const have = new Set(cur.sessions.map(sig)); const fresh = add.filter((s) => { const k = sig(s); if (have.has(k)) return false; have.add(k); return true; });
        save(userId, { ...cur, sessions: [...cur.sessions, ...fresh] }); setDest("/planner");
      } else {
        const b = p.book ?? {}; const paper = ["lined", "plain", "grid"].includes(str(b.paper, 8)) ? str(b.paper, 8) : "lined";
        const { data: nb, error } = await sb.from("note_books").insert({ user_id: userId, title: `${str(b.title || item.title, 70)} (from ${item.from_name.slice(0, 20)})`, module_code: str(b.module_code, 12) || null, paper, color: str(b.color, 20) || "blue" }).select("id").single();
        if (error || !nb) throw new Error("book");
        const rows = (p.notes ?? []).slice(0, 200).map((n) => ({ user_id: userId, book_id: nb.id, title: str(n.title, 80), html: cleanHtml(str(n.html, 200000)), sticky: !!n.sticky, color: str(n.color, 20) || "yellow" }));
        if (rows.length) { const { error: e2 } = await sb.from("notes").insert(rows); if (e2) throw new Error("notes"); }
        setDest("/planner/notes");
      }
      setDone(true);
    } catch { setErr("Could not save it. Try again."); }
    setBusy(false);
  };
  const what = item.kind === "book" ? "a notebook" : item.kind === "note" ? "a note" : "a timetable";
  return (<div className="max-w-md mx-auto py-6 space-y-4">
    <div className="rounded-3xl border-2 border-line bg-paper p-5 space-y-3 text-center">
      <div className="mx-auto grid size-16 place-items-center rounded-2xl text-white" style={{ background: "var(--color-info)" }}><Icon name="share" size={30} /></div>
      <p className="text-sm font-bold text-muted">{item.from_name} sent you {what}</p>
      <h1 className="text-2xl font-black break-words">{item.title}</h1>
      <p className="text-sm font-bold text-muted">{item.kind === "timetable" ? `${count} study session${count === 1 ? "" : "s"}` : `${count} page${count === 1 ? "" : "s"}`}. You get your own copy to edit. Theirs stays as it is.</p>
      {done ? <><p className="font-black text-ok">Saved to your copy</p><Link href={dest === "/planner/notes" ? "/planner/notes" : dest} className="inline-flex min-h-11 items-center rounded-2xl px-5 font-black text-white" style={{ background: "var(--color-info)" }}>{item.kind === "timetable" ? "Open planner" : "Open my notes"}</Link></>
        : <button type="button" onClick={accept} disabled={busy} className="w-full rounded-2xl min-h-12 font-black text-white disabled:opacity-60" style={{ background: "var(--color-ok)", boxShadow: "0 4px 0 color-mix(in srgb, var(--color-ok) 70%, black)" }}>{busy ? "Saving..." : "Add to my copy"}</button>}
      {err && <p className="text-sm font-bold text-bad" role="alert">{err}</p>}
    </div></div>);
}
