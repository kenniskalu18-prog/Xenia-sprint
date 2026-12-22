"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { createPortal } from "react-dom";
import { SOLO_GAMES, gameOf } from "@/lib/lobbyGames";
import { GamePreview } from "@/components/GamePreview";
import { SchoolBadge } from "@/components/SchoolPicker";
import { moduleCover } from "@/lib/moduleArt";
import { Icon } from "@/components/Icons";
import { RulesSheet, rulesOff } from "@/components/RulesSheet";

const WHY: Record<string, string> = { none: "No lobby has that code", started: "That game has already started", full: "That lobby is full", slow: "You opened too many lobbies. Try again later", auth: "Sign in first", pick: "Pick at least two classes", schools: "Pick classes from at least two different schools", notmine: "One of the classes must be a class you are in", class: "Your class is not in this game", pending: "Asked the host. You will be let in when they approve", denied: "The host did not let you in" };
const FORMATS = [
  { id: "solo", name: "Single player", about: "You against the computer. Pick any game. No one else needed.", game: null, size: 2 },
  { id: "duel", name: "One on one", about: "You and one other player.", game: null, size: 2 },
  { id: "ffa", name: "Free for all", about: "Anyone with the code can join. Everyone plays for themselves and the best score wins.", game: null, size: 40 },
  { id: "team", name: "Teams", about: "Red against Blue.", game: "team_battle", size: 40 },
  { id: "class", name: "Class vs class", about: "Pick the classes. Each class is a team.", game: "class_vs_class", size: 200 },
  { id: "school", name: "School vs school", about: "Pick classes from different schools. Each school is a team.", game: "school_vs_school", size: 200 },
] as const;
type Cls = { id: string; name: string; school: string; members: number; mine: boolean };

const Chev = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-muted" aria-hidden><path d="m9 6 6 6-6 6" /></svg>;

/** Art for "any module": a fan of books on a purple sky with sparkles, drawn here. */
function AnyArt({ className = "" }: { className?: string }) {
  return (<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
    <defs><linearGradient id="anyg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8B6BFF" /><stop offset="1" stopColor="#3B22B8" /></linearGradient></defs>
    <rect width="160" height="100" fill="url(#anyg)" />
    <circle cx="128" cy="18" r="34" fill="#ffffff" opacity=".08" /><circle cx="22" cy="92" r="40" fill="#ffffff" opacity=".07" />
    <g transform="translate(80 58)">
      <rect x="-42" y="-30" width="22" height="58" rx="5" fill="#FF8A3D" transform="rotate(-14 -31 0)" />
      <rect x="-22" y="-36" width="22" height="64" rx="5" fill="#22C1F2" transform="rotate(-4 -11 0)" />
      <rect x="0" y="-36" width="22" height="64" rx="5" fill="#FFD23F" transform="rotate(6 11 0)" />
      <rect x="22" y="-30" width="22" height="58" rx="5" fill="#FF5D8F" transform="rotate(16 33 0)" />
      <path d="M-30 -18h8M-10 -24h8M12 -24h8M34 -18h8" stroke="#ffffff" strokeOpacity=".7" strokeWidth="3" strokeLinecap="round" />
    </g>
    <path d="M30 24l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" fill="#FFE98A" /><path d="M134 62l1.8 4.2 4.2 1.8-4.2 1.8-1.8 4.2-1.8-4.2-4.2-1.8 4.2-1.8z" fill="#ffffff" opacity=".9" />
  </svg>);
}

function Sheet({ title, onClose, children, footer }: { title: string; onClose: () => void; children: React.ReactNode; footer?: React.ReactNode }) {
  useEffect(() => { const o = document.body.style.overflow; document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = o; }; }, []);
  return createPortal(<div className="confirm-back" onClick={onClose} role="presentation">
    <div role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()} style={{ background: "var(--color-paper)", color: "var(--color-ink)", borderRadius: "28px 28px 0 0", width: "100%", maxWidth: 520, margin: "0 auto", display: "flex", flexDirection: "column", height: "min(82dvh, 680px)", animation: "sheetup .22s ease-out" }}>
      <div className="shrink-0 px-4 pt-3 pb-2"><div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" /><h3 className="text-lg font-black">{title}</h3></div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4" style={{ WebkitOverflowScrolling: "touch", touchAction: "pan-y" }}>{children}</div>
      {footer && <div className="shrink-0 border-t border-line px-4 pt-3" style={{ paddingBottom: "calc(12px + env(safe-area-inset-bottom, 0px))" }}>{footer}</div>}
    </div></div>, document.body);
}

const Row = ({ label, value, sub, thumb, onClick }: { label: string; value: string; sub?: string; thumb: React.ReactNode; onClick: () => void }) => (
  <button type="button" onClick={onClick} className="flex w-full items-center gap-3 rounded-2xl border-2 border-b-4 border-line bg-paper p-2 text-left active:translate-y-px">
    <span className="grid h-12 w-[4.5rem] shrink-0 place-items-center overflow-hidden rounded-xl bg-snow">{thumb}</span>
    <span className="min-w-0 flex-1"><span className="block text-[11px] font-black uppercase tracking-wide text-muted">{label}</span><span className="block truncate font-black leading-tight">{value}</span>{sub && <span className="block truncate text-xs font-semibold text-muted">{sub}</span>}</span><Chev /></button>);

/** Open a lobby (one on one, everyone, teams, classes, schools) or join one with a code. */
export function LobbyHome() {
  const router = useRouter(); const sb = useMemo(() => supabaseBrowser(), []);
  const [mods, setMods] = useState<{ id?: string; code: string; title: string }[]>([]); const [mod, setMod] = useState(""); const [fmt, setFmt] = useState<(typeof FORMATS)[number]["id"]>("solo"); const [size, setSize] = useState(40);
  const [sheet, setSheet] = useState<null | "mod" | "game" | "cls" | "topics">(null); const [game, setGame] = useState("quick_quiz"); const [code, setCode] = useState(""); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { const q = new URLSearchParams(window.location.search); const m = q.get("m"); const f = q.get("f"); if (m) setMod(m); if (f && FORMATS.some((x) => x.id === f)) setFmt(f as (typeof FORMATS)[number]["id"]); }, []);
  const [topicSet, setTopicSet] = useState<Set<string>>(new Set()); const [qn, setQn] = useState(0); const [level, setLevel] = useState("mixed"); const [lname, setLname] = useState("");
  const [lessons, setLessons] = useState<{ id: string; title: string; position: number }[]>([]);
  const [mine, setMine] = useState<{ code: string; name: string | null; game: string; status: string; format: string; players: number }[]>([]);
  useEffect(() => { setTopicSet(new Set()); const id = mods.find((m) => m.code === mod)?.id; if (!mod || !id) { setLessons([]); return; } sb.from("lessons").select("id,title,position").eq("module_id", id).eq("status", "published").order("position").then(({ data }) => setLessons(((data ?? []) as { id: string; title: string; position: number }[]).filter((l) => !/^Final Boss/i.test(l.title)))); }, [mod, mods, sb]);
  useEffect(() => { sb.rpc("my_lobbies").then(({ data }) => setMine((data ?? []) as typeof mine)); }, [sb]); // eslint-disable-line react-hooks/exhaustive-deps
  const [classes, setClasses] = useState<Cls[]>([]); const [cq, setCq] = useState(""); const [picked, setPicked] = useState<Record<string, Cls>>({});
  useEffect(() => { sb.from("modules").select("id,code,title").eq("status", "published").neq("code", "").order("code").then(({ data }) => setMods((data ?? []) as { id?: string; code: string; title: string }[])); }, [sb]);
  const f = FORMATS.find((x) => x.id === fmt)!; const g = f.game ?? game; const isCls = fmt === "class" || fmt === "school";
  useEffect(() => { if (sheet !== "cls") return; const t = setTimeout(() => sb.rpc("lobby_classes", { p_q: cq.trim() }).then(({ data }) => setClasses((data ?? []) as Cls[])), 200); return () => clearTimeout(t); }, [sheet, cq, sb]);
  const chosen = Object.values(picked); const nSchools = new Set(chosen.map((c) => c.school)).size;
  const clsOk = fmt === "school" ? chosen.length >= 2 && nSchools >= 2 : chosen.length >= 2;
  const [ask, setAsk] = useState(false);
  const tryMake = () => { if (rulesOff() || (isCls && !clsOk)) void make(); else setAsk(true); };
  const make = async () => {
    if (isCls && !clsOk) { setSheet("cls"); return; }
    setBusy(true); setMsg("");
    const { data } = await sb.rpc("lobby_create", { p_game: g, p_module: mod, p_max: f.id === "duel" ? 2 : f.id === "ffa" ? size : f.size === 200 ? 200 : size, p_format: f.id, p_classes: isCls ? chosen.map((c) => c.id) : [] });
    const d = data as { ok: boolean; code?: string; why?: string } | null;
    if (d?.ok && d.code) {
      await sb.rpc("lobby_topics", { p_code: d.code, p_lessons: [...topicSet], p_level: level, p_n: qn || null });
      if (lname.trim() && fmt !== "solo") await sb.rpc("lobby_name", { p_code: d.code, p_name: lname });
    }
    if (d?.ok && fmt === "solo") { const st = await sb.rpc("lobby_start", { p_code: d.code }); const sd = st.data as { ok: boolean; why?: string } | null; if (!sd?.ok) { setBusy(false); setMsg(sd?.why === "noq" ? "Not enough questions in that module yet" : "Could not start"); return; } }
    setBusy(false); if (d?.ok) router.push(`/lobby/${d.code}`); else setMsg(WHY[d?.why ?? ""] ?? "Could not open a lobby");
  };
  const join = async () => { setBusy(true); setMsg(""); const { data } = await sb.rpc("lobby_join", { p_code: code }); const d = data as { ok: boolean; code?: string; why?: string } | null; setBusy(false); if (d?.ok) router.push(`/lobby/${d.code}`); else if (d?.why === "pending" || d?.why === "denied") router.push(`/lobby/${code}`); else setMsg(WHY[d?.why ?? ""] ?? "Could not join"); };
  const chip = (on: boolean) => ({ borderColor: on ? "var(--color-info)" : "var(--color-line)", color: on ? "var(--color-info)" : "var(--color-ink)", background: on ? "color-mix(in srgb, var(--color-info) 12%, var(--color-paper))" : "var(--color-paper)" });
  const byS = useMemo(() => { const m = new Map<string, Cls[]>(); for (const c of classes) { const a = m.get(c.school) ?? []; a.push(c); m.set(c.school, a); } return [...m.entries()]; }, [classes]);
  const modTitle = mods.find((m) => m.code === mod)?.title;
  return (<div className="space-y-4 pb-10">
    {ask && <RulesSheet game={g} onDismiss={() => setAsk(false)} cta={fmt === "solo" ? "Start" : "Open lobby"} onClose={() => { setAsk(false); void make(); }} />}
    <div className="flex items-center gap-3"><button type="button" aria-label="Back" onClick={() => (window.history.length > 1 ? router.back() : router.push("/blitz"))} className="grid size-11 shrink-0 place-items-center rounded-full border-2 border-line bg-paper text-ink active:scale-95"><Icon name="back" size={22} /></button><h1 className="text-2xl">Play with friends</h1></div>
    <section className="space-y-3 rounded-3xl border-2 border-b-4 border-line bg-paper p-3.5">
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Who plays">{FORMATS.map((x) => <button key={x.id} type="button" role="tab" onClick={() => setFmt(x.id)} aria-selected={fmt === x.id} className="shrink-0 rounded-full border-2 px-3.5 min-h-10 text-sm font-black" style={chip(fmt === x.id)}>{x.name}</button>)}</div>
      <p className="text-xs font-semibold text-muted -mt-1">{f.about}</p>
      <Row label="Game" value={gameOf(g).name} sub={gameOf(g).rule} thumb={<GamePreview id={g} className="h-full w-full" />} onClick={() => !f.game && setSheet("game")} />
      {isCls && <Row label="Classes playing" value={chosen.length ? `${chosen.length} ${chosen.length === 1 ? "class" : "classes"} from ${nSchools} ${nSchools === 1 ? "school" : "schools"}` : "Pick the classes"} sub={chosen.length ? chosen.map((c) => c.name).join(", ") : fmt === "school" ? "At least two schools" : "At least two classes"} thumb={<span className="grid size-full place-items-center" style={{ background: "linear-gradient(135deg,#FF8A3D,#E5484D)", color: "#fff" }}><Icon name="friends" size={26} /></span>} onClick={() => setSheet("cls")} />}
      <Row label="Questions from" value={mod || "Any module"} sub={modTitle ?? "A mix from every module"} thumb={mod ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={moduleCover(mod, "anatomy")} alt="" className="size-full object-cover" /> : <AnyArt className="size-full" />} onClick={() => setSheet("mod")} />
      {mod && lessons.length > 0 && <Row label="Topics" value={topicSet.size ? `${topicSet.size} topic${topicSet.size === 1 ? "" : "s"} picked` : "All topics in the module"} sub="Tap to pick the topics you want to compete on" thumb={<span className="text-lg font-black text-info">{topicSet.size || "All"}</span>} onClick={() => setSheet("topics")} />}
      <div className="flex items-center gap-2"><span className="shrink-0 text-xs font-black uppercase tracking-wide text-muted w-16">Questions</span><div className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto pb-0.5">{[0, 5, 10, 15, 20, 30, 50].map((n) => <button key={n} type="button" onClick={() => setQn(n)} className="shrink-0 rounded-full border-2 px-3 py-1 text-sm font-black" style={chip(qn === n)}>{n || "Auto"}</button>)}</div></div>
      <div className="flex items-center gap-2"><span className="shrink-0 text-xs font-black uppercase tracking-wide text-muted w-16">Level</span><div className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto pb-0.5">{([["mixed", "Mixed"], ["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]] as const).map(([v, t]) => <button key={v} type="button" onClick={() => setLevel(v)} className="shrink-0 rounded-full border-2 px-3 py-1 text-sm font-black" style={chip(level === v)}>{t}</button>)}</div></div>
      {fmt !== "solo" && <input value={lname} onChange={(e) => setLname(e.target.value.slice(0, 40))} placeholder="Name your lobby (optional)" aria-label="Lobby name" className="input w-full" />}
      {(f.id === "ffa" || f.id === "team") && <div className="flex items-center gap-2"><span className="shrink-0 text-xs font-black uppercase tracking-wide text-muted">Players</span><div className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto pb-0.5">{[5, 10, 20, 40, 100].map((n) => <button key={n} type="button" onClick={() => setSize(n)} aria-pressed={size === n} className="shrink-0 rounded-full border-2 px-3 min-h-9 text-sm font-black" style={chip(size === n)}>{n}</button>)}</div></div>}
      <button type="button" disabled={busy} onClick={tryMake} className="btn btn-info w-full">{isCls && !clsOk ? "Pick the classes" : fmt === "solo" ? "Start" : "Open lobby"}</button>
      {msg && <p role="status" className="text-center text-sm font-black text-bad">{msg}</p>}</section>
    <section className="rounded-3xl border-2 border-b-4 border-line bg-paper p-3.5"><h2 className="mb-2 text-sm font-black uppercase tracking-wide text-muted">Join with a code</h2>
      <div className="flex gap-2"><input value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))} inputMode="text" autoCapitalize="characters" placeholder="ABC123" aria-label="Lobby code" className="input min-w-0 flex-1 text-center !text-xl font-black tracking-[0.25em]" />
        <button type="button" disabled={busy || code.length < 6} onClick={join} className="btn btn-theme shrink-0 !px-6">Join</button></div></section>

    {mine.length > 0 && <section className="rounded-3xl border-2 border-b-4 border-line bg-paper p-3.5"><h2 className="mb-2 text-sm font-black uppercase tracking-wide text-muted">Your lobbies</h2>
      <ul className="space-y-2">{mine.map((l) => (<li key={l.code}><button type="button" onClick={() => router.push(`/lobby/${l.code}`)} className="flex w-full items-center gap-3 rounded-2xl border-2 border-line p-2.5 text-left">
        <span className="size-12 shrink-0 overflow-hidden rounded-xl"><GamePreview id={l.game} className="h-full w-full" /></span>
        <span className="min-w-0 flex-1"><span className="block truncate font-black">{l.name || gameOf(l.game).name}</span><span className="block text-xs font-semibold text-muted">Code {l.code}, {l.players} {l.players === 1 ? "player" : "players"}, {l.status === "waiting" ? "waiting" : l.status === "done" ? "finished" : "playing"}</span></span><Chev /></button></li>))}</ul></section>}
    <section className="space-y-2"><h2 className="text-sm font-black uppercase tracking-wide text-muted px-1">The games</h2>
      <ul className="grid grid-cols-2 gap-3">{SOLO_GAMES.map((x, i) => (<li key={x.id}><button type="button" onClick={() => { setGame(x.id); if (fmt === "team" || fmt === "class" || fmt === "school") setFmt("ffa"); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="game-card w-full overflow-hidden rounded-2xl border-2 border-b-4 border-line bg-paper text-left active:translate-y-px" style={{ animationDelay: `${(i % 6) * 0.25}s`, borderColor: game === x.id ? "var(--color-info)" : undefined }}>
        <span className="block aspect-[4/3] overflow-hidden"><GamePreview id={x.id} className="h-full w-full" /></span>
        <span className="block p-2.5"><span className="block font-black leading-tight">{x.name}</span><span className="block text-xs font-semibold leading-snug text-muted line-clamp-2">{x.rule}</span></span></button></li>))}</ul></section>

    {sheet === "topics" && <Sheet title={`Topics in ${mod}`} onClose={() => setSheet(null)} footer={<div className="flex gap-2"><button type="button" onClick={() => setTopicSet(new Set())} className="btn flex-1">All topics</button><button type="button" onClick={() => setSheet(null)} className="btn btn-info flex-1">Done</button></div>}>
      <ul className="space-y-1.5">{lessons.map((l) => { const on = topicSet.has(l.id); return (<li key={l.id}><button type="button" aria-pressed={on} onClick={() => setTopicSet((p) => { const n = new Set(p); if (n.has(l.id)) n.delete(l.id); else n.add(l.id); return n; })} className="flex w-full items-center gap-3 rounded-2xl border-2 p-3 text-left font-bold" style={chip(on)}>
        <span className="grid size-6 shrink-0 place-items-center rounded-md border-2" style={{ borderColor: on ? "var(--color-info)" : "var(--color-line)", background: on ? "var(--color-info)" : "transparent", color: "#fff" }}>{on && <Icon name="check" size={14} />}</span><span className="min-w-0">{l.title}</span></button></li>); })}</ul></Sheet>}

    {sheet === "game" && <Sheet title="Choose a game" onClose={() => setSheet(null)} footer={<div className="space-y-2"><p className="text-sm font-semibold leading-snug text-muted"><span className="font-black text-ink">{gameOf(game).name}.</span> {gameOf(game).rule}</p><button type="button" onClick={() => setSheet(null)} className="btn btn-info w-full">Choose {gameOf(game).name}</button></div>}>
      <ul className="grid grid-cols-3 gap-2.5">{SOLO_GAMES.map((x) => (<li key={x.id}><button type="button" aria-pressed={game === x.id} onClick={() => setGame(x.id)} className="relative w-full overflow-hidden rounded-2xl border-2 border-b-4 bg-paper text-left" style={{ borderColor: game === x.id ? "var(--color-info)" : "var(--color-line)" }}>
        <span className="block aspect-square overflow-hidden"><GamePreview id={x.id} className="h-full w-full" /></span>
        <span className="block px-1.5 py-1.5 text-center text-xs font-black leading-tight">{x.name}</span>
        {game === x.id && <span className="absolute right-1 top-1 grid size-5 place-items-center rounded-full text-white" style={{ background: "var(--color-info)" }}><Icon name="check" size={13} /></span>}</button></li>))}</ul></Sheet>}

    {sheet === "mod" && <Sheet title="Questions from" onClose={() => setSheet(null)}>
      <ul className="grid grid-cols-2 gap-3">
        <li><button type="button" onClick={() => { setMod(""); setSheet(null); }} className="w-full overflow-hidden rounded-2xl border-2 border-b-4 bg-paper text-left" style={{ borderColor: mod === "" ? "var(--color-info)" : "var(--color-line)" }}><span className="block aspect-[4/3] overflow-hidden"><AnyArt className="size-full" /></span><span className="block p-2.5"><span className="block font-black">Any module</span><span className="block text-xs font-semibold text-muted">A mix from everything</span></span></button></li>
        {mods.map((m) => (<li key={m.code}><button type="button" onClick={() => { setMod(m.code); setSheet(null); }} className="w-full overflow-hidden rounded-2xl border-2 border-b-4 bg-paper text-left" style={{ borderColor: mod === m.code ? "var(--color-info)" : "var(--color-line)" }}>
          <span className="block aspect-[4/3] overflow-hidden bg-snow">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={moduleCover(m.code, "anatomy")} alt="" loading="lazy" className="size-full object-cover" /></span>
          <span className="block p-2.5"><span className="block font-black">{m.code}</span><span className="block text-xs font-semibold leading-snug text-muted line-clamp-2">{m.title}</span></span></button></li>))}
      </ul></Sheet>}

    {sheet === "cls" && <Sheet title={fmt === "school" ? "Pick classes from different schools" : "Pick the classes"} onClose={() => setSheet(null)} footer={<button type="button" disabled={!clsOk} onClick={() => setSheet(null)} className="btn btn-info w-full">{clsOk ? `Done, ${chosen.length} picked` : fmt === "school" ? "Pick classes from two schools" : "Pick at least two classes"}</button>}>
      <div className="searchbar mb-3 flex items-center gap-2 rounded-2xl border-2 border-line bg-snow px-3 min-h-11"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" className="text-muted" aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg><input value={cq} onChange={(e) => setCq(e.target.value)} placeholder="Search class or school" aria-label="Search classes" className="min-w-0 flex-1 bg-transparent font-bold text-ink outline-none" /></div>
      <p className="mb-3 text-xs font-semibold text-muted">One of the classes must be a class you are in. After you open the lobby you invite the players from these classes.</p>
      {byS.length === 0 && <p className="py-8 text-center font-bold text-muted">No classes found. A class shows here once its owner has set its school.</p>}
      {byS.map(([school, list]) => (<div key={school} className="mb-4"><div className="mb-1.5 flex items-center gap-2"><SchoolBadge label={school} size={26} /><span className="min-w-0 flex-1 truncate text-sm font-black">{school}</span></div>
        <ul className="space-y-1.5">{list.map((c) => { const on = !!picked[c.id]; return (<li key={c.id}><button type="button" aria-pressed={on} onClick={() => setPicked((p) => { const n = { ...p }; if (n[c.id]) delete n[c.id]; else n[c.id] = c; return n; })} className="flex w-full items-center gap-3 rounded-2xl border-2 px-3 min-h-14 text-left" style={chip(on)}>
          <span className="min-w-0 flex-1"><span className="block truncate font-black text-ink">{c.name}{c.mine && <span className="ml-2 text-[11px] font-black uppercase text-gold-deep">Yours</span>}</span><span className="block text-xs font-semibold text-muted">{c.members} {c.members === 1 ? "member" : "members"}</span></span>
          <span className="grid size-6 shrink-0 place-items-center rounded-full border-2" style={on ? { background: "var(--color-info)", borderColor: "var(--color-info)", color: "#fff" } : { borderColor: "var(--color-line)" }}>{on && <Icon name="check" size={14} />}</span></button></li>); })}</ul></div>))}
    </Sheet>}
  </div>);
}
