"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { SOLO_GAMES, gameOf } from "@/lib/lobbyGames";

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
  const [game, setGame] = useState("quick_quiz"); const [code, setCode] = useState(""); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { sb.from("modules").select("code,title").eq("status", "published").neq("code", "").order("code").then(({ data }) => setMods((data ?? []) as { code: string; title: string }[])); }, [sb]);
  const f = FORMATS.find((x) => x.id === fmt)!; const g = f.game ?? game;
  const make = async () => { setBusy(true); setMsg(""); const { data } = await sb.rpc("lobby_create", { p_game: g, p_module: mod, p_max: f.id === "duel" ? 2 : f.id === "ffa" ? size : f.size === 200 ? 200 : size, p_format: f.id }); const d = data as { ok: boolean; code?: string; why?: string } | null; setBusy(false); if (d?.ok) router.push(`/lobby/${d.code}`); else setMsg(WHY[d?.why ?? ""] ?? "Could not open a lobby"); };
  const join = async () => { setBusy(true); setMsg(""); const { data } = await sb.rpc("lobby_join", { p_code: code }); const d = data as { ok: boolean; code?: string; why?: string } | null; setBusy(false); if (d?.ok) router.push(`/lobby/${d.code}`); else setMsg(WHY[d?.why ?? ""] ?? "Could not join"); };
  const chip = (on: boolean) => ({ borderColor: on ? "var(--color-info)" : "var(--color-line)", color: on ? "var(--color-info)" : "var(--color-ink)", background: "var(--color-paper)" });
  return (<div className="space-y-5 pb-10">
    <h1 className="text-2xl">Play with friends</h1>
    <section className="space-y-4 rounded-3xl border-2 border-b-4 border-line bg-paper p-4"><h2 className="text-lg font-black">Open a lobby</h2>
      <div className="grid grid-cols-2 gap-2">{FORMATS.map((x) => <button key={x.id} type="button" onClick={() => setFmt(x.id)} aria-pressed={fmt === x.id} className="rounded-2xl border-2 p-3 text-left" style={chip(fmt === x.id)}><span className="block font-black leading-tight">{x.name}</span><span className="block text-xs font-semibold text-muted">{x.sub}</span></button>)}</div>
      {!f.game && <div><div className="text-sm font-bold text-muted mb-1">Game</div>
        {(["Classic", "Survival", "Scoring", "Twists"] as const).map((grp) => (<div key={grp} className="mb-2"><div className="text-[11px] font-black uppercase tracking-wide text-muted mb-1">{grp}</div>
          <div className="flex flex-wrap gap-2">{SOLO_GAMES.filter((x) => x.group === grp).map((x) => <button key={x.id} type="button" onClick={() => setGame(x.id)} aria-pressed={game === x.id} className="rounded-xl border-2 px-3 min-h-10 text-sm font-black" style={chip(game === x.id)}>{x.name}</button>)}</div></div>))}</div>}
      <p className="rounded-xl bg-snow px-3 py-2 text-sm font-semibold text-muted">{gameOf(g).rule}</p>
      <label className="block text-sm font-bold text-muted">Questions from
        <select value={mod} onChange={(e) => setMod(e.target.value)} className="input mt-1 w-full !text-base"><option value="">Any module</option>{mods.map((m) => <option key={m.code} value={m.code}>{m.code} · {m.title}</option>)}</select></label>
      {(f.id === "ffa" || f.id === "team") && <div><div className="text-sm font-bold text-muted mb-1">Players allowed</div><div className="grid grid-cols-3 gap-2">{[5, 10, 20, 40, 100, 200].map((n) => <button key={n} type="button" onClick={() => setSize(n)} aria-pressed={size === n} className="rounded-xl border-2 min-h-11 font-black" style={chip(size === n)}>{n === 200 ? "Whole class" : n}</button>)}</div></div>}
      <p className="text-xs font-semibold text-muted">Next you get a code and an invite link. You can also send invites straight to your class or friends.</p>
      <button type="button" disabled={busy} onClick={make} className="btn btn-info w-full">Open lobby</button></section>
    <section className="space-y-3 rounded-3xl border-2 border-b-4 border-line bg-paper p-4"><h2 className="text-lg font-black">Join with a code</h2>
      <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))} inputMode="text" autoCapitalize="characters" placeholder="ABC123" aria-label="Lobby code" className="input w-full text-center !text-2xl font-black tracking-[0.3em]" />
      <button type="button" disabled={busy || code.length < 6} onClick={join} className="btn btn-theme w-full">Join</button></section>
    {msg && <p role="status" className="text-center font-black text-bad">{msg}</p>}
  </div>);
}
