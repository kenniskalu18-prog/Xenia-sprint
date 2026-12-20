"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Bee } from "@/components/Bee";
import { Gold } from "@/components/Currency";
import { sfx } from "@/lib/sfx";
import { prefOn } from "@/lib/prefs";

type Win = { gold: number; total: number; lessons: number };

/** Own-art treasure chest: the lid lifts when tapped, coins rise out of it. */
function Chest({ open }: { open: boolean }) {
  return (<svg width="220" height="190" viewBox="0 0 220 190" aria-hidden className="dc-chest">
    <ellipse cx="110" cy="176" rx="82" ry="9" fill="rgba(0,0,0,.18)" />
    <g className={open ? "dc-coins on" : "dc-coins"}>{[[84, 0], [110, 1], [136, 2]].map(([x, i]) => <g key={i} style={{ animationDelay: `${Number(i) * 0.12}s` }}><circle cx={x} cy="88" r="15" fill="#E8A800" /><circle cx={x} cy="88" r="11.500" fill="#FFC800" /><path d={`M${x} 81.500l2.200 4.500 4.900.7-3.600 3.400.9 4.900-4.400-2.300-4.400 2.300.9-4.900-3.600-3.400 4.900-.7z`} fill="#FFF1A8" /></g>)}</g>
    <rect x="30" y="94" width="160" height="78" rx="12" fill="#9A5B1F" /><rect x="30" y="94" width="160" height="26" fill="#B4702A" />
    <rect x="30" y="126" width="160" height="6" fill="#7A4513" /><rect x="94" y="110" width="32" height="34" rx="7" fill="#FFC800" /><circle cx="110" cy="124" r="5" fill="#7A4513" />
    <g className={open ? "dc-lid on" : "dc-lid"} style={{ transformOrigin: "30px 94px" }}><path d="M30 94V70a14 14 0 0 1 14-14h132a14 14 0 0 1 14 14v24z" fill="#C57C2E" /><rect x="30" y="82" width="160" height="12" fill="#9A5B1F" /><rect x="94" y="70" width="32" height="24" rx="6" fill="#FFC800" /></g>
  </svg>);
}

/** When today's lesson goal is met, a chest appears once a day with a coin reward. */
export function DailyChest() {
  const [w, setW] = useState<Win | null>(null), [open, setOpen] = useState(false);
  const busy = useRef(false), router = useRouter(), path = usePathname();
  const check = useCallback(async () => {
    if (busy.current || !prefOn("xs-events")) return; busy.current = true;
    try { const { data } = await supabaseBrowser().rpc("daily_chest_claim"); const d = data as { claimed?: boolean; gold: number; total: number; lessons: number } | null; if (d?.claimed) { setW(d); setOpen(false); } }
    finally { busy.current = false; }
  }, []);
  useEffect(() => { const t = setTimeout(() => void check(), 1500); return () => clearTimeout(t); }, [path, check]);
  if (!w || typeof document === "undefined") return null;
  const tap = () => { if (open) return; setOpen(true); sfx.badge(); setTimeout(() => sfx.correct(), 350); };
  const done = () => { setW(null); router.refresh(); };
  return createPortal(<div className="fixed inset-0 z-[88] bg-paper flex flex-col" role="dialog" aria-modal="true" aria-label="Daily goal chest">
    <div className="flex-1 flex flex-col items-center justify-center gap-5 px-6 text-center">
      <Bee pose="celebrate" size={110} label="" />
      <h1 className="text-3xl">Daily goal complete</h1>
      <p className="font-bold text-muted">{w.lessons} lesson{w.lessons === 1 ? "" : "s"} today. {open ? "Here is your reward." : "Tap the chest to open it."}</p>
      <button type="button" onClick={tap} aria-label="Open the chest" className="active:scale-95 transition-transform"><Chest open={open} /></button>
      {open && <div className="inline-flex items-center gap-2 rounded-2xl border-2 border-gold bg-gold-soft px-5 py-2 text-2xl font-black text-gold-deep dc-pop"><Gold size={30} />+{w.gold}</div>}
    </div>
    <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] max-w-2xl w-full mx-auto"><button type="button" className="btn btn-theme w-full !min-h-14 !text-base" onClick={open ? done : tap}>{open ? "CONTINUE" : "OPEN CHEST"}</button></div>
  </div>, document.body);
}
