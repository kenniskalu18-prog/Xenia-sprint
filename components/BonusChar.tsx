"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Mascot, type CharName } from "@/components/Mascot";
import { Gold } from "@/components/Currency";

type Pair = { id: string; q: string; a: string };
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const Star = ({ on, size = 16 }: { on: boolean; size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden><path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.400l6.600-.9z" fill={on ? "#FFC800" : "rgba(120,130,150,.35)"} stroke={on ? "#D9A600" : "rgba(120,130,150,.6)"} strokeWidth="1.5" strokeLinejoin="round" /></svg>;

/** A character on the map. Pay 15 coins, match five pairs, earn up to 10 XP and up to three stars. */
export function BonusChar({ id, lessonId, char, side }: { id: string; lessonId: string; char: CharName; side: "l" | "r" }) {
  const key = `xs-bonus-${id}`;
  const [stars, setStars] = useState(0);
  const [open, setOpen] = useState(false);
  useEffect(() => { try { setStars(Number(localStorage.getItem(key)) || 0); } catch { /* ignore */ } }, [key]);
  const saved = (n: number) => { if (n > stars) { setStars(n); try { localStorage.setItem(key, String(n)); } catch { /* ignore */ } } };
  return (<>
    <button type="button" onClick={() => setOpen(true)} aria-label="Bonus round. Pay 15 coins to earn up to 10 XP" className="grid justify-items-center active:scale-95 transition-transform" style={{ filter: "drop-shadow(0 6px 6px rgba(0,0,0,.18))" }}>
      <span className="bonus-glow"><Mascot name={char} size={74} motion={side === "l" ? "sway" : "hop"} /></span>
      <span className="-mt-1 flex gap-0.5 rounded-full px-2 py-0.5" style={{ background: "var(--color-paper)", border: "2px solid var(--color-line)" }}>{[1, 2, 3].map((n) => <Star key={n} on={n <= stars} />)}</span>
    </button>
    {open && <Round lessonId={lessonId} char={char} onClose={() => setOpen(false)} onStars={saved} />}
  </>);
}

function Round({ lessonId, char, onClose, onStars }: { lessonId: string; char: CharName; onClose: () => void; onStars: (n: number) => void }) {
  const sb = supabaseBrowser();
  const [phase, setPhase] = useState<"intro" | "play" | "done">("intro");
  const [coins, setCoins] = useState<number | null>(null);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const [round, setRound] = useState(""); const [left, setLeft] = useState<Pair[]>([]); const [right, setRight] = useState<Pair[]>([]);
  const [done, setDone] = useState<string[]>([]); const [pickL, setPickL] = useState<string | null>(null); const [bad, setBad] = useState<string | null>(null);
  const [mist, setMist] = useState(0); const [res, setRes] = useState<{ stars: number; xp: number } | null>(null);
  const mistRef = useRef(0);
  useEffect(() => { sb.rpc("my_wallet").then((r) => { const d = r.data as { gold: number } | null; if (d) setCoins(d.gold); }); }, [sb]);
  useEffect(() => { const o = document.body.style.overflow; document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = o; }; }, []);
  const start = async () => {
    setBusy(true); setErr("");
    const { data, error } = await sb.rpc("bonus_start", { p_lesson: lessonId });
    setBusy(false);
    if (error) { setErr(error.message.includes("need 15") ? "You need 15 coins. Open the chests on the map to earn coins." : error.message.includes("Not enough") ? "This unit does not have enough cards yet." : "Could not start. Try again."); return; }
    const d = data as { round: string; pairs: Pair[]; coins: number };
    window.dispatchEvent(new Event("xs-wallet")); setCoins(d.coins);
    setRound(d.round); setLeft(shuffle(d.pairs)); setRight(shuffle(d.pairs)); setDone([]); setPickL(null); mistRef.current = 0; setMist(0); setPhase("play");
  };
  const finish = async () => {
    const { data } = await sb.rpc("bonus_finish", { p_round: round, p_mistakes: mistRef.current });
    const d = data as { ok: boolean; stars: number; xp: number } | null;
    const r = d?.ok ? { stars: d.stars, xp: d.xp } : { stars: 0, xp: 0 };
    setRes(r); onStars(r.stars); setPhase("done"); window.dispatchEvent(new Event("xs-wallet"));
  };
  const pickR = (id: string) => {
    if (!pickL || done.includes(id)) return;
    if (pickL === id) { const nd = [...done, id]; setDone(nd); setPickL(null); if (nd.length === left.length) setTimeout(finish, 350); }
    else { setBad(id); setPickL(null); mistRef.current += 1; setMist(mistRef.current); setTimeout(() => setBad(null), 450); }
  };
  const cell = "w-full rounded-2xl border-2 border-b-4 px-3 py-3 text-sm font-black leading-snug text-center min-h-[64px] grid place-items-center";
  return createPortal(<div className="fixed inset-0 z-[95] flex flex-col justify-end" role="dialog" aria-modal="true" aria-label="Bonus round" style={{ background: "rgba(0,0,0,.55)" }} onClick={phase === "play" ? undefined : onClose}>
    <div onClick={(e) => e.stopPropagation()} className="mx-auto w-full max-w-md rounded-t-3xl bg-paper px-5 pt-5 space-y-4 max-h-[92dvh] overflow-y-auto" style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}>
      {phase === "intro" && <div className="grid justify-items-center gap-3 text-center">
        <Mascot name={char} size={110} motion="bob" />
        <h2 className="text-2xl">Bonus round</h2>
        <p className="font-semibold text-muted">Match five pairs. Fewer mistakes, more stars.</p>
        <div className="flex gap-6 font-black"><span className="grid justify-items-center gap-1"><span className="flex gap-0.5"><Star on size={20} /><Star on size={20} /><Star on size={20} /></span>+10 XP</span><span className="grid justify-items-center gap-1"><span className="flex gap-0.5"><Star on size={20} /><Star on size={20} /><Star on={false} size={20} /></span>+6 XP</span><span className="grid justify-items-center gap-1"><span className="flex gap-0.5"><Star on size={20} /><Star on={false} size={20} /><Star on={false} size={20} /></span>+3 XP</span></div>
        {err && <p className="font-bold text-bad" role="alert">{err}</p>}
        <button type="button" className="btn btn-ok w-full" disabled={busy || (coins !== null && coins < 15)} onClick={start}><span className="inline-flex items-center gap-2">Play for <Gold size={22} />15</span></button>
        <p className="text-xs font-bold text-muted">You have {coins ?? "..."} coins</p>
        <button type="button" className="py-2 font-black text-muted" onClick={onClose}>Not now</button>
      </div>}
      {phase === "play" && <div className="space-y-3">
        <div className="flex items-center justify-between font-black"><span>Match each pair</span><span className="inline-flex items-center gap-1 text-muted">{mist} {mist === 1 ? "mistake" : "mistakes"}</span></div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-3">{left.map((p) => <button key={p.id} type="button" disabled={done.includes(p.id)} onClick={() => setPickL(p.id)} className={cell} style={done.includes(p.id) ? { opacity: .35, borderColor: "var(--color-ok)", background: "var(--color-paper)", color: "var(--color-ink)" } : pickL === p.id ? { borderColor: "var(--color-info)", background: "color-mix(in srgb, var(--color-info) 14%, var(--color-paper))", color: "var(--color-ink)" } : { borderColor: "var(--color-line)", background: "var(--color-paper)", color: "var(--color-ink)" }}>{p.q}</button>)}</div>
          <div className="space-y-3">{right.map((p) => <button key={p.id} type="button" disabled={done.includes(p.id)} onClick={() => pickR(p.id)} className={cell} style={done.includes(p.id) ? { opacity: .35, borderColor: "var(--color-ok)", background: "var(--color-paper)", color: "var(--color-ink)" } : bad === p.id ? { borderColor: "var(--color-bad)", background: "color-mix(in srgb, var(--color-bad) 14%, var(--color-paper))", color: "var(--color-ink)" } : { borderColor: "var(--color-line)", background: "var(--color-paper)", color: "var(--color-ink)" }}>{p.a}</button>)}</div>
        </div>
      </div>}
      {phase === "done" && <div className="grid justify-items-center gap-3 text-center">
        <Mascot name={char} size={110} motion="hop" />
        <div className="flex gap-1">{[1, 2, 3].map((n) => <Star key={n} on={n <= (res?.stars ?? 0)} size={40} />)}</div>
        <h2 className="text-2xl">{res && res.xp > 0 ? `+${res.xp} XP` : "Round not counted"}</h2>
        <button type="button" className="btn btn-ok w-full" onClick={onClose}>Continue</button>
      </div>}
    </div></div>, document.body);
}
