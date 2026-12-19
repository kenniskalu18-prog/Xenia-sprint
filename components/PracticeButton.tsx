"use client";
import Link from "next/link";
import { useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/Icons";

/** One button for Blitz and flashcards. Opens a sheet to pick which. `label` names the scope (a module code or "all modules"). */
export function PracticeButton({ label, blitzHref, flashHref }: { label: string; blitzHref: string; flashHref: string }) {
  const [open, setOpen] = useState(false);
  return (<>
    <button type="button" className="lib-blitz lib-practice" aria-label={`Practise ${label}: Blitz or flashcards`} onClick={() => setOpen(true)}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="3" y="7" width="13" height="13" rx="2.5" /><path d="M8 4h11a2 2 0 0 1 2 2v10" /><path d="m11 10-2 3.500h3L10 17" fill="currentColor" stroke="none" /></svg></button>
    {open && createPortal(<div className="fixed inset-0 z-[95] flex flex-col justify-end" role="dialog" aria-modal="true" aria-label="Practise" style={{ background: "rgba(0,0,0,.55)" }} onClick={() => setOpen(false)}>
      <div onClick={(e) => e.stopPropagation()} className="mx-auto w-full max-w-md rounded-t-3xl bg-paper px-5 pt-5 space-y-3" style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}>
        <h2 className="text-xl font-black">Practise {label}</h2>
        <Link href={blitzHref} className="flex items-center gap-4 rounded-2xl border-2 border-b-4 border-line px-4 py-3 active:translate-y-0.5"><span className="grid size-12 place-items-center rounded-full" style={{ background: "#FFF3C4", color: "#8A6100" }}><Icon name="bolt" size={26} /></span><span><span className="block font-black text-lg">Blitz</span><span className="block text-sm font-semibold text-muted">Mixed questions from {label}</span></span></Link>
        <Link href={flashHref} className="flex items-center gap-4 rounded-2xl border-2 border-b-4 border-line px-4 py-3 active:translate-y-0.5"><span className="grid size-12 place-items-center rounded-full" style={{ background: "#FFE6C7", color: "#B35A00" }}><Icon name="cards" size={26} /></span><span><span className="block font-black text-lg">Flashcards</span><span className="block text-sm font-semibold text-muted">Flip through the cards from {label}</span></span></Link>
        <button type="button" className="w-full py-2 font-black text-muted" onClick={() => setOpen(false)}>Close</button>
      </div></div>, document.body)}
  </>);
}
