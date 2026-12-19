"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { LOBBY_GAMES, gameOf } from "@/lib/lobbyGames";

const WHY: Record<string, string> = { none: "No lobby has that code", started: "That game has already started", full: "That lobby is full", slow: "You opened too many lobbies. Try again later", auth: "Sign in first" };

/** Open a lobby or join one with a code. */
export function LobbyHome() {
  const router = useRouter(); const sb = supabaseBrowser();
  const [mods, setMods] = useState<{ code: string; title: string }[]>([]); const [mod, setMod] = useState(""); const [size, setSize] = useState(40);
  const [game, setGame] = useState("quick_quiz"); const [code, setCode] = useState(""); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { sb.from("modules").select("code,title").eq("status", "published").neq("code", "").order("code").then(({ data }) => setMods((data ?? []) as { code: string; title: string }[])); }, [sb]);
  const make = async () => { setBusy(true); setMsg(""); const { data } = await sb.rpc("lobby_create", { p_game: game, p_module: mod, p_max: size }); const d = data as { ok: boolean; code?: string; why?: string } | null; setBusy(false); if (d?.ok) router.push(`/lobby/${d.code}`); else setMsg(WHY[d?.why ?? ""] ?? "Could not open a lobby"); };
  const join = async () => { setBusy(true); setMsg(""); const { data } = await sb.rpc("lobby_join", { p_code: code }); const d = data as { ok: boolean; code?: string; why?: string } | null; setBusy(false); if (d?.ok) router.push(`/lobby/${d.code}`); else setMsg(WHY[d?.why ?? ""] ?? "Could not join"); };
  return (<div className="space-y-5 pb-10">
    <h1 className="text-2xl">Play with friends</h1>
    <section className="space-y-3 rounded-3xl border-2 border-b-4 border-line bg-paper p-4"><h2 className="text-lg font-black">Open a lobby</h2>
      <div><div className="text-sm font-bold text-muted mb-1">Game</div>
        {(["Classic", "Survival", "Scoring", "Twists", "Teams"] as const).map((grp) => (<div key={grp} className="mb-2"><div className="text-[11px] font-black uppercase tracking-wide text-muted mb-1">{grp}</div>
          <div className="flex flex-wrap gap-2">{LOBBY_GAMES.filter((g) => g.group === grp).map((g) => <button key={g.id} type="button" onClick={() => setGame(g.id)} aria-pressed={game === g.id} className="rounded-xl border-2 px-3 min-h-10 text-sm font-black" style={{ borderColor: game === g.id ? "var(--color-info)" : "var(--color-line)", color: game === g.id ? "var(--color-info)" : "var(--color-ink)", background: "var(--color-paper)" }}>{g.name}</button>)}</div></div>))}
        <p className="rounded-xl bg-snow px-3 py-2 text-sm font-semibold text-muted">{gameOf(game).rule}</p></div>
      <label className="block text-sm font-bold text-muted">Questions from
        <select value={mod} onChange={(e) => setMod(e.target.value)} className="input mt-1 w-full !text-base"><option value="">Any module</option>{mods.map((m) => <option key={m.code} value={m.code}>{m.code} · {m.title}</option>)}</select></label>
      <div><div className="text-sm font-bold text-muted mb-1">Players allowed</div><div className="grid grid-cols-4 gap-2">{[5, 10, 20, 40].map((n) => <button key={n} type="button" onClick={() => setSize(n)} aria-pressed={size === n} className="rounded-xl border-2 min-h-11 font-black" style={{ borderColor: size === n ? "var(--color-info)" : "var(--color-line)", color: size === n ? "var(--color-info)" : "var(--color-ink)", background: "var(--color-paper)" }}>{n}</button>)}</div></div>
      <button type="button" disabled={busy} onClick={make} className="btn btn-info w-full">Open lobby</button></section>
    <section className="space-y-3 rounded-3xl border-2 border-b-4 border-line bg-paper p-4"><h2 className="text-lg font-black">Join with a code</h2>
      <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))} inputMode="text" autoCapitalize="characters" placeholder="ABC123" aria-label="Lobby code" className="input w-full text-center !text-2xl font-black tracking-[0.3em]" />
      <button type="button" disabled={busy || code.length < 6} onClick={join} className="btn btn-theme w-full">Join</button></section>
    {msg && <p role="status" className="text-center font-black text-bad">{msg}</p>}
  </div>);
}
