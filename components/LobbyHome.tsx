"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { createPortal } from "react-dom";
import { SOLO_GAMES, gameOf } from "@/lib/lobbyGames";
import { GamePreview } from "@/components/GamePreview";
import { moduleCover } from "@/lib/moduleArt";
import { Icon } from "@/components/Icons";

const WHY: Record<string, string> = { none: "No lobby has that code", started: "That game has already started", full: "That lobby is full", slow: "You opened too many lobbies. Try again later", auth: "Sign in first" };
const FORMATS = [
  { id: "duel", name: "One on one", sub: "You and one other player", game: null, size: 2 },
  { id: "ffa", name: "Everyone", sub: "Everyone for themselves", game: null, size: 40 },
  { id: "team", name: "Teams", sub: "Red against Blue", game: "team_battle", size: 40 },
  { id: "class", name: "Class vs class", sub: "Each class is a team", game: "class_vs_class", size: 200 },
  { id: "school", name: "School vs school", sub: "Each school is a team", game: "school_vs_school", size: 200 },
] as const;

/** Open a lobby (one on one, everyone, teams, classes) or join one with a code. */
export function LobbyHome() {
  const router = useRouter(); const sb = supabaseBrowser();
  const [mods, setMods] = useState<{ code: string; title: string }[]>([]); const [mod, setMod] = useState(""); const [fmt, setFmt] = useState<(typeof FORMATS)[number]["id"]>("duel"); const [size, setSize] = useState(40);
  const [modOpen, setModOpen] = useState(false); const [game, setGame] = useState("quick_quiz"); const [code, setCode] = useState(""); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { sb.from("modules").select("code,title").eq("status", "published").neq("code", "").order("code").then(({ data }) => setMods((data ?? []) as { code: string; title: string }[])); }, [sb]);
  const f = FORMATS.find((x) => x.id === fmt)!; const g = f.game ?? game;
  const make = async () => { setBusy(true); setMsg(""); const { data } = await sb.rpc("lobby_create", { p_game: g, p_module: mod, p_max: f.id === "duel" ? 2 : f.id === "ffa" ? size : f.size === 200 ? 200 : size, p_format: f.id }); const d = data as { ok: boolean; code?: string; why?: string } | null; setBusy(false); if (d?.ok) router.push(`/lobby/${d.code}`); else setMsg(WHY[d?.why ?? ""] ?? "Could not open a lobby"); };
  const join = async () => { setBusy(true); setMsg(""); const { data } = await sb.rpc("lobby_join", { p_code: code }); const d = data as { ok: boolean; code?: string; why?: string } | null; setBusy(false); if (d?.ok) router.push(`/lobby/${d.code}`); else setMsg(WHY[d?.why ?? ""] ?? "Could not join"); };
  const chip = (on: boolean) => ({ borderColor: on ? "var(--color-info)" : "var(--color-line)", color: on ? "var(--color-info)" : "var(--color-ink)", background: "var(--color-paper)" });
  return (<div className="space-y-5 pb-10">
    <h1 className="text-2xl">Play with friends</h1>
    <section className="space-y-4 rounded-3xl border-2 border-b-4 border-line bg-paper p-4"><h2 className="text-lg font-black">Open a lobby</h2>
      <div className="grid grid-cols-2 gap-2">{FORMATS.map((x) => <button key={x.id} type="button" onClick={() => setFmt(x.id)} aria-pressed={fmt === x.id} className="rounded-2xl border-2 p-3 text-left" style={chip(fmt === x.id)}><span className="block font-black leading-tight">{x.name}</span><span className="block text-xs font-semibold text-muted">{x.sub}</span></button>)}</div>
      {!f.game && <div><div className="text-sm font-bold text-muted mb-2">Choose a game</div>
        <ul className="grid grid-cols-2 gap-3">{SOLO_GAMES.map((x) => (<li key={x.id}><button type="button" onClick={() => setGame(x.id)} aria-pressed={game === x.id} className="relative w-full overflow-hidden rounded-2xl border-2 border-b-4 bg-paper text-left" style={{ borderColor: game === x.id ? "var(--color-info)" : "var(--color-line)" }}>
          <span className="block aspect-[8/5] overflow-hidden"><GamePreview id={x.id} /></span>
          <span className="block p-2.5"><span className="block font-black leading-tight">{x.name}</span><span className="mt-0.5 block text-[11px] font-semibold leading-snug text-muted line-clamp-2">{x.rule}</span></span>
          {game === x.id && <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full text-white" style={{ background: "var(--color-info)" }}><Icon name="check" size={16} /></span>}
        </button></li>))}</ul></div>}
      {f.game && <div className="overflow-hidden rounded-2xl border-2 border-line"><div className="aspect-[8/3] overflow-hidden"><GamePreview id={f.game} /></div></div>}
      <p className="rounded-xl bg-snow px-3 py-2 text-sm font-semibold text-muted">{gameOf(g).rule}</p>
      <div><div className="text-sm font-bold text-muted mb-1">Questions from</div>
        <button type="button" onClick={() => setModOpen(true)} className="flex w-full items-center gap-3 rounded-2xl border-2 border-b-4 border-line bg-paper p-2 text-left">
          <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl" style={{ background: "var(--color-snow)" }}>{mod ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={moduleCover(mod, "anatomy")} alt="" className="size-full object-contain" /> : <Icon name="library" size={24} />}</span>
          <span className="min-w-0 flex-1"><span className="block font-black">{mod || "Any module"}</span><span className="block truncate text-xs font-semibold text-muted">{mods.find((m) => m.code === mod)?.title ?? "A mix from every module"}</span></span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-muted" aria-hidden><path d="m6 9 6 6 6-6" /></svg></button></div>
      {(f.id === "ffa" || f.id === "team") && <div><div className="text-sm font-bold text-muted mb-1">Players allowed</div><div className="grid grid-cols-3 gap-2">{[5, 10, 20, 40, 100, 200].map((n) => <button key={n} type="button" onClick={() => setSize(n)} aria-pressed={size === n} className="rounded-xl border-2 min-h-11 font-black" style={chip(size === n)}>{n === 200 ? "Whole class" : n}</button>)}</div></div>}
      <p className="text-xs font-semibold text-muted">Next you get a code and an invite link. You can also send invites straight to your class or friends.</p>
      <button type="button" disabled={busy} onClick={make} className="btn btn-info w-full">Open lobby</button></section>
    <section className="space-y-3 rounded-3xl border-2 border-b-4 border-line bg-paper p-4"><h2 className="text-lg font-black">Join with a code</h2>
      <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))} inputMode="text" autoCapitalize="characters" placeholder="ABC123" aria-label="Lobby code" className="input w-full text-center !text-2xl font-black tracking-[0.3em]" />
      <button type="button" disabled={busy || code.length < 6} onClick={join} className="btn btn-theme w-full">Join</button></section>
    {modOpen && createPortal(<div className="confirm-back" onClick={() => setModOpen(false)} role="presentation"><div className="confirm-sheet !p-0 flex flex-col" style={{ maxHeight: "82dvh" }} role="dialog" aria-label="Choose a module" onClick={(e) => e.stopPropagation()}>
      <div className="px-4 pt-4 pb-2"><div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" /><h3 className="text-lg font-black">Questions from</h3></div>
      <ul className="grid grid-cols-2 gap-3 overflow-y-auto px-4 pb-5 overscroll-contain">
        <li><button type="button" onClick={() => { setMod(""); setModOpen(false); }} className="w-full overflow-hidden rounded-2xl border-2 border-b-4 bg-paper text-left" style={{ borderColor: mod === "" ? "var(--color-info)" : "var(--color-line)" }}><span className="grid aspect-[4/3] place-items-center" style={{ background: "linear-gradient(135deg,#7C5CFF,#4B2FD0)", color: "#fff" }}><Icon name="library" size={44} /></span><span className="block p-2.5"><span className="block font-black">Any module</span><span className="block text-xs font-semibold text-muted">A mix from everything</span></span></button></li>
        {mods.map((m) => (<li key={m.code}><button type="button" onClick={() => { setMod(m.code); setModOpen(false); }} className="w-full overflow-hidden rounded-2xl border-2 border-b-4 bg-paper text-left" style={{ borderColor: mod === m.code ? "var(--color-info)" : "var(--color-line)" }}>
          <span className="block aspect-[4/3] overflow-hidden bg-snow">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={moduleCover(m.code, "anatomy")} alt="" loading="lazy" className="size-full object-cover" /></span>
          <span className="block p-2.5"><span className="block font-black">{m.code}</span><span className="block text-xs font-semibold leading-snug text-muted line-clamp-2">{m.title}</span></span></button></li>))}
      </ul></div></div>, document.body)}
    {msg && <p role="status" className="text-center font-black text-bad">{msg}</p>}
  </div>);
}
