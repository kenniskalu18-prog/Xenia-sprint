"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Padlock } from "@/components/Padlock";

/** True once we know this account has no plan. The database enforces the limits; this only explains them. */
export function useFree() {
  const [free, setFree] = useState(false);
  useEffect(() => { supabaseBrowser().rpc("has_access").then(({ data }) => setFree(data === false)); }, []);
  return free;
}

export function FreeLimit({ text, onClose }: { text: string; onClose: () => void }) {
  if (typeof document === "undefined") return null;
  return createPortal(<div className="fixed inset-0 z-[150] grid place-items-center bg-black/60 p-5" role="dialog" aria-modal="true" aria-label="Locked" onClick={onClose}>
    <div className="w-full max-w-sm space-y-3 rounded-3xl border-2 border-b-4 border-line bg-paper p-5 text-center text-ink" onClick={(e) => e.stopPropagation()}>
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-gold text-black"><Padlock s={30} /></span>
      <p className="text-lg font-black">{text}</p>
      <Link data-noplay href="/plans" className="btn btn-theme w-full">SEE PLANS</Link>
      <button type="button" onClick={onClose} className="min-h-11 w-full font-black text-muted">Not now</button>
    </div>
  </div>, document.body);
}
