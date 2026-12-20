"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Chest, type ChestTier } from "@/components/Chest";
import { Gem, Gold } from "@/components/Currency";
import { supabaseBrowser } from "@/lib/supabase/client";

let walletP: Promise<string[]> | null = null;
const walletOnce = () => (walletP ??= Promise.resolve(supabaseBrowser().rpc("my_wallet")).then(({ data }) => (data as { claimed?: string[] } | null)?.claimed ?? [], () => []));
const TIERS: ChestTier[] = ["common", "rare", "epic", "mega"];
const PRIZE = [[5, 20], [10, 40], [15, 60], [25, 100]];

/** A treasure chest on the path. Open it once you have passed the lesson it sits after; it holds diamonds and gold. */
export function ChestButton({ chestKey, lessonId, done, tier, size = 84, shift = 0 }: { chestKey: string; lessonId: string; done: boolean; tier: number; size?: number; shift?: number }) {
  const [open, setOpen] = useState(false);
  const [claimed, setClaimed] = useState<boolean | null>(null);
  const [got, setGot] = useState<{ gems: number; gold: number } | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (done && claimed === null) walletOnce().then((c) => setClaimed(c.includes(chestKey))); }, [done, claimed, chestKey]);
  const [tip, setTip] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);
  useEffect(() => { if (!tip) return; const off = (e: Event) => { if (!wrap.current?.contains(e.target as Node)) setTip(false); }; document.addEventListener("pointerdown", off); return () => document.removeEventListener("pointerdown", off); }, [tip]);
  useEffect(() => { if (!open || claimed !== null) return; supabaseBrowser().rpc("my_wallet").then(({ data }) => setClaimed(!!(data as { claimed?: string[] } | null)?.claimed?.includes(chestKey))); }, [open, claimed, chestKey]);
  const [g, c] = PRIZE[tier];
  const claim = async () => {
    setBusy(true);
    const { data } = await supabaseBrowser().rpc("claim_chest", { p_key: chestKey, p_lesson: lessonId, p_tier: tier });
    const d = data as { ok: boolean; gems?: number; gold?: number; why?: string } | null;
    setBusy(false);
    if (d?.ok) { setGot({ gems: d.gems ?? g, gold: d.gold ?? c }); setClaimed(true); walletP = null; window.dispatchEvent(new Event("xs-wallet")); }
    else if (d?.why === "claimed") setClaimed(true);
  };
  const isOpen = done && claimed === true;
  return (<>
    <span ref={wrap} className="relative inline-block">
      <button type="button" aria-label="Treasure chest" aria-expanded={tip} onClick={() => (done ? setOpen(true) : setTip((v) => !v))} style={{ background: "none", border: 0, padding: 0 }}><span className={done && claimed !== true ? "cu-hop inline-block" : "inline-block"}><Chest tier={TIERS[tier]} open={done} size={size} /></span></button>
      {tip && !done && <div className="node-pop locked" style={{ translate: `calc(-50% + ${shift}px) 0`, top: size + 10, left: "50%", width: 230 }} role="dialog" aria-label="Treasure chest locked">
        <span className="node-pop-tip" style={{ marginLeft: -shift }} aria-hidden />
        <div className="node-pop-t">Complete all levels above to unlock this and win rewards!</div>
      </div>}
    </span>
    {open && createPortal(<div className="hearts-sheet" role="dialog" aria-modal="true" aria-label="Treasure chest" onClick={() => setOpen(false)}>
      <div onClick={(e) => e.stopPropagation()} className="text-center space-y-3">
        <div className="flex justify-center"><Chest tier={TIERS[tier]} open={isOpen || !!got} size={120} /></div>
        <h2 className="text-2xl">{got ? "You got" : isOpen ? "Chest opened" : "Treasure chest"}</h2>
        <div className="flex justify-center gap-6 font-black text-xl">
          <span className="inline-flex items-center gap-1.5"><Gem size={28} />{got ? got.gems : g}</span>
          <span className="inline-flex items-center gap-1.5"><Gold size={28} />{got ? got.gold : c}</span>
        </div>
        {!done && <p className="text-sm font-semibold text-muted">Pass the lesson before this chest to open it.</p>}
        {done && !isOpen && !got && <button className="btn btn-theme w-full" disabled={busy || claimed === null} onClick={claim}>Open</button>}
        {isOpen && !got && <p className="text-sm font-semibold text-muted">You already took what was inside.</p>}
        <p className="text-xs font-semibold text-muted">Diamonds and gold buy hearts. Open the hearts at the top to spend them.</p>
        <button className="btn w-full" onClick={() => setOpen(false)}>Close</button>
      </div>
    </div>, document.body)}
  </>);
}
