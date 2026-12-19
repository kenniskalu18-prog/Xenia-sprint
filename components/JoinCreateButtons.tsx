"use client";
import { useState } from "react";
import { createPortal } from "react-dom";
import { JoinClass } from "@/components/JoinClass";
import { CreateClass } from "@/components/CreateClass";

/** Two buttons side by side: join a class with a code, or create one. */
export function JoinCreateButtons({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState<null | "join" | "create">(null);
  return (<>
    {compact ? <div className="flex justify-end gap-2">
      <button type="button" aria-label="Join a class" onClick={() => setOpen("join")} className="inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 border-line bg-paper px-3 py-1.5 text-xs font-black uppercase tracking-wide text-ink active:translate-y-0.5"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 8l4 4-4 4M14 12H4" /></svg>Join</button>
      <button type="button" aria-label="Create a class" onClick={() => setOpen("create")} className="inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 border-line bg-paper px-3 py-1.5 text-xs font-black uppercase tracking-wide text-ink active:translate-y-0.5"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden><path d="M12 5v14M5 12h14" /></svg>Create</button>
    </div> : <div className="grid grid-cols-2 gap-3">
      <button type="button" className="btn" onClick={() => setOpen("join")}>Join a class</button>
      <button type="button" className="btn" onClick={() => setOpen("create")}>Create a class</button>
    </div>}
    {open && createPortal(<div className="fixed inset-0 z-[90] flex flex-col justify-end" role="dialog" aria-modal="true" aria-label={open === "join" ? "Join a class" : "Create a class"} style={{ background: "rgba(0,0,0,.55)" }} onClick={() => setOpen(null)}>
      <div className="mx-auto w-full max-w-md rounded-t-3xl bg-paper px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-3 max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-xl font-black">{open === "join" ? "Join a class" : "Create a class"}</h2>
        {open === "join" ? <JoinClass bare switching /> : <CreateClass bare />}
        <button type="button" className="w-full py-3 font-black text-muted" onClick={() => setOpen(null)}>Close</button>
      </div></div>, document.body)}
  </>);
}
