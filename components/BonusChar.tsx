"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Mascot, type CharName } from "@/components/Mascot";
import { Gold } from "@/components/Currency";
import { ConfirmPay } from "@/components/ConfirmPay";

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
      <span className="-mt-1 flex gap-0.5">{[1, 2, 3].map((n) => <span key={n} className="bstar"><Star on={n <= stars} /></span>)}</span>
    </button>
    {open && <Round lessonId={lessonId} char={char} onClose={() => setOpen(false)} onStars={saved} />}
  </>);
}

function Round({ lessonId, char, onClose: closeIt, onStars }: { lessonId: string; char: CharName; onClose: () => void; onStars: (n: number) => void }) {
  const sb = supabaseBrowser();
  // The phone's Back button closes the round and returns to the map, instead of leaving the page.
  const pushed = useRef(false);
  const closeRef = useRef(closeIt); closeRef.current = closeIt;
  useEffect(() => { history.pushState({ xsBonus: 1 }, ""); pushed.current = true; const pop = () => { pushed.current = false; closeRef.current(); }; window.addEventListener("popstate", pop); return () => window.removeEventListener("popstate", pop); }, []);
  const onClose = () => { if (pushed.current) { pushed.current = false; history.back(); } else closeIt(); };
  const [phase, setPhase] = useState<"intro" | "play" | "done">("intro");
  const [coins, setCoins] = useState<number | null>(null);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [sure, setSure] = useState(false); const [rules, setRules] = useState(false); const [limit, setLimit] = useState(45); const [tl, setTl] = useState(45);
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
    setRound(d.round); const lim = Math.max(35, Math.min(80, Math.round(28 + d.pairs.reduce((n, x) => n + JSON.stringify(x).length, 0) / 7 + Math.random() * 8))); setLimit(lim); setTl(lim); setLeft(shuffle(d.pairs)); setRight(shuffle(d.pairs)); setDone([]); setPickL(null); mistRef.current = 0; setMist(0); setPhase("play");
  };
  const finish = async () => {
    const { data } = await sb.rpc("bonus_finish", { p_round: round, p_mistakes: mistRef.current });
    const d = data as { ok: boolean; stars: number; xp: number } | null;
    const r = d?.ok ? { stars: d.stars, xp: d.xp } : { stars: 0, xp: 0 };
    setRes(r); onStars(r.stars); setPhase("done"); window.dispatchEvent(new Event("xs-wallet"));
  };
  const doneRef = useRef(0); doneRef.current = done.length;
  useEffect(() => {
    if (phase !== "play") return;
    const t = setInterval(() => setTl((v) => v - 1), 1000);
    return () => clearInterval(t);
  }, [phase]);
  useEffect(() => {
    if (phase === "play" && tl <= 0) { mistRef.current += Math.max(0, left.length - doneRef.current); setMist(mistRef.current); void finish(); setPhase("done"); }
  }, [tl, phase]); // eslint-disable-line react-hooks/exhaustive-deps
  const pickR = (id: string) => {
    if (!pickL || done.includes(id)) return;
    if (pickL === id) { const nd = [...done, id]; setDone(nd); setPickL(null); if (nd.length === left.length) setTimeout(finish, 350); }
    else { setBad(id); setPickL(null); mistRef.current += 1; setMist(mistRef.current); setTimeout(() => setBad(null), 450); }
  };
  const cell = "w-full rounded-2xl border-2 border-b-4 px-3 py-3 text-sm font-black leading-snug text-center min-h-[64px] grid place-items-center";
  return createPortal(<div className="fixed inset-0 z-[95] flex flex-col bg-paper" role="dialog" aria-modal="true" aria-label="Bonus round" style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}>
    <div className="mx-auto w-full max-w-md flex-1 flex flex-col px-5 pt-3 overflow-y-auto" style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}>
      <button type="button" aria-label="Close" onClick={onClose} className="self-start grid size-10 place-items-center text-muted"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg></button>
      {phase === "intro" && <div className="flex-1 flex flex-col items-center text-center">
        <div className="bonus-stage mt-2">
          <div className="flex items-end gap-4 relative z-10" aria-hidden>{[0, 1, 2].map((n) => <span key={n} className="bstar big" style={{ marginBottom: n === 1 ? 14 : 0 }}><Star on={false} size={n === 1 ? 70 : 58} /></span>)}</div>
          <div className="bonus-glow relative z-10 mt-4"><Mascot name={char} size={200} motion="bob" /></div>
          <span className="bonus-ground" aria-hidden />
        </div>
        <h2 className="mt-5 text-2xl max-w-xs">Match all the pairs to collect stars!</h2>
        <div className="mt-5 grid grid-cols-2 rounded-2xl border-2 border-line overflow-hidden w-full max-w-sm">
          <div className="py-3 border-r-2 border-line"><div className="text-xs font-black uppercase text-muted">Pairs</div><div className="text-xl font-black text-info">5</div></div>
          <div className="py-3"><div className="text-xs font-black uppercase text-muted">Earn up to</div><div className="text-xl font-black text-gold-deep">10 XP</div></div></div>
        {err && <p className="mt-3 font-bold text-bad" role="alert">{err}</p>}
        <div className="flex-1" />
        <button type="button" className="btn btn-ok w-full max-w-sm !min-h-14 mt-6" disabled={busy} onClick={() => setRules(true)}><span className="inline-flex items-center gap-2 text-base">PLAY FOR <Gold size={22} />15</span></button>
        <p className="mt-2 text-xs font-bold text-muted">You have {coins ?? "..."} coins</p>
        {rules && <div className="confirm-back" role="dialog" aria-modal="true" aria-label="How to play" onClick={() => setRules(false)}><div className="confirm-sheet" onClick={(e) => e.stopPropagation()} style={{ justifyItems: "stretch", textAlign: "left" }}>
          <h3 className="text-xl font-black text-center">How to play</h3>
          <ol className="list-decimal space-y-1.5 pl-5 text-sm font-bold">
            <li>Five pairs are shown in two columns.</li>
            <li>Tap one card on the left, then the card it belongs with on the right.</li>
            <li>A wrong match counts as a mistake. Fewer mistakes earn more stars.</li>
            <li>You are timed. The time changes each round, and any pairs left when it runs out count as mistakes.</li>
            <li>Up to three stars and 10 XP. The round costs 15 coins.</li>
          </ol>
          <button type="button" className="btn btn-ok w-full" onClick={() => { setRules(false); setSure(true); }}>GOT IT</button></div></div>}
        {sure && <ConfirmPay title="Play this round?" body="Match five pairs to collect stars and XP." cost={15} currency="gold" have={coins} busy={busy} confirmLabel="Play" onCancel={() => setSure(false)} onConfirm={() => { setSure(false); start(); }} />}
      </div>}
      {phase === "play" && <div className="space-y-3">
        <div className="flex items-center justify-between font-black"><span>Match each pair</span><span className="inline-flex items-center gap-3 text-muted"><span className="tabular-nums" style={{ color: tl <= 10 ? "var(--color-bad)" : undefined }}>{Math.max(0, tl)}s</span>{mist} {mist === 1 ? "mistake" : "mistakes"}</span></div>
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
