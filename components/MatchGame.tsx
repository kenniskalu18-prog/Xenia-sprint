"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Gem, Gold } from "@/components/Currency";
import { ConfirmPay } from "@/components/ConfirmPay";
import { Icon } from "@/components/Icons";

type Pair = { id: string; q: string; a: string };
type St = { coins: number; cost: number; levels: number; xp_per: number; left: number };
const PER = 5, SECS = 45;
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export function MatchGame() {
  const sb = supabaseBrowser();
  const [st, setSt] = useState<St | null>(null);
  const [gems, setGems] = useState(0);
  const [phase, setPhase] = useState<"intro" | "play" | "done">("intro");
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const [pairs, setPairs] = useState<Pair[]>([]); const [round, setRound] = useState(""); const [level, setLevel] = useState(0);
  const [cleared, setCleared] = useState(0); const [xp, setXp] = useState(0); const [timeUp, setTimeUp] = useState(false);
  const [left, setLeft] = useState<Pair[]>([]); const [right, setRight] = useState<Pair[]>([]); const [done, setDone] = useState<string[]>([]);
  const [pickL, setPickL] = useState<string | null>(null); const [bad, setBad] = useState<string | null>(null); const [secs, setSecs] = useState(SECS);
  const started = useRef(0);
  const [sure, setSure] = useState(false);

  const refresh = useCallback(async () => {
    const [s, w] = await Promise.all([sb.rpc("match_status"), sb.rpc("my_wallet")]);
    if (s.data) setSt(s.data as St);
    const d = w.data as { gems: number } | null; if (d) setGems(d.gems);
  }, [sb]);
  useEffect(() => { refresh(); }, [refresh]);

  const setup = (ps: Pair[], lv: number) => {
    const slice = ps.slice(lv * PER, lv * PER + PER);
    setLeft(shuffle(slice)); setRight(shuffle(slice)); setDone([]); setPickL(null); setSecs(SECS); started.current = Date.now();
  };
  const start = async () => {
    setBusy(true); setErr("");
    const { data, error } = await sb.rpc("match_start");
    setBusy(false);
    if (error) { setErr(error.message.includes("need 15") ? "You need 15 coins. Open the chests on the map to earn coins." : error.message); return; }
    const d = data as { round: string; pairs: Pair[]; coins: number };
    window.dispatchEvent(new Event("xs-wallet"));
    setPairs(d.pairs); setRound(d.round); setLevel(0); setCleared(0); setXp(0); setTimeUp(false); setPhase("play"); setup(d.pairs, 0);
    setSt((s) => s && { ...s, coins: d.coins, left: Math.max(0, s.left - 1) });
  };
  const finish = useCallback(async (lv: number, to: boolean) => {
    setTimeUp(to); setPhase("done");
    const { data } = await sb.rpc("match_finish", { p_round: round, p_levels: lv });
    const d = data as { ok: boolean; xp: number } | null; setXp(d?.ok ? d.xp : 0);
    window.dispatchEvent(new Event("xs-wallet")); refresh();
  }, [sb, round, refresh]);

  useEffect(() => {
    if (phase !== "play") return;
    const t = setInterval(() => {
      const r = Math.max(0, SECS - Math.floor((Date.now() - started.current) / 1000));
      setSecs(r); if (r === 0) { clearInterval(t); finish(cleared, true); }
    }, 250);
    return () => clearInterval(t);
  }, [phase, level, cleared, finish]);

  const pickR = (id: string) => {
    if (!pickL || done.includes(id)) return;
    if (pickL === id) {
      const nd = [...done, id]; setDone(nd); setPickL(null);
      if (nd.length === PER) {
        const c = cleared + 1; setCleared(c);
        if (c >= (st?.levels ?? 9)) finish(c, false);
        else setTimeout(() => { setLevel(c); setup(pairs, c); }, 450);
      }
    } else { setBad(id); setPickL(null); setTimeout(() => setBad(null), 450); }
  };

  const coinsBar = (<div className="flex items-center gap-4 font-black"><Link href="/shop" className="inline-flex items-center gap-1.5" aria-label="Open the shop"><Gem size={24} />{gems}</Link><span className="inline-flex items-center gap-1.5"><Gold size={24} />{st?.coins ?? 0}</span></div>);
  const top = (<div className="flex items-center justify-between">
    <Link href="/compete" aria-label="Close" className="grid size-10 place-items-center rounded-full text-muted"><Icon name="close" size={26} /></Link>{coinsBar}</div>);

  if (phase === "intro") return (<div className="max-w-xl mx-auto space-y-5">
    {top}
    <div className="rounded-3xl p-6 text-center grid gap-3" style={{ background: "color-mix(in srgb, var(--color-bad) 18%, var(--color-paper))", border: "2px solid color-mix(in srgb, var(--color-bad) 40%, var(--color-line))" }}>
      <h1 className="text-3xl">Match Madness</h1>
      <p className="font-bold text-muted">Match each question with its answer before time runs out. Win up to +{(st?.levels ?? 9) * (st?.xp_per ?? 20)} XP and move up the leaderboard!</p>
    </div>
    <div className="grid grid-cols-2 gap-3">
      <div className="rounded-2xl border-2 border-line p-4 text-center"><div className="text-xs font-black uppercase text-muted">Level</div><div className="text-2xl font-black">1 of {st?.levels ?? 9}</div></div>
      <div className="rounded-2xl border-2 border-line p-4 text-center"><div className="text-xs font-black uppercase text-muted">Earn</div><div className="text-2xl font-black">+{st?.xp_per ?? 20} XP</div></div>
    </div>
    <p className="text-sm font-semibold text-muted text-center">Coins come from the treasure chests on your learning map. Diamonds buy extra rounds in the shop. {st ? `${st.left} of 3 rounds left today.` : ""}</p>
    {err && <p role="alert" className="text-center font-bold text-bad">{err}</p>}
    <button className="w-full rounded-2xl font-black uppercase tracking-wide text-white min-h-14 px-6 active:translate-y-[4px] transition-transform disabled:opacity-50" style={{ background: "#FFC800", boxShadow: "0 5px 0 #D9A600" }} disabled={busy || !st || st.left < 1} onClick={() => setSure(true)}>
      <span className="inline-flex items-center gap-2">Start for <Gold size={22} />{st?.cost ?? 15}</span></button>
    {sure && <ConfirmPay title="Start Match Madness?" body="Nine levels of pairs against the clock." cost={st?.cost ?? 15} currency="gold" have={st?.coins ?? null} busy={busy} confirmLabel="Start" onCancel={() => setSure(false)} onConfirm={() => { setSure(false); start(); }} />}
    <p className="text-center font-black text-sm" style={{ color: "var(--color-ok)" }}>Prize: up to +{(st?.levels ?? 9) * (st?.xp_per ?? 20)} XP ({st?.xp_per ?? 20} per level)</p>
  </div>);

  if (phase === "done") return (<div className="max-w-xl mx-auto space-y-5">
    {top}
    <div className="rounded-3xl p-8 text-center grid gap-2 bg-snow">
      <h1 className="text-3xl">{cleared >= (st?.levels ?? 9) ? "Perfect round" : timeUp ? "Time is up" : "Round over"}</h1>
      <p className="font-bold text-muted">{cleared} {cleared === 1 ? "level" : "levels"} cleared</p>
      <p className="text-4xl font-black inline-flex items-center justify-center gap-2"><Icon name="bolt" size={36} />{xp} XP</p>
    </div>
    <div className="grid gap-2">
      {st && st.left > 0 && <button className="btn btn-theme w-full" onClick={() => { setPhase("intro"); setErr(""); }}>Play again</button>}
      <Link href="/compete" className="btn w-full">Back to compete</Link>
    </div>
  </div>);

  return (<div className="max-w-xl mx-auto space-y-4">
    {top}
    <div className="flex items-center gap-3"><div className="flex-1 h-3 rounded-full bg-snow overflow-hidden"><div className="h-full rounded-full" style={{ width: `${(secs / SECS) * 100}%`, background: secs <= 10 ? "var(--color-bad)" : "var(--color-info)", transition: "width .25s linear" }} /></div><b className="w-10 text-right tabular-nums">{secs}s</b></div>
    <p className="text-sm font-black uppercase tracking-wide text-muted text-center">Level {level + 1} of {st?.levels ?? 9}</p>
    <div className="grid grid-cols-2 gap-3 items-stretch">
      <div className="grid gap-3 content-start">{left.map((p) => { const d = done.includes(p.id); const on = pickL === p.id; return (
        <button key={p.id} disabled={d} onClick={() => setPickL(p.id)} className="rounded-2xl border-2 border-b-4 p-3 min-h-20 text-sm font-bold text-left grid place-items-center"
          style={{ borderColor: on ? "var(--color-info)" : "var(--color-line)", background: d ? "color-mix(in srgb, var(--color-ok) 18%, var(--color-paper))" : on ? "color-mix(in srgb, var(--color-info) 14%, var(--color-paper))" : "var(--color-paper)", opacity: d ? .55 : 1 }}>{p.q}</button>); })}</div>
      <div className="grid gap-3 content-start">{right.map((p) => { const d = done.includes(p.id); const b = bad === p.id; return (
        <button key={p.id} disabled={d} onClick={() => pickR(p.id)} className={`rounded-2xl border-2 border-b-4 p-3 min-h-20 text-sm font-bold grid place-items-center ${b ? "shake" : ""}`}
          style={{ borderColor: b ? "var(--color-bad)" : "var(--color-line)", background: d ? "color-mix(in srgb, var(--color-ok) 18%, var(--color-paper))" : b ? "color-mix(in srgb, var(--color-bad) 14%, var(--color-paper))" : "var(--color-paper)", opacity: d ? .55 : 1 }}>{p.a}</button>); })}</div>
    </div>
    <p className="text-center text-xs font-semibold text-muted">Tap a question, then its answer.</p>
  </div>);
}
