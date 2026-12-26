"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Avatar } from "@/components/Avatar";
import { gameOf, howOf, SOLO_GAMES } from "@/lib/lobbyGames";
import { sfx } from "@/lib/sfx";
import { startGameMusic, stopGameMusic } from "@/lib/ambient";
import { getTrack, playTrack, stopTrack } from "@/lib/trackMusic";
import { MusicButton } from "@/components/MusicMenu";
import { prefOn, setPref } from "@/lib/prefs";
import { Gem, Gold } from "@/components/Currency";
import { Icon } from "@/components/Icons";
import { FlagButton } from "@/components/FlagButton";
import { RulesSheet, rulesOff } from "@/components/RulesSheet";

type P = { id: string; name: string; avatar: string | null; score: number | null; host: boolean; answered: boolean; out: boolean; lives: number; team: string | null };
type T = { team: string; members: number; total: number; avg: number };
type Q = { id?: string; index: number; total: number; stem: string; image?: string | null; options: { id: string; text: string }[]; left: number; win: number; correct: string | null; mine: string | null; tf: boolean; tfTruth: boolean | null; seat: string | null; last: boolean; got: number | null; did: boolean; spot: { name: string; avatar: string | null; ms: number } | null; acc: number | null };
type Aw = { id: string; name: string; avatar: string | null; score: number; team: string | null; answered: number; correct: number; avgms: number };
type Who = { id: string; name: string; avatar: string | null; tag: string };
type S = { ok: boolean; why?: string; code: string; status: string; phase: "lobby" | "countdown" | "q" | "reveal" | "done"; host: boolean; max: number; module: string | null; startsIn: number; players: P[]; question: Q | null; me: string; game: string; teams: T[] | null; hidden: boolean; format?: string; prize: { xp: number; gold: number; gems: number; win: boolean; streak: number; rank: number; correct: number; answered: number } | null; mine: { out: boolean; lives: number; streak: number; doubled: boolean; team: string | null } };
type X = { ok: boolean; approval: boolean; requests: { id: string; name: string; avatar: string | null }[]; hostHere: boolean; permanent: boolean; canRun: boolean };
const WHY: Record<string, string> = { alone: "Wait for at least one more player", noq: "Not enough questions in that module yet", started: "Already started", host: "Only the host can start", teams: "Players from at least two of the picked classes (or schools) must join first" };

/** One lobby: waiting room, then a shared quiz on a server clock, then the results. */
export function LobbyRoom({ code }: { code: string }) {
  const router = useRouter(); const sb = supabaseBrowser();
  const [s, setS] = useState<S | null>(null); const [dbl, setDbl] = useState(false); const [aw, setAw] = useState<Aw[]>([]); const [err, setErr] = useState(""); const [msg, setMsg] = useState(""); const [copied, setCopied] = useState(false);
  const joined = useRef(false);
  const [x, setX] = useState<X | null>(null); const [wait, setWait] = useState<"" | "pending" | "denied">(""); const [panel, setPanel] = useState<null | "code" | "delete" | "game">(null); const [newCode, setNewCode] = useState(""); const [pmsg, setPmsg] = useState("");
  const [rules, setRules] = useState(false);
  const [inv, setInv] = useState<Who[] | null>(null); const [pick, setPick] = useState<Set<string>>(new Set()); const [invMsg, setInvMsg] = useState(""); const [invTab, setInvTab] = useState("All"); const [invQ, setInvQ] = useState("");
  const lastKey = useRef("");
  const openInvite = async () => { setInvMsg(""); setInvQ(""); const { data } = await sb.rpc("lobby_invitables", { p_code: code }); setInv((data as Who[]) ?? []); };
  const [invited, setInvited] = useState<Set<string>>(new Set());
  const inviteOne = async (id: string) => { if (invited.has(id)) return; setInvited((p) => new Set(p).add(id)); const { data } = await sb.rpc("lobby_invite", { p_code: code, p_users: [id] }); const d = data as { ok: boolean } | null; if (!d?.ok) { setInvited((p) => { const n = new Set(p); n.delete(id); return n; }); setInvMsg("Could not send"); } };
  const inviteAll = async (ids: string[]) => { const todo = ids.filter((x) => !invited.has(x)); if (!todo.length) return; setInvited((p) => new Set([...p, ...todo])); const { data } = await sb.rpc("lobby_invite", { p_code: code, p_users: todo }); const d = data as { ok: boolean; sent?: number } | null; setInvMsg(d?.ok ? `Invite sent to ${d.sent ?? 0} ${d.sent === 1 ? "person" : "people"}` : "Could not send"); };
  const sendInvites = async () => { const { data } = await sb.rpc("lobby_invite", { p_code: code, p_users: [...pick] }); const d = data as { ok: boolean; sent?: number } | null; setInvMsg(d?.ok ? `Invite sent to ${d.sent ?? 0} ${d.sent === 1 ? "person" : "people"}` : "Could not send"); setPick(new Set()); };
  const kick = async (id: string) => { await sb.rpc("lobby_kick", { p_code: code, p_user: id }); pull(); };
  const team = async (t: string) => { await sb.rpc("lobby_set_team", { p_code: code, p_team: t }); pull(); };
  const pull = useCallback(async () => {
    let { data } = await sb.rpc("lobby_state", { p_code: code }); let d = data as S | null;
    if (d && !d.ok && d.why === "notin" && !joined.current) { joined.current = true; const j = await sb.rpc("lobby_join", { p_code: code }); const jd = j.data as { ok: boolean; why?: string } | null; if (!jd?.ok && (jd?.why === "pending" || jd?.why === "denied")) { setWait(jd.why); joined.current = false; return; } if (!jd?.ok) { setErr(jd?.why === "started" ? "That game has already started" : jd?.why === "full" ? "That lobby is full" : jd?.why === "kicked" ? "The host removed you from this lobby" : jd?.why === "class" ? "This game is only for the classes picked by the host" : "No lobby has that code"); return; } ({ data } = await sb.rpc("lobby_state", { p_code: code })); d = data as S | null; }
    if (d?.ok) { setS(d); setWait(""); const ex = await sb.rpc("lobby_extra", { p_code: code }); const xd = ex.data as X | null; if (xd?.ok) setX(xd); } else if (d?.why === "none") setErr("No lobby has that code");
  }, [sb, code]);
  const [gone, setGone] = useState(false);
  useEffect(() => { if (gone) return; pull(); const t = setInterval(pull, 1200); return () => clearInterval(t); }, [pull, gone]);
  useEffect(() => {
    if (!s) return; const q = s.question; const key = `${s.phase}:${q?.index ?? ""}`; if (key === lastKey.current) return; lastKey.current = key;
    if (s.phase === "countdown") sfx.pop(); else if (s.phase === "reveal" && q?.did) { if ((q.got ?? 0) > 0) { sfx.correct(); if (s.mine.streak === 3 || s.mine.streak === 5 || s.mine.streak === 10) setTimeout(() => sfx.streak(), 450); } else sfx.wrong(); if (q.spot && q.index >= 0) setTimeout(() => sfx.boom(), 700); }
    else if (s.phase === "done") { if (s.prize?.win) sfx.win(); else sfx.finish(); setTimeout(() => sfx.unlock(), 900); }
  }, [s]);
  useEffect(() => { if (s?.phase === "done" && aw.length === 0) sb.rpc("lobby_awards", { p_code: code }).then(({ data }) => setAw((data as Aw[]) ?? [])); }, [s?.phase, aw.length, sb, code]);
  const leave = async () => { setGone(true); router.push("/lobby"); await sb.rpc("lobby_leave", { p_code: code }); };
  // Sound controls: music and sound effects can each be switched off, here or in settings.
  const [mu, setMu] = useState(true); const [fx, setFx] = useState(true); const [leaving, setLeaving] = useState(false);
  useEffect(() => { setMu(prefOn("xs-music")); setFx(prefOn("xs-sfx")); }, []);
  const ph = s?.phase;
  useEffect(() => {
    const live = ph === "countdown" || ph === "q" || ph === "reveal";
    if (live && mu) { startGameMusic(); const again = () => startGameMusic(); window.addEventListener("pointerdown", again, { once: true }); return () => { window.removeEventListener("pointerdown", again); }; }
    stopGameMusic();
  }, [ph, mu]);
  useEffect(() => {
    if (ph === "lobby" && mu) { playTrack(getTrack("xs-lobby-track")); const again = () => playTrack(getTrack("xs-lobby-track")); window.addEventListener("pointerdown", again, { once: true }); return () => { window.removeEventListener("pointerdown", again); stopTrack(); }; }
    stopTrack();
  }, [ph, mu]);
  useEffect(() => () => { stopGameMusic(); stopTrack(); }, []);
  const flipMu = () => { const v = !mu; setPref("xs-music", v); setMu(v); if (!v) stopGameMusic(); };
  const flipFx = () => { const v = !fx; setPref("xs-sfx", v); setFx(v); if (v) sfx.pop(); };
  const sIcon = (d: string, off: boolean) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} />{off && <path d="M4 4l16 16" />}</svg>;
  // The rules open by themselves the first time someone enters a lobby, so nobody starts without knowing how to play.
  useEffect(() => { if (s?.phase !== "lobby") return; try { const k = `xs-rules:${code}`; if (!sessionStorage.getItem(k)) { sessionStorage.setItem(k, "1"); if (!rulesOff()) setRules(true); } } catch { /* ignore */ } }, [s?.phase, code]);
  const rulesSheet = s && rules ? <RulesSheet game={s.game} onClose={() => setRules(false)} /> : null;
  const bar = s ? (<div className="flex items-center justify-between pb-1">
    <button type="button" aria-label="Back" onClick={() => (s.phase === "done" ? router.push("/lobby") : s.phase === "lobby" ? leave() : setLeaving(true))} className="grid size-11 place-items-center rounded-full border-2 border-line bg-paper text-ink active:scale-95"><Icon name="back" size={22} /></button>
    <div className="flex gap-2">
      <button type="button" aria-label="How to play" onClick={() => setRules(true)} className="grid size-11 place-items-center rounded-full border-2 border-line bg-paper text-ink active:scale-95 text-xl font-black">?</button>
      <MusicButton storageKey="xs-lobby-track" on={mu} onChange={(v) => { setPref("xs-music", v); setMu(v); if (!v) stopGameMusic(); }} />
      
      <button type="button" aria-label={fx ? "Turn sound effects off" : "Turn sound effects on"} aria-pressed={fx} onClick={flipFx} className="grid size-11 place-items-center rounded-full border-2 border-line bg-paper active:scale-95" style={{ color: fx ? "var(--color-info)" : "var(--color-muted)" }}>{sIcon("M4 9v6h4l5 4V5L8 9H4zM16.5 8.5a5 5 0 0 1 0 7", !fx)}</button></div>
    {rulesSheet}
    {leaving && <div className="confirm-back" onClick={() => setLeaving(false)} role="presentation"><div className="confirm-sheet" role="dialog" aria-label="Leave this game" onClick={(e) => e.stopPropagation()}><h3 className="text-xl font-black">Leave this game?</h3><p className="font-semibold text-muted">The others carry on without you.</p><div className="grid w-full grid-cols-2 gap-3"><button type="button" className="btn" onClick={() => setLeaving(false)}>Stay</button><button type="button" className="btn btn-gold" onClick={leave}>Leave</button></div></div></div>}
  </div>) : null;
  const link = typeof window !== "undefined" ? `${window.location.origin}/lobby/${code}` : "";
  const share = async () => {
    let url = link;
    try { const { data: sc } = await sb.rpc("share_link_make", { p_path: `/lobby/${code}`, p_label: `${s?.game ?? "quick_quiz"}|Join my ${gameOf(s?.game ?? "quick_quiz").name} lobby` }); if (typeof sc === "string") url = `${window.location.origin}/s/${sc}`; } catch { /* fall back to the plain link */ }
    try { if (navigator.share) { await navigator.share({ title: "Join my Xenia Sprint lobby", text: `Join my lobby with code ${code}`, url }); return; } await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* cancelled */ }
  };
  const canRun = !!s && (s.host || !!x?.canRun);
  const decide = async (id: string, ok: boolean) => { await sb.rpc("lobby_decide", { p_code: code, p_user: id, p_ok: ok }); pull(); };
  const setApproval = async (on: boolean) => { await sb.rpc("lobby_set_approval", { p_code: code, p_on: on }); pull(); };
  const recode = async () => { setPmsg(""); const { data } = await sb.rpc("lobby_recode", { p_code: code, p_new: newCode || null }); const d = data as { ok: boolean; code?: string; why?: string } | null; if (d?.ok && d.code) { setGone(true); router.replace(`/lobby/${d.code}`); return; } setPmsg(d?.why === "short" ? "Use 4 to 10 letters or digits" : d?.why === "taken" ? "That code is taken" : "Could not change the code"); };
  const del = async () => { await sb.rpc("lobby_delete", { p_code: code }); setGone(true); router.push("/lobby"); };
  const config = async (g: string) => { setPanel(null); await sb.rpc("lobby_config", { p_code: code, p_game: g, p_module: s?.module ?? "" }); pull(); };
  const again = async () => { await sb.rpc("lobby_config", { p_code: code, p_game: s?.game ?? "", p_module: s?.module ?? "" }); setAw([]); pull(); };
  const start = async () => { const { data } = await sb.rpc("lobby_start", { p_code: code }); const d = data as { ok: boolean; why?: string } | null; setMsg(d?.ok ? "" : WHY[d?.why ?? ""] ?? "Could not start"); pull(); };
  const answer = async (id: string, tf: boolean | null = null) => { sfx.pop(); if (s?.question) setS({ ...s, question: { ...s.question, mine: id, did: true } }); await sb.rpc("lobby_answer", { p_code: code, p_option: id, p_tf: tf, p_double: dbl }); setDbl(false); pull(); };
  if (gone) return <p className="pt-10 text-center font-bold text-muted">Leaving...</p>;
  if (err) return (<div className="space-y-4 pt-8 text-center"><p className="text-lg font-black">{err}</p><Link href="/lobby" className="btn btn-theme w-full">Back</Link></div>);
  if (!s && wait) return (<div className="space-y-4 pt-10 text-center"><p className="text-xl font-black">{wait === "pending" ? "Waiting for the host to let you in" : "The host did not let you in"}</p><p className="font-semibold text-muted">{wait === "pending" ? "You will go straight in once they approve you." : "You can ask them for a new code."}</p><Link href="/lobby" className="btn btn-theme w-full">Back</Link></div>);
  if (!s) return <p className="pt-10 text-center font-bold text-muted">Opening the lobby...</p>;
  const roster = (<ul className="space-y-2">{s.players.map((p, i) => (<li key={p.id} className="flex items-center gap-3 rounded-2xl border-2 border-line bg-paper px-3 py-2" style={p.id === s.me ? { borderColor: "var(--color-info)" } : undefined}>
    {s.phase !== "lobby" && <span className="w-5 text-center font-black text-muted tabular-nums">{i + 1}</span>}
    <Avatar avatar={p.id === "bot" ? "bee-beaker" : p.avatar} name={p.name} size={36} /><span className="min-w-0 flex-1 truncate font-black">{p.name}{p.host && <span className="ml-2 text-[11px] font-black uppercase text-gold-deep">Host</span>}{p.team && (s.game === "team_battle") && <span className="ml-2 rounded-full px-2 py-0.5 text-[10px] font-black uppercase text-white" style={{ background: p.team === "Red" ? "#E5484D" : "#1B6EC2" }}>{p.team}</span>}</span>
    {s.phase !== "lobby" && <span className="font-black tabular-nums">{p.out ? "Out" : p.score ?? "?"}</span>}
    {s.host && s.phase === "lobby" && !p.host && p.id !== "bot" && p.id !== s.me && <button type="button" onClick={() => kick(p.id)} aria-label={`Remove ${p.name}`} className="shrink-0 rounded-full border-2 border-line px-3 min-h-9 text-xs font-black text-bad active:scale-95">Remove</button>}
    {s.phase === "q" && <span className={`size-2.5 rounded-full ${p.answered ? "bg-ok" : "bg-line"}`} aria-label={p.answered ? "Answered" : "Thinking"} />}</li>))}</ul>);

  if (s.phase === "lobby") return (<div className="space-y-5 pb-10">{bar}
    <div className="text-center space-y-1"><p className="text-sm font-black uppercase tracking-wide text-muted">Lobby code</p><p className="text-5xl font-black tracking-[0.25em] tabular-nums">{code}</p><p className="text-lg font-black">{gameOf(s.game).name}</p><p className="text-sm font-semibold text-muted">{gameOf(s.game).rule}</p><button type="button" onClick={() => setRules(true)} className="mt-1 inline-flex items-center gap-1.5 rounded-full border-2 border-line px-4 min-h-9 text-sm font-black text-info">How to play</button><p className="text-sm font-bold text-muted">{s.module ?? "Any module"} · up to {s.max} players</p></div>
    {s.game === "team_battle" && <div className="grid grid-cols-2 gap-2">{(["Red", "Blue"] as const).map((t) => <button key={t} type="button" onClick={() => team(t)} aria-pressed={s.mine.team === t} className="rounded-2xl border-2 min-h-12 font-black text-white" style={{ background: t === "Red" ? "#E5484D" : "#1B6EC2", borderColor: s.mine.team === t ? "var(--color-ink)" : "transparent", opacity: s.mine.team === t ? 1 : 0.55 }}>{s.mine.team === t ? `You are on ${t}` : `Join ${t}`}</button>)}</div>}
    {s.format !== "solo" && <button type="button" onClick={share} className="btn btn-info w-full">{copied ? "Link copied" : "Share the invite link"}</button>}
    {s.host && s.format !== "solo" && <button type="button" onClick={openInvite} className="btn w-full">Invite players</button>}
    <div className="flex items-baseline justify-between"><h2 className="text-lg font-black">Players</h2><span className="text-sm font-black text-muted">{s.players.length} of {s.max}</span></div>
    {roster}
    {inv && (() => { const tabs = ["All", ...Array.from(new Set(inv.map((x) => x.tag)))]; const ql = invQ.trim().toLowerCase(); const shown = inv.filter((x) => (invTab === "All" || x.tag === invTab) && (!ql || x.name.toLowerCase().includes(ql))); return (<div className="confirm-back" onClick={() => setInv(null)} role="presentation"><div className="confirm-sheet !p-0 flex flex-col overflow-hidden" style={{ maxHeight: "86dvh", display: "flex", flexDirection: "column", gap: 0, textAlign: "left", justifyItems: "stretch" }} role="dialog" aria-label="Invite players" onClick={(e) => e.stopPropagation()}>
      <div className="relative shrink-0 px-5 pt-5 pb-4 text-white" style={{ background: "linear-gradient(135deg,#4AA8FF,#6A3FD0)" }}>
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-white/50" />
        <div className="flex items-center gap-3"><span className="grid size-12 place-items-center rounded-2xl bg-white/20"><Icon name="friends" size={28} /></span><div className="min-w-0 flex-1"><h3 className="text-xl font-black leading-tight">Invite players</h3><p className="text-sm font-semibold opacity-90">They get a notification with your code</p></div>
        <span className="rounded-xl bg-white/20 px-3 py-1.5 font-black tracking-[0.2em] tabular-nums">{code}</span></div></div>
      <div className="shrink-0 px-4 pt-3"><input type="search" value={invQ} onChange={(e) => setInvQ(e.target.value)} placeholder="Search people to invite" aria-label="Search people to invite" autoComplete="off" className="input w-full" /></div>
      <div className="flex shrink-0 items-center gap-2 overflow-x-auto px-4 pt-3 pb-1">{tabs.map((t) => <button key={t} type="button" onClick={() => setInvTab(t)} aria-pressed={invTab === t} className="shrink-0 rounded-full border-2 px-4 min-h-9 text-sm font-black" style={{ borderColor: invTab === t ? "var(--color-info)" : "var(--color-line)", color: invTab === t ? "#fff" : "var(--color-ink)", background: invTab === t ? "var(--color-info)" : "var(--color-paper)" }}>{t}</button>)}</div>
      <ul className="grid min-h-0 flex-1 grid-cols-2 content-start gap-3 overflow-y-auto overscroll-contain p-4">{shown.length === 0 && <li className="col-span-2 py-8 text-center font-bold text-muted">{ql ? "Nobody matches that name." : "Join a class or follow friends to invite them here."}</li>}{shown.map((x) => { const on = invited.has(x.id); return (<li key={x.id}><div className="grid w-full justify-items-center gap-1.5 rounded-2xl border-2 border-b-4 border-line p-3 text-center">
        <Avatar avatar={x.avatar} name={x.name} size={52} /><span className="w-full truncate font-black text-sm">{x.name}</span><span className="text-[10px] font-black uppercase tracking-wide text-muted">{x.tag}</span>
        <button type="button" onClick={() => inviteOne(x.id)} disabled={on} className="mt-1 w-full rounded-full min-h-9 text-sm font-black text-white" style={{ background: on ? "var(--color-ok)" : "var(--color-info)" }}>{on ? "Invited" : "Invite"}</button></div></li>); })}</ul>
      <div className="shrink-0 space-y-1 border-t-2 border-line px-4 pt-3" style={{ background: "var(--color-paper)", paddingBottom: "calc(8px + env(safe-area-inset-bottom, 0px))" }}>{invMsg && <p role="status" className="text-center text-sm font-black text-ok">{invMsg}</p>}<button type="button" disabled={shown.every((x) => invited.has(x.id))} onClick={() => inviteAll(shown.map((x) => x.id))} className="btn btn-info w-full !min-h-12">Invite all shown</button><button type="button" onClick={() => setInv(null)} className="w-full min-h-10 font-black text-muted">Done</button></div></div></div>); })()}
    {canRun ? <button type="button" onClick={start} className="btn btn-gold w-full">Start game</button> : <p className="text-center font-bold text-muted">Waiting for the host to start...</p>}
    {s.format !== "solo" && !s.host && canRun && <p className="text-center text-xs font-bold text-muted">The host is away, so any player can start.</p>}
    {s.format !== "solo" && canRun && <button type="button" onClick={() => setPanel("game")} className="btn w-full">Change game</button>}
    {s.host && s.format !== "solo" && (<section className="space-y-3 rounded-3xl border-2 border-line bg-paper p-3.5" aria-label="Host controls">
      <h2 className="text-sm font-black uppercase tracking-wide text-muted">Host controls</h2>
      <p className="text-xs font-semibold text-muted">This lobby stays open. Anyone with the code or link can come back to it, even when you are away.</p>
      <label className="flex items-center justify-between gap-3 font-black"><span>Approve people before they join</span><input type="checkbox" checked={!!x?.approval} onChange={(e) => setApproval(e.target.checked)} className="size-6" /></label>
      {(x?.requests ?? []).length > 0 && <ul className="space-y-2">{x!.requests.map((r) => (<li key={r.id} className="flex items-center gap-3 rounded-2xl border-2 border-line px-3 py-2"><Avatar avatar={r.avatar} name={r.name} size={36} /><span className="min-w-0 flex-1 truncate font-black">{r.name}</span>
        <button type="button" onClick={() => decide(r.id, true)} className="rounded-full px-3 min-h-9 text-sm font-black text-white" style={{ background: "var(--color-ok)" }}>Approve</button><button type="button" onClick={() => decide(r.id, false)} className="rounded-full border-2 border-line px-3 min-h-9 text-sm font-black text-muted">Deny</button></li>))}</ul>}
      <div className="grid grid-cols-2 gap-2"><button type="button" onClick={() => { setPmsg(""); setNewCode(""); setPanel("code"); }} className="btn">Change code</button><button type="button" onClick={() => setPanel("delete")} className="btn" style={{ color: "var(--color-bad)" }}>Delete lobby</button></div></section>)}
    {panel === "code" && <div className="confirm-back" onClick={() => setPanel(null)} role="presentation"><div className="confirm-sheet" role="dialog" aria-label="Change the lobby code" onClick={(e) => e.stopPropagation()}><h3 className="text-xl font-black">Change the code</h3><p className="font-semibold text-muted">The old code and link stop working. People already in the lobby stay in it.</p>
      <input value={newCode} onChange={(e) => setNewCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10))} placeholder="Leave empty for a random code" aria-label="New code" className="input w-full text-center font-black tracking-[0.2em]" />{pmsg && <p role="status" className="font-black text-bad">{pmsg}</p>}
      <button type="button" className="btn btn-info w-full" onClick={recode}>Change code</button><button type="button" className="w-full min-h-11 font-black text-muted" onClick={() => setPanel(null)}>Cancel</button></div></div>}
    {panel === "delete" && <div className="confirm-back" onClick={() => setPanel(null)} role="presentation"><div className="confirm-sheet" role="dialog" aria-label="Delete this lobby" onClick={(e) => e.stopPropagation()}><h3 className="text-xl font-black">Delete this lobby?</h3><p className="font-semibold text-muted">Nobody will be able to use the code or link again.</p>
      <button type="button" className="btn w-full" style={{ background: "var(--color-bad)", color: "#fff" }} onClick={del}>Delete lobby</button><button type="button" className="w-full min-h-11 font-black text-muted" onClick={() => setPanel(null)}>Cancel</button></div></div>}
    {panel === "game" && <div className="confirm-back" onClick={() => setPanel(null)} role="presentation"><div className="confirm-sheet" role="dialog" aria-label="Change the game" onClick={(e) => e.stopPropagation()} style={{ maxHeight: "80dvh", overflowY: "auto" }}><h3 className="text-xl font-black">Pick a game</h3>
      <ul className="grid gap-2">{SOLO_GAMES.map((g) => <li key={g.id}><button type="button" onClick={() => config(g.id)} aria-pressed={s.game === g.id} className="w-full rounded-2xl border-2 px-3 py-2 text-left" style={{ borderColor: s.game === g.id ? "var(--color-info)" : "var(--color-line)" }}><span className="block font-black">{g.name}</span><span className="block text-xs font-semibold text-muted">{g.rule}</span></button></li>)}</ul></div></div>}
    {msg && <p role="status" className="text-center font-black text-bad">{msg}</p>}
    <button type="button" onClick={leave} className="w-full min-h-11 font-black text-muted">Leave</button></div>);

  if (s.phase === "countdown") return (<div className="space-y-3">{bar}<div className="grid place-items-center gap-3 pt-20 text-center"><p className="text-lg font-black text-muted">Get ready</p><p className="text-8xl font-black tabular-nums">{Math.max(1, s.startsIn)}</p><div className="w-full max-w-sm rounded-3xl border-2 border-line bg-paper p-4 text-left"><p className="text-xs font-black uppercase tracking-wide text-muted">How to play</p><p className="text-lg font-black">{gameOf(s.game).name}</p><ul className="mt-2 space-y-1.5 text-sm font-semibold leading-snug">{howOf(s.game).map((t, i) => <li key={i} className="flex gap-2"><span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-info" />{t}</li>)}</ul></div></div></div>);

  if (s.phase === "done") {
    const awx: Aw[] = s.format === "solo" ? s.players.map((p) => ({ id: p.id, name: p.name, avatar: p.id === "bot" ? "bee-beaker" : p.avatar, score: p.score ?? 0, team: null, answered: 0, correct: 0, avgms: 0 })) : aw;
    const top = awx.slice(0, 3); const acc = aw.filter((x) => x.answered >= 3).sort((x, y) => y.correct / y.answered - x.correct / x.answered || x.avgms - y.avgms)[0];
    const fast = aw.filter((x) => x.correct >= 2).sort((x, y) => x.avgms - y.avgms)[0]; const order = [top[1], top[0], top[2]]; const hts = [96, 130, 72]; const cols = ["#B8C2CC", "#F5B700", "#CD7F32"]; const place = [2, 1, 3];
    return (<div className="relative space-y-5 pb-10 overflow-hidden">{bar}
      {s.prize?.win && <div className="lob-confetti" aria-hidden>{Array.from({ length: 28 }).map((_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 9) * 0.18}s`, background: ["#FFC800", "#4AA8FF", "#FF4B91", "#58CC02", "#A560FF"][i % 5] }} />)}</div>}
      <h1 className="text-3xl text-center lob-pop">{s.prize?.win ? "You won!" : "Game over"}</h1>
      {top.length > 0 && <div className="flex items-end justify-center gap-3 pt-2">{order.map((x, i) => x ? (<div key={x.id} className="flex w-[30%] flex-col items-center gap-1 lob-rise" style={{ animationDelay: `${i * 0.15}s` }}>
        <Avatar avatar={x.avatar} name={x.name} size={i === 1 ? 64 : 52} crown={place[i] === 1} /><span className="max-w-full truncate text-sm font-black">{x.name}</span>
        <div className="grid w-full place-items-center rounded-t-2xl text-white" style={{ height: hts[i], background: cols[i] }}><span className="text-3xl font-black">{place[i]}</span><span className="text-xs font-black tabular-nums opacity-90">{x.score}</span></div></div>) : <div key={i} className="w-[30%]" />)}</div>}
      <div className="grid grid-cols-1 gap-2">
        {top[0] && <div className="flex items-center gap-3 rounded-2xl border-2 px-3 py-2" style={{ borderColor: "var(--color-gold)", background: "color-mix(in srgb, var(--color-gold) 12%, var(--color-paper))" }}><Icon name="trophy" size={26} /><div className="min-w-0 flex-1"><div className="text-[11px] font-black uppercase tracking-wide text-gold-deep">Highest score</div><div className="truncate font-black">{top[0].name}</div></div><b className="tabular-nums">{top[0].score}</b></div>}
        {acc && <div className="flex items-center gap-3 rounded-2xl border-2 border-line bg-paper px-3 py-2"><Icon name="target" size={26} /><div className="min-w-0 flex-1"><div className="text-[11px] font-black uppercase tracking-wide text-muted">Most accurate</div><div className="truncate font-black">{acc.name}</div></div><b className="tabular-nums">{Math.round((acc.correct / acc.answered) * 100)}%</b></div>}
        {fast && <div className="flex items-center gap-3 rounded-2xl border-2 border-line bg-paper px-3 py-2"><Icon name="bolt" size={26} /><div className="min-w-0 flex-1"><div className="text-[11px] font-black uppercase tracking-wide text-muted">Fastest on average</div><div className="truncate font-black">{fast.name}</div></div><b className="tabular-nums">{(fast.avgms / 1000).toFixed(1)} s</b></div>}
      </div>
      {s.teams && <ul className="space-y-2">{s.teams.map((t, i) => <li key={t.team} className="flex items-center gap-3 rounded-2xl border-2 border-line bg-paper px-4 py-3" style={i === 0 ? { borderColor: "var(--color-gold)" } : undefined}><span className="w-5 font-black text-muted">{i + 1}</span><span className="min-w-0 flex-1 truncate font-black">{t.team}<span className="ml-2 text-xs font-bold text-muted">{t.members} {t.members === 1 ? "player" : "players"}</span></span><span className="font-black tabular-nums">{s.game === "team_battle" ? t.total : t.avg}</span></li>)}</ul>}{s.prize && (<div className="rounded-3xl border-2 border-b-4 p-4 space-y-3" style={{ borderColor: "var(--color-gold)", background: "color-mix(in srgb, var(--color-gold) 12%, var(--color-paper))" }}><p className="text-center font-black">Your prizes</p><div className="grid grid-cols-3 gap-2 text-center font-black"><div className="rounded-2xl bg-paper p-2"><div className="text-xl tabular-nums">+{s.prize.xp}</div><div className="text-xs text-muted">XP</div></div><div className="rounded-2xl bg-paper p-2"><div className="flex items-center justify-center gap-1 text-xl tabular-nums"><Gold size={20} />+{s.prize.gold}</div><div className="text-xs text-muted">Coins</div></div><div className="rounded-2xl bg-paper p-2"><div className="flex items-center justify-center gap-1 text-xl tabular-nums"><Gem size={20} />+{s.prize.gems}</div><div className="text-xs text-muted">Diamonds</div></div></div><p className="text-center text-xs font-bold text-muted">{s.prize.correct} of {s.prize.answered} right{s.prize.streak >= 3 ? ` · best run ${s.prize.streak} in a row` : ""}</p></div>)}{!s.prize && <p className="text-center text-sm font-semibold text-muted">Answer at least 3 questions to earn prizes.</p>}
      <h2 className="text-lg font-black">Everyone</h2>{roster}
      {s.format !== "solo" && canRun ? <button type="button" onClick={again} className="btn btn-gold w-full">Play again in this lobby</button> : s.format !== "solo" ? <p className="text-center font-bold text-muted">The host can start another round. This lobby stays open.</p> : null}
      <Link href="/lobby" className="btn w-full">{s.format === "solo" ? "Play again" : "Back to lobbies"}</Link></div>);
  }

  const q = s.question!; const m = s.mine; const spectator = m.out; const notMyTurn = s.game === "hot_seat" && q.seat !== s.me; const seatName = s.players.find((p) => p.id === q.seat)?.name;
  const canAnswer = s.phase === "q" && !q.did && !spectator && !notMyTurn;
  return (<div className="space-y-4 pb-10">{bar}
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
    {q.image && <figure className="grid place-items-center rounded-2xl p-2" style={{ backgroundColor: "#ffffff" }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img key={q.image} src={`/media/${q.image}`} alt="Diagram for this question" className="max-h-64 w-auto max-w-full object-contain" loading="eager" decoding="async" /></figure>}
    {q.tf ? (<div className="space-y-3"><p className="rounded-2xl border-2 border-line bg-paper px-4 py-3 font-bold">Proposed answer: {q.options[0]?.text.startsWith("img:") ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={`/media/${q.options[0].text.slice(4)}`} alt="Proposed answer" className="mt-2 max-h-40 w-full rounded-xl object-contain" style={{ backgroundColor: "#ffffff" }} /> : q.options[0]?.text}</p>
      <div className="grid grid-cols-2 gap-3">{[true, false].map((v) => { const mine = q.did && q.mine === q.options[0]?.id; return <button key={String(v)} data-choice={v ? "A" : "B"} type="button" disabled={!canAnswer} onClick={() => answer(q.options[0].id, v)} className="rounded-2xl border-2 border-b-4 border-line bg-paper px-4 py-4 text-lg font-black disabled:opacity-60" style={{ color: "var(--color-ink)", outline: mine ? "2px solid var(--color-info)" : undefined }}>{v ? "True" : "False"}</button>; })}</div>
      {s.phase === "reveal" && q.tfTruth !== null && <p className="text-center font-black">{q.tfTruth ? "That answer was right." : "That answer was wrong."}</p>}</div>)
    : (<ul className="space-y-2">{q.options.map((o, oi) => { const mine = q.mine === o.id; const rev = s.phase === "reveal"; const right = rev && q.correct === o.id; const wrong = rev && mine && !right;
      return (<li key={o.id}><button type="button" disabled={!canAnswer} onClick={() => answer(o.id)} data-choice={"ABCDEF"[oi]} className="w-full rounded-2xl border-2 border-b-4 px-4 py-3 text-left font-bold disabled:opacity-100"
        style={{ background: right ? "color-mix(in srgb, var(--color-ok) 20%, var(--color-paper))" : wrong ? "color-mix(in srgb, var(--color-bad) 18%, var(--color-paper))" : "var(--color-paper)", borderColor: right ? "var(--color-ok)" : wrong ? "var(--color-bad)" : mine ? "var(--color-info)" : "var(--color-line)", color: "var(--color-ink)" }}><span className="flex items-center gap-3"><span className="grid size-7 shrink-0 place-items-center rounded-lg text-sm font-black" style={{ background: right ? "var(--color-ok)" : wrong ? "var(--color-bad)" : "var(--color-snow)", color: right || wrong ? "#fff" : "var(--color-muted)" }}>{"ABCDEF"[oi]}</span><span className="min-w-0 flex-1">{o.text.startsWith("img:") ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={`/media/${o.text.slice(4)}`} alt={`Option ${"ABCDEF"[oi]}`} className="max-h-40 w-full rounded-xl object-contain" style={{ backgroundColor: "#ffffff" }} loading="eager" decoding="async" /> : o.text}</span></span></button></li>); })}</ul>)}
    {s.game === "double_down" && !m.doubled && canAnswer && <button type="button" onClick={() => setDbl((v) => !v)} aria-pressed={dbl} className="w-full rounded-2xl border-2 min-h-11 font-black" style={{ borderColor: dbl ? "var(--color-gold)" : "var(--color-line)", color: dbl ? "var(--color-gold-deep, var(--color-ink))" : "var(--color-muted)", background: "var(--color-paper)" }}>{dbl ? "Doubling this question" : "Double this question (once only)"}</button>}
    {s.phase === "q" && q.did && <p className="text-center font-black text-muted">Locked in. Waiting for the others...</p>}
    {s.phase === "reveal" && q.spot && (<div className="flex items-center gap-3 rounded-2xl border-2 px-3 py-2" style={{ borderColor: "var(--color-gold)", background: "color-mix(in srgb, var(--color-gold) 12%, var(--color-paper))" }}><Avatar avatar={q.spot.avatar} name={q.spot.name} size={40} /><div className="min-w-0 flex-1"><div className="text-[11px] font-black uppercase tracking-wide text-gold-deep">Fastest correct</div><div className="truncate font-black">{q.spot.name}</div></div><div className="text-right"><div className="font-black tabular-nums">{(q.spot.ms / 1000).toFixed(1)} s</div>{q.acc !== null && <div className="text-xs font-bold text-muted">{q.acc}% got it</div>}</div></div>)}
    {s.phase === "reveal" && q.id && <div className="flex justify-center text-muted"><FlagButton questionId={q.id} /></div>}
    {s.phase === "reveal" && q.did && q.got !== null && <p className="text-center font-black">{q.got > 0 ? `+${q.got}` : q.got < 0 ? `${q.got}` : "No points"}</p>}
    {s.hidden && <p className="text-center text-sm font-bold text-muted">Scores stay hidden until the end.</p>}
    <h3 className="pt-2 text-sm font-black uppercase tracking-wide text-muted">Scores</h3>{roster}</div>);
}
