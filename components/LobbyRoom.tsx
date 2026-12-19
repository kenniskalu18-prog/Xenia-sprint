"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Avatar } from "@/components/Avatar";
import { gameOf } from "@/lib/lobbyGames";

type P = { id: string; name: string; avatar: string | null; score: number | null; host: boolean; answered: boolean; out: boolean; lives: number; team: string | null };
type T = { team: string; members: number; total: number; avg: number };
type Q = { index: number; total: number; stem: string; options: { id: string; text: string }[]; left: number; win: number; correct: string | null; mine: string | null; tf: boolean; tfTruth: boolean | null; seat: string | null; last: boolean; got: number | null; did: boolean };
type S = { ok: boolean; why?: string; code: string; status: string; phase: "lobby" | "countdown" | "q" | "reveal" | "done"; host: boolean; max: number; module: string | null; startsIn: number; players: P[]; question: Q | null; me: string; game: string; teams: T[] | null; hidden: boolean; mine: { out: boolean; lives: number; streak: number; doubled: boolean; team: string | null } };
const WHY: Record<string, string> = { alone: "Wait for at least one more player", noq: "Not enough questions in that module yet", started: "Already started", host: "Only the host can start" };

/** One lobby: waiting room, then a shared quiz on a server clock, then the results. */
export function LobbyRoom({ code }: { code: string }) {
  const router = useRouter(); const sb = supabaseBrowser();
  const [s, setS] = useState<S | null>(null); const [dbl, setDbl] = useState(false); const [err, setErr] = useState(""); const [msg, setMsg] = useState(""); const [copied, setCopied] = useState(false);
  const joined = useRef(false);
  const pull = useCallback(async () => {
    let { data } = await sb.rpc("lobby_state", { p_code: code }); let d = data as S | null;
    if (d && !d.ok && d.why === "notin" && !joined.current) { joined.current = true; const j = await sb.rpc("lobby_join", { p_code: code }); const jd = j.data as { ok: boolean; why?: string } | null; if (!jd?.ok) { setErr(jd?.why === "started" ? "That game has already started" : jd?.why === "full" ? "That lobby is full" : "No lobby has that code"); return; } ({ data } = await sb.rpc("lobby_state", { p_code: code })); d = data as S | null; }
    if (d?.ok) setS(d); else if (d?.why === "none") setErr("No lobby has that code");
  }, [sb, code]);
  useEffect(() => { pull(); const t = setInterval(pull, 1200); return () => clearInterval(t); }, [pull]);
  const link = typeof window !== "undefined" ? `${window.location.origin}/lobby/${code}` : "";
  const share = async () => { try { if (navigator.share) { await navigator.share({ title: "Join my Xenia Sprint lobby", text: `Join my lobby with code ${code}`, url: link }); return; } await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* cancelled */ } };
  const start = async () => { const { data } = await sb.rpc("lobby_start", { p_code: code }); const d = data as { ok: boolean; why?: string } | null; setMsg(d?.ok ? "" : WHY[d?.why ?? ""] ?? "Could not start"); pull(); };
  const answer = async (id: string, tf: boolean | null = null) => { if (s?.question) setS({ ...s, question: { ...s.question, mine: id, did: true } }); await sb.rpc("lobby_answer", { p_code: code, p_option: id, p_tf: tf, p_double: dbl }); setDbl(false); pull(); };
  const leave = async () => { await sb.rpc("lobby_leave", { p_code: code }); router.push("/lobby"); };
  if (err) return (<div className="space-y-4 pt-8 text-center"><p className="text-lg font-black">{err}</p><Link href="/lobby" className="btn btn-theme w-full">Back</Link></div>);
  if (!s) return <p className="pt-10 text-center font-bold text-muted">Opening the lobby...</p>;
  const roster = (<ul className="space-y-2">{s.players.map((p, i) => (<li key={p.id} className="flex items-center gap-3 rounded-2xl border-2 border-line bg-paper px-3 py-2" style={p.id === s.me ? { borderColor: "var(--color-info)" } : undefined}>
    {s.phase !== "lobby" && <span className="w-5 text-center font-black text-muted tabular-nums">{i + 1}</span>}
    <Avatar avatar={p.avatar} name={p.name} size={36} /><span className="min-w-0 flex-1 truncate font-black">{p.name}{p.host && <span className="ml-2 text-[11px] font-black uppercase text-gold-deep">Host</span>}</span>
    {s.phase !== "lobby" && <span className="font-black tabular-nums">{p.out ? "Out" : p.score ?? "?"}</span>}
    {s.phase === "q" && <span className={`size-2.5 rounded-full ${p.answered ? "bg-ok" : "bg-line"}`} aria-label={p.answered ? "Answered" : "Thinking"} />}</li>))}</ul>);

  if (s.phase === "lobby") return (<div className="space-y-5 pb-10">
    <div className="text-center space-y-1"><p className="text-sm font-black uppercase tracking-wide text-muted">Lobby code</p><p className="text-5xl font-black tracking-[0.25em] tabular-nums">{code}</p><p className="text-lg font-black">{gameOf(s.game).name}</p><p className="text-sm font-semibold text-muted">{gameOf(s.game).rule}</p><p className="text-sm font-bold text-muted">{s.module ?? "Any module"} · up to {s.max} players</p></div>
    <button type="button" onClick={share} className="btn btn-info w-full">{copied ? "Link copied" : "Invite with a link"}</button>
    <div className="flex items-baseline justify-between"><h2 className="text-lg font-black">Players</h2><span className="text-sm font-black text-muted">{s.players.length} of {s.max}</span></div>
    {roster}
    {s.host ? <button type="button" onClick={start} className="btn btn-gold w-full">Start game</button> : <p className="text-center font-bold text-muted">Waiting for the host to start...</p>}
    {msg && <p role="status" className="text-center font-black text-bad">{msg}</p>}
    <button type="button" onClick={leave} className="w-full min-h-11 font-black text-muted">Leave</button></div>);

  if (s.phase === "countdown") return (<div className="grid place-items-center gap-3 pt-24 text-center"><p className="text-lg font-black text-muted">Get ready</p><p className="text-8xl font-black tabular-nums">{Math.max(1, s.startsIn)}</p></div>);

  if (s.phase === "done") return (<div className="space-y-5 pb-10"><h1 className="text-2xl text-center">Results</h1>{s.teams && <ul className="space-y-2">{s.teams.map((t, i) => <li key={t.team} className="flex items-center gap-3 rounded-2xl border-2 border-line bg-paper px-4 py-3" style={i === 0 ? { borderColor: "var(--color-gold)" } : undefined}><span className="w-5 font-black text-muted">{i + 1}</span><span className="min-w-0 flex-1 truncate font-black">{t.team}<span className="ml-2 text-xs font-bold text-muted">{t.members} {t.members === 1 ? "player" : "players"}</span></span><span className="font-black tabular-nums">{s.game === "team_battle" ? t.total : t.avg}</span></li>)}</ul>}{roster}<Link href="/lobby" className="btn btn-theme w-full">Play again</Link></div>);

  const q = s.question!; const m = s.mine; const spectator = m.out; const notMyTurn = s.game === "hot_seat" && q.seat !== s.me; const seatName = s.players.find((p) => p.id === q.seat)?.name;
  const canAnswer = s.phase === "q" && !q.did && !spectator && !notMyTurn;
  return (<div className="space-y-4 pb-10">
    <div className="flex items-center justify-between text-sm font-black text-muted"><span>{gameOf(s.game).name} · {q.index + 1} of {q.total}{q.last && s.game === "jackpot" ? " · triple points" : ""}</span><span className="tabular-nums">{s.phase === "q" ? `${Math.ceil(q.left)} s` : "Time"}</span></div>
    <div className="h-2 rounded-full bg-line overflow-hidden"><div className="h-full rounded-full bg-info" style={{ width: `${s.phase === "q" ? (q.left / q.win) * 100 : 0}%`, transition: "width 1s linear" }} /></div>
    <div className="flex flex-wrap gap-2 text-xs font-black">
      {s.game === "survivor" && <span className="rounded-full bg-snow px-3 py-1">Lives {m.lives}</span>}
      {s.game === "streak_surge" && <span className="rounded-full bg-snow px-3 py-1">Streak {m.streak}</span>}
      {m.team && <span className="rounded-full bg-snow px-3 py-1">Team {m.team}</span>}
      {s.game === "hot_seat" && <span className="rounded-full bg-snow px-3 py-1">{notMyTurn ? `${seatName ?? "Someone"} is answering` : "Your turn to answer"}</span>}
      {spectator && <span className="rounded-full px-3 py-1" style={{ background: "color-mix(in srgb, var(--color-bad) 18%, var(--color-paper))" }}>You are out. Watch the rest.</span>}
    </div>
    <h2 className="text-xl font-black leading-snug">{q.stem}</h2>
    {q.tf ? (<div className="space-y-3"><p className="rounded-2xl border-2 border-line bg-paper px-4 py-3 font-bold">Proposed answer: {q.options[0]?.text}</p>
      <div className="grid grid-cols-2 gap-3">{[true, false].map((v) => { const mine = q.did && q.mine === q.options[0]?.id; return <button key={String(v)} type="button" disabled={!canAnswer} onClick={() => answer(q.options[0].id, v)} className="rounded-2xl border-2 border-b-4 border-line bg-paper px-4 py-4 text-lg font-black disabled:opacity-60" style={{ color: "var(--color-ink)", outline: mine ? "2px solid var(--color-info)" : undefined }}>{v ? "True" : "False"}</button>; })}</div>
      {s.phase === "reveal" && q.tfTruth !== null && <p className="text-center font-black">{q.tfTruth ? "That answer was right." : "That answer was wrong."}</p>}</div>)
    : (<ul className="space-y-2">{q.options.map((o) => { const mine = q.mine === o.id; const rev = s.phase === "reveal"; const right = rev && q.correct === o.id; const wrong = rev && mine && !right;
      return (<li key={o.id}><button type="button" disabled={!canAnswer} onClick={() => answer(o.id)} className="w-full rounded-2xl border-2 border-b-4 px-4 py-3 text-left font-bold disabled:opacity-100"
        style={{ background: right ? "color-mix(in srgb, var(--color-ok) 20%, var(--color-paper))" : wrong ? "color-mix(in srgb, var(--color-bad) 18%, var(--color-paper))" : "var(--color-paper)", borderColor: right ? "var(--color-ok)" : wrong ? "var(--color-bad)" : mine ? "var(--color-info)" : "var(--color-line)", color: "var(--color-ink)" }}>{o.text}</button></li>); })}</ul>)}
    {s.game === "double_down" && !m.doubled && canAnswer && <button type="button" onClick={() => setDbl((v) => !v)} aria-pressed={dbl} className="w-full rounded-2xl border-2 min-h-11 font-black" style={{ borderColor: dbl ? "var(--color-gold)" : "var(--color-line)", color: dbl ? "var(--color-gold-deep, var(--color-ink))" : "var(--color-muted)", background: "var(--color-paper)" }}>{dbl ? "Doubling this question" : "Double this question (once only)"}</button>}
    {s.phase === "q" && q.did && <p className="text-center font-black text-muted">Locked in. Waiting for the others...</p>}
    {s.phase === "reveal" && q.did && q.got !== null && <p className="text-center font-black">{q.got > 0 ? `+${q.got}` : q.got < 0 ? `${q.got}` : "No points"}</p>}
    {s.hidden && <p className="text-center text-sm font-bold text-muted">Scores stay hidden until the end.</p>}
    <h3 className="pt-2 text-sm font-black uppercase tracking-wide text-muted">Scores</h3>{roster}</div>);
}
