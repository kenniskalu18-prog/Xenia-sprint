"use client";
import Link from "next/link";
import { useState } from "react";
import { createPortal } from "react-dom";

export type SwCourse = { slug: string; title: string; mods: { id: string; code: string; title: string; n: number; d: number }[] };

/** The subject you are on, as a pill in the map header. Tap it to switch subject or module, or add a subject. */
export function CourseSwitch({ code, courses, activeMod }: { code: string; courses: SwCourse[]; activeMod: string }) {
  const [open, setOpen] = useState(false);
  const pick = (id: string, slug: string) => { document.cookie = `xs_mod=${id}; path=/; max-age=31536000; samesite=lax`; document.cookie = `xs_learn=${slug}.1; path=/; max-age=31536000; samesite=lax`; setOpen(false); };
  return (<>
    <button type="button" className="course-pill" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
      <span>{code}</span>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6 9l6 6 6-6" /></svg>
    </button>
    {open && createPortal(<div className="hearts-sheet" role="dialog" aria-modal="true" aria-label="Choose what to study" onClick={() => setOpen(false)}>
      <div onClick={(e) => e.stopPropagation()} className="space-y-4 text-left max-h-[75vh] overflow-y-auto">
        {courses.map((c) => (<div key={c.slug} className="space-y-1.5">
          <div className="text-xs font-black uppercase tracking-widest text-muted">{c.title}</div>
          {c.mods.map((m) => (<Link key={m.id} href={`/learn?c=${c.slug}&m=${m.id}`} onClick={() => pick(m.id, c.slug)} className={`flex items-center justify-between gap-3 rounded-2xl border-2 px-3 py-2.5 font-black ${m.id === activeMod ? "border-gold bg-gold-soft" : "border-line"}`}>
            <span className="min-w-0"><span className="block">{m.code}</span><span className="block text-xs font-bold text-muted truncate">{m.title}</span></span>
            <span className="text-xs font-black text-muted shrink-0">{m.d}/{m.n}</span></Link>))}
        </div>))}
        <Link href="/subjects" className="btn btn-gold w-full" aria-label="Add or change subjects" onClick={() => setOpen(false)}>+ Add subject</Link>
      </div>
    </div>, document.body)}
  </>);
}
