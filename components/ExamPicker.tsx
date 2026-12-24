"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { moduleCover } from "@/lib/moduleArt";

export type ExamMod = { code: string; title: string; slug: string; ids: string[] };
const NAME: Record<string, string> = { anatomy: "Anatomy", physiology: "Physiology", biochemistry: "Biochemistry" };

/** Exam mode: tick one module or several, grouped by course. The exam itself is set up for you. */
export function ExamPicker({ mods }: { mods: ExamMod[] }) {
  const [on, setOn] = useState<Set<string>>(new Set());
  const groups = useMemo(() => { const m = new Map<string, ExamMod[]>(); for (const x of mods) { const a = m.get(x.slug) ?? []; a.push(x); m.set(x.slug, a); } return [...m.entries()]; }, [mods]);
  const chosen = mods.filter((m) => on.has(m.code));
  const ids = chosen.flatMap((m) => m.ids).slice(0, 80);
  const n = Math.min(60, 30 + 10 * Math.max(0, chosen.length - 1));
  const url = `/blitz/all/play?l=${ids.join(",")}&lv=mixed&ty=all&n=${n}&o=random&st=all&s=40&x=1`;
  const flip = (c: string) => setOn((p) => { const q = new Set(p); if (q.has(c)) q.delete(c); else q.add(c); return q; });
  return (<div className="space-y-5 pb-24">
    {groups.map(([slug, list]) => (<section key={slug} className="space-y-2.5"><h2 className="px-1 text-sm font-black uppercase tracking-wide text-muted">{NAME[slug] ?? slug}</h2>
      <ul className="space-y-2.5">{list.map((m) => { const sel = on.has(m.code); return (<li key={m.code}><button type="button" aria-pressed={sel} onClick={() => flip(m.code)} className="flex w-full items-center gap-3 rounded-2xl border-2 border-b-4 p-2.5 text-left active:translate-y-px" style={{ borderColor: sel ? "var(--color-info)" : "var(--color-line)", background: sel ? "color-mix(in srgb, var(--color-info) 10%, var(--color-paper))" : "var(--color-paper)" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={moduleCover(m.code, slug)} alt="" className="size-16 shrink-0 rounded-xl object-cover" />
        <span className="min-w-0 flex-1"><span className="block font-black leading-tight">{m.title}</span><span className="block text-xs font-semibold text-muted">{m.code}</span></span>
        <span className="grid size-7 shrink-0 place-items-center rounded-full border-2 text-sm font-black" style={{ borderColor: sel ? "var(--color-info)" : "var(--color-line)", background: sel ? "var(--color-info)" : "transparent", color: "#fff" }} aria-hidden>{sel ? "✓" : ""}</span></button></li>); })}</ul></section>))}
    <div className="fixed inset-x-0 bottom-[calc(76px+env(safe-area-inset-bottom))] z-30 px-4 side-room"><div className="mx-auto max-w-xl">
      {chosen.length ? <Link href={url} className="btn btn-gold w-full !min-h-14 shadow-lg">Start exam: {n} questions, {chosen.length} {chosen.length === 1 ? "module" : "modules"}</Link> : <p className="rounded-2xl bg-paper/90 py-3 text-center text-sm font-black text-muted shadow">Tick one or more modules to sit an exam</p>}</div></div>
  </div>);
}
