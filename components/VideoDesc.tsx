"use client";
import { useState } from "react";

/** Channel line, description and lesson. One button switches between the short and the full text. */
export function VideoDesc({ meta, desc, lesson }: { meta: string; desc: string; lesson?: string | null }) {
  const [open, setOpen] = useState(false);
  return (<div className="vd">
    <div className="text-sm font-black text-ink">{meta || "Description"}</div>
    <p className={`text-sm font-semibold text-muted mt-1 whitespace-pre-wrap ${open ? "" : "line-clamp-2"}`}>{desc}</p>
    {open && lesson && <p className="mt-2 text-sm font-semibold text-muted">Lesson: {lesson}</p>}
    <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="mt-1 text-sm font-black text-info py-1">{open ? "Show less" : "Show more"}</button>
  </div>);
}
