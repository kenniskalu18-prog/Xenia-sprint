"use client";
import { Gem, Gold } from "@/components/Currency";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Icon } from "@/components/Icons";
import { LEAGUES, leagueTarget } from "@/lib/league";
import { MonthLeft } from "@/components/MonthLeft";
import { LeagueShield } from "@/components/LeagueShield";
import { Avatar } from "@/components/Avatar";
import { StatusAvatar, StatusSheet } from "@/components/StatusBadge";
import { supabaseBrowser } from "@/lib/supabase/client";

type Me = { tier: number; week_xp: number; target: number; demote_line?: number; rank: number; size: number; ends_at: string };
type Racer = { rank: number; name: string; username: string | null; tier: number; school: string | null; avatar: string | null; xp: number; accuracy: number | null; secs: number | null; is_me: boolean };
type Row = { rank: number; name: string; username?: string | null; avatar: string | null; xp: number; is_me: boolean; status?: string | null; school?: string | null };
const left = (iso: string) => { const ms = Math.max(0, new Date(iso).getTime() - Date.now()); const d = Math.floor(ms / 86400000), h = Math.floor((ms % 86400000) / 3600000); return d > 0 ? `${d} ${d === 1 ? "DAY" : "DAYS"}` : `${h} ${h === 1 ? "HOUR" : "HOURS"}`; };
const Arrow = ({ up }: { up: boolean }) => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden style={{ transform: up ? "none" : "rotate(180deg)" }}><path d="M12 3 3 13h5.5v8h7v-8H21z" /></svg>;
export const Medal = ({ rank }: { rank: number }) => { const [a, b, c] = [["#FFE58A", "#F5B800", "#B98300"], ["#F1F4F8", "#B8C2CF", "#7C8896"], ["#FFD2A8", "#E08A3C", "#A55A1C"]][rank - 1];
  return <svg width="30" height="36" viewBox="0 0 34 40" role="img" aria-label={`Rank ${rank}`}><path d="M8 0h8l3 14h-8zM26 0h-8l-3 14h8z" fill={c} opacity=".55" /><circle cx="17" cy="25" r="13" fill={c} /><circle cx="17" cy="24" r="12" fill={b} /><circle cx="17" cy="24" r="9" fill={a} /><text x="17" y="29" textAnchor="middle" fontSize="14" fontWeight="900" fill={c}>{rank}</text></svg>; };

/** Your weekly league: the ten league badges, time left, and everyone in your league with the promotion and demotion zones. */
export function LeagueBoard() {
  const [me, setMe] = useState<Me | null>(null);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [pick, setPick] = useState(false);
  const [cap, setCap] = useState(15);
  const [race, setRace] = useState<Racer[]>([]);
  const [view, setView] = useState<"all" | "league">("all");
  const [speeds, setSpeeds] = useState<Record<string, number>>({});
  const router = useRouter();
  useEffect(() => { let on = true; const sb = supabaseBrowser();
    sb.rpc("league_me").then((r) => { if (on && r.data) setMe(r.data as Me); });
    sb.rpc("league_board").then((r) => { if (on) setRows((r.data ?? []) as Row[]); });
    sb.rpc("month_board").then((r) => { if (on) setRace((r.data ?? []) as Racer[]); });
    sb.rpc("week_speeds").then((r) => { if (on && r.data) setSpeeds(r.data as Record<string, number>); });
    return () => { on = false; }; }, []);
  if (!me || !rows) return <div className="space-y-3" aria-busy="true"><div className="skel h-24" /><div className="skel h-64" /></div>;
  const L = LEAGUES[me.tier], n = rows.length;
  const top = me.tier >= LEAGUES.length - 1;
  const zoneAt = top ? -1 : (() => { const k = rows.findIndex((r) => r.xp < me.target); return k; })(); // first row under the target
  const dem = n >= 5 ? Math.ceil(n / 5) : 0;             // bottom fifth drops
  const dline = me.tier > 0 ? me.demote_line ?? 0 : 0;   // under this many XP at the week's end you drop a league
  const demAt = me.tier > 0 ? (() => { const k = dline > 0 ? rows.findIndex((r) => r.xp < dline) : -1; const b = dem > 0 ? n - dem : -1; return k >= 0 && b >= 0 ? Math.min(k, b) : Math.max(k, b); })() : -1;
  const mine = rows.find((r) => r.is_me);
  const games = (<div className="flex gap-3">
    <Link href="/lobby" aria-label="Lobby games" className="grid size-12 place-items-center overflow-hidden rounded-2xl active:translate-y-[3px] transition-transform" style={{ background: "linear-gradient(135deg,#FF86B8,#FF4B91)", boxShadow: "0 4px 0 #c92e6d" }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/quiz/friends.png" alt="" className="size-10 object-contain" /></Link>
    <Link href="/match" aria-label="Match Madness" className="grid size-12 place-items-center rounded-2xl text-white active:translate-y-[3px] transition-transform" style={{ background: "linear-gradient(#ff6a5c,#e8392b)", boxShadow: "0 4px 0 #a8241a" }}><Icon name="cards" size={24} /></Link>
  </div>);
  const strip = (<div className="space-y-2">
    <Link href="/prizes" className="flex items-center gap-2 rounded-2xl border-2 border-b-4 border-line px-3 py-2 active:translate-y-px">
      <Medal rank={1} /><span className="min-w-0 flex-1"><span className="block text-sm font-black">Top 3 this month win prizes</span><MonthLeft /><span className="block text-xs font-bold text-muted">See prizes and how ranking works</span></span><span className="set-chev" aria-hidden /></Link>
    <div className="grid grid-cols-2 gap-1 rounded-2xl border-2 border-line p-1" role="tablist" aria-label="Board">{([["all", "Everyone"], ["league", "My league"]] as const).map(([k, t]) => (
      <button key={k} type="button" role="tab" aria-selected={view === k} onClick={() => setView(k)} className={`min-h-10 rounded-xl text-sm font-black ${view === k ? "bg-gold-soft text-gold-deep" : "text-muted"}`}>{t}</button>))}</div>
  </div>);
  const month = new Date().toLocaleDateString("en-GB", { month: "long", timeZone: "Africa/Lagos" });
  if (view === "all") return (<section aria-label="Everyone" className="space-y-3"><div className="flex items-center justify-between gap-3 pt-1"><h1 className="text-3xl">Leaderboard</h1>{games}</div>{strip}
    <p className="text-xs font-bold text-muted text-center">Only XP earned in {month} counts.</p>
    <ol className="-mx-1">{race.map((x) => (<li key={x.rank}>
      <Link href={x.is_me || !x.username ? "/profile" : `/u/${x.username}`} className="flex items-center gap-2.5 rounded-2xl px-3 py-2" style={x.is_me ? { background: "color-mix(in srgb, var(--color-info) 16%, transparent)", boxShadow: "inset 0 0 0 2px color-mix(in srgb, var(--color-info) 45%, transparent)" } : undefined}>
        <span className="grid w-9 shrink-0 place-items-center">{x.rank <= 3 && x.xp > 0 ? <Medal rank={x.rank} /> : <span className="font-black text-muted">{x.rank}</span>}</span>
        <Avatar avatar={x.avatar} name={x.name} size={44} plain />
        <span className="min-w-0 flex-1"><span className="block truncate font-black">{x.name}{x.is_me ? " (you)" : ""}</span>{x.school && <span className="block truncate text-[11px] font-bold text-muted">{x.school}</span>}</span>
        <LeagueShield league={LEAGUES[x.tier] ?? LEAGUES[0]} size={28} label={`${(LEAGUES[x.tier] ?? LEAGUES[0]).name} league`} />
        <span className="w-20 shrink-0 text-right"><span className="block font-black tabular-nums">{x.xp} XP</span>{x.secs != null && <span className="block text-[11px] font-bold text-muted tabular-nums">{x.secs}s · {x.accuracy}%</span>}</span>
      </Link></li>))}</ol>
    {race.length === 0 && <p className="text-center font-bold text-muted py-6">No learners to show yet.</p>}
  </section>);
  return (<section aria-label="Your league">
    <div className="space-y-3 pt-1 pb-2">
    {strip}
    <div className="relative pr-28"><div className="absolute right-0 top-0">{games}</div><h1 className="text-3xl">{L.name} League</h1>
      <div className="mt-1 text-sm font-black text-bad inline-flex items-center gap-1.5"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>{left(me.ends_at)}</div></div>
    <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1" role="list" aria-label="Leagues">
      {LEAGUES.map((l, i) => <div key={l.key} role="listitem" className="shrink-0 grid justify-items-center gap-0.5"><span className="relative"><LeagueShield league={l} size={i === me.tier ? 70 : 54} locked={i > me.tier} />{i > me.tier && <span className="absolute inset-0 grid place-items-center text-[#6b7280]" aria-label="Locked"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M7 10V8a5 5 0 0 1 10 0v2h1a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zm2 0h6V8a3 3 0 0 0-6 0z" /></svg></span>}</span>{i <= me.tier && <span className={`text-[11px] font-black ${i === me.tier ? "text-ink" : "text-muted"}`}>{l.name}</span>}</div>)}
    </div>
    </div>
    {me.tier > 0 && dline > 0 && <p className="text-center text-xs font-bold text-muted">Earn at least {dline} XP this week to stay in {L.name}. Under that at the end of the week you drop down a league.</p>}
    <ol className="-mx-1 pt-2" aria-label="League standings">
      {rows.slice(0, cap).map((r) => (<li key={r.rank}>
        {!top && zoneAt >= 0 && r.rank === rows[zoneAt].rank && <div className="my-3 flex items-center justify-center gap-2 font-black uppercase tracking-wide text-ok"><Arrow up />Promotion zone · {me.target} XP needed<Arrow up /></div>}
        {demAt >= 0 && r.rank === rows[demAt].rank && <div className="my-3 flex items-center justify-center gap-2 font-black uppercase tracking-wide text-bad"><Arrow up={false} />Demotion zone{dline > 0 ? ` · under ${dline} XP` : ""}<Arrow up={false} /></div>}
        <div id={r.is_me ? "lb-me" : undefined} className="flex items-center gap-3 px-3 py-2.5 rounded-2xl cursor-pointer active:scale-[.99] transition-transform" onClick={() => router.push(r.is_me ? "/profile" : `/u/${r.username}`)} role="link" tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter") router.push(r.is_me ? "/profile" : `/u/${r.username}`); }} aria-label={`Open ${r.is_me ? "your" : r.name + "'s"} profile`} style={r.is_me ? { background: "color-mix(in srgb, var(--color-info) 16%, transparent)", boxShadow: "inset 0 0 0 2px color-mix(in srgb, var(--color-info) 45%, transparent)" } : undefined}>
          <span className="w-9 grid place-items-center shrink-0">{r.rank <= 3 ? <Medal rank={r.rank} /> : <span className={`font-black ${!top && r.xp >= me.target ? "text-ok" : "text-muted"}`}>{r.rank}</span>}</span>
          {r.is_me ? <button type="button" onClick={(e) => { e.stopPropagation(); setPick(true); }} aria-label="Set your status" className="rounded-full active:scale-95 transition-transform"><StatusAvatar avatar={r.avatar} name={r.name} status={r.status} size={48} mine /></button> : <StatusAvatar avatar={r.avatar} name={r.name} status={r.status} size={48} />}
          <span className="flex-1 min-w-0"><span className="block truncate font-black">{r.name}{r.is_me ? " (you)" : ""}</span>{r.school && <span className="block truncate text-[11px] font-bold leading-tight text-muted">{r.school}</span>}</span>
          <span className="shrink-0 text-right"><span className="block font-black tabular-nums text-muted">{r.xp} XP</span>{r.username && speeds[r.username] != null && <span className="block text-[11px] font-bold text-muted tabular-nums">{speeds[r.username]}s avg</span>}</span>
        </div></li>))}
    </ol>
    {n > cap && <button type="button" className="btn w-full" onClick={() => setCap((c) => c + 15)}>Show 15 more ({n - cap} left)</button>}
    {n === 0 && <p className="text-center font-bold text-muted py-6">No one in your league has earned XP yet this week.</p>}
    {pick && mine && <StatusSheet avatar={mine.avatar} name={mine.name} current={mine.status ?? null} onClose={() => setPick(false)} onSaved={(s) => setRows((o) => (o ?? []).map((x) => x.is_me ? { ...x, status: s } : x))} />}
  </section>);
}
