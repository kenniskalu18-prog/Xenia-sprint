"use client";
import { useState } from "react";
import { JoinClass } from "@/components/JoinClass";
import { CreateClass } from "@/components/CreateClass";

/** Two buttons side by side: join a class with a code, or create one. */
export function JoinCreateButtons() {
  const [open, setOpen] = useState<null | "join" | "create">(null);
  return (<>
    <div className="grid grid-cols-2 gap-3">
      <button type="button" className="btn" onClick={() => setOpen("join")}>Join a class</button>
      <button type="button" className="btn" onClick={() => setOpen("create")}>Create a class</button>
    </div>
    {open && <div className="fixed inset-0 z-[90] flex flex-col justify-end" role="dialog" aria-modal="true" aria-label={open === "join" ? "Join a class" : "Create a class"} style={{ background: "rgba(0,0,0,.55)" }} onClick={() => setOpen(null)}>
      <div className="mx-auto w-full max-w-md rounded-t-3xl bg-paper px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-3 max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-xl font-black">{open === "join" ? "Join a class" : "Create a class"}</h2>
        {open === "join" ? <JoinClass bare switching /> : <CreateClass bare />}
        <button type="button" className="w-full py-3 font-black text-muted" onClick={() => setOpen(null)}>Close</button>
      </div></div>}
  </>);
}
