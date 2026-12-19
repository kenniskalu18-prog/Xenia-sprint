"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { createPortal } from "react-dom";
import { Icon } from "@/components/Icons";
import { Gem, Gold } from "@/components/Currency";
import { ConfirmPay } from "@/components/ConfirmPay";

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** Live mm:ss countdown. */
export function Countdown({ secs }: { secs: number }) {
  const [left, setLeft] = useState(Math.max(0, Math.round(secs)));
  useEffect(() => { setLeft(Math.max(0, Math.round(secs))); const t = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000); return () => clearInterval(t); }, [secs]);
  return <>{left > 0 ? fmt(left) : "now. Reload to see it"}</>;
}

/** Heart count in the top bar. Tap to see lives, the countdown and how they refill. */
export function HeartsPill({ hearts: h0, nextIn: n0 }: { hearts: number; nextIn: number }) {
  const [open, setOpen] = useState(false);
  const [live, setLive] = useState({ hearts: h0, nextIn: n0 });
  const path = usePathname();
  const [wal, setWal] = useState<{ gems: number; gold: number }>({ gems: 0, gold: 0 });
  const [msg, setMsg] = useState("");
  const pullWal = async () => { const { data } = await supabaseBrowser().rpc("my_wallet"); const d = data as { gems: number; gold: number } | null; if (d) setWal({ gems: d.gems, gold: d.gold }); };
  useEffect(() => { pullWal(); window.addEventListener("xs-wallet", pullWal); return () => window.removeEventListener("xs-wallet", pullWal); }, []);
  const [ask, setAsk] = useState<"gems" | "gold" | null>(null);
  const buy = async (w: "gems" | "gold") => {
    const { data } = await supabaseBrowser().rpc("buy_hearts", { p_with: w }); const d = data as { ok: boolean; why?: string } | null;
    setMsg(d?.ok ? "Done" : d?.why === "poor" ? "Not enough yet" : d?.why === "full" ? "Hearts are already full" : "Could not buy");
    pullWal(); const { data: h } = await supabaseBrowser().rpc("my_hearts"); const hh = h as { hearts: number; next_in: number } | null; if (hh) { setLive({ hearts: hh.hearts, nextIn: hh.next_in }); window.dispatchEvent(new CustomEvent("xs-hearts", { detail: { hearts: hh.hearts, nextIn: hh.next_in } })); }
  };
  useEffect(() => { setLive({ hearts: h0, nextIn: n0 }); }, [h0, n0]);
  useEffect(() => {
    let off = false;
    const pull = async () => {
      const { data } = await supabaseBrowser().rpc("my_hearts");
      const d = data as { hearts: number; next_in: number } | null;
      if (!off && d) setLive({ hearts: d.hearts, nextIn: d.next_in });
    };
    const onEv = (e: Event) => { const d = (e as CustomEvent).detail; if (d && typeof d.hearts === "number") setLive((l) => ({ hearts: d.hearts, nextIn: d.nextIn ?? l.nextIn })); pull(); };
    const onVis = () => { if (document.visibilityState === "visible") pull(); };
    pull();
    window.addEventListener("xs-hearts", onEv);
    window.addEventListener("focus", pull);
    document.addEventListener("visibilitychange", onVis);
    return () => { off = true; window.removeEventListener("xs-hearts", onEv); window.removeEventListener("focus", pull); document.removeEventListener("visibilitychange", onVis); };
  }, [path]);
  const hearts = live.hearts, nextIn = live.nextIn;
  return (<>
    <button type="button" className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-black text-sm text-bad" aria-label={`${hearts} hearts. Tap for details`} onClick={() => setOpen(true)}>
      <Icon name="heart" size={22} /><span className="text-ink">{hearts}</span>
    </button>
    {open && createPortal(<div className="hearts-sheet" role="dialog" aria-modal="true" aria-label="Hearts" onClick={() => setOpen(false)}>
      <div onClick={(e) => e.stopPropagation()} className="text-center space-y-3">
        <h2 className="text-2xl">Hearts</h2>
        <div className="flex justify-center gap-1.5">{[0, 1, 2, 3, 4].map((i) => <span key={i} className={`heart-slot ${i < hearts ? "" : "empty"}`}><Icon name="heart" size={34} /></span>)}</div>
        <p className="font-black">{hearts >= 5 ? "Hearts full" : hearts === 0 ? "You are out of hearts" : `${hearts} of 5 hearts`}</p>
        {hearts < 5 && <p className="font-bold text-muted">Next heart in <b className="text-ink"><Countdown secs={nextIn} /></b></p>}
        <p className="text-sm font-semibold text-muted">You lose a heart for each wrong answer in a quiz. One heart comes back every 20 minutes, up to 5. Or practice: answer 5 questions correctly (no hearts lost) to earn one now.</p>
        <div className="grid grid-cols-2 gap-2"><div className="rounded-2xl bg-snow p-3 grid justify-items-center gap-1"><Gem size={30} /><b className="text-xl">{wal.gems}</b><span className="text-xs font-bold text-muted">Diamonds</span></div><div className="rounded-2xl bg-snow p-3 grid justify-items-center gap-1"><Gold size={30} /><b className="text-xl">{wal.gold}</b><span className="text-xs font-bold text-muted">Coins</span></div></div>
        {hearts < 5 && <div className="grid grid-cols-2 gap-2">
          <button className="btn" onClick={() => setAsk("gems")} aria-label="Refill all hearts for 10 diamonds"><span className="inline-flex items-center gap-1.5">Refill <Gem size={20} />10</span></button>
          <button className="btn" onClick={() => setAsk("gold")} aria-label="Buy one heart for 30 gold"><span className="inline-flex items-center gap-1.5">1 heart <Gold size={20} />30</span></button>
        </div>}
        {ask && <ConfirmPay title={ask === "gems" ? "Refill all hearts" : "Buy one heart"} body={ask === "gems" ? "Back to 5 hearts at once." : "Adds one heart."} cost={ask === "gems" ? 10 : 30} currency={ask} have={ask === "gems" ? wal.gems : wal.gold} confirmLabel="Buy" onCancel={() => setAsk(null)} onConfirm={() => { const a = ask; setAsk(null); buy(a); }} />}
        {msg && <p className="text-sm font-bold text-muted">{msg}</p>}
        {hearts < 5 && <Link href="/practice" className="btn btn-theme w-full" onClick={() => setOpen(false)}>Practice to earn a heart</Link>}
        <Link href="/shop" className="btn w-full" onClick={() => setOpen(false)}>Spend diamonds in the shop</Link>
        <button className="btn w-full" onClick={() => setOpen(false)}>Close</button>
      </div>
    </div>, document.body)}
  </>);
}
