"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Icon } from "@/components/Icons";
import { LEAGUES, leagueTarget } from "@/lib/league";
import { LeagueShield } from "@/components/LeagueShield";
import { StatusAvatar, StatusSheet } from "@/components/StatusBadge";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Gold } from "@/components/Currency";

type Me = { tier: number; week_xp: number; target: number; rank: number; size: number; ends_at: string };
type Row = { rank: number; name: string; username?: string | null; avatar: string | null; xp: number; is_me: boolean; status?: string | null };
const left = (iso: string) => { const ms = Math.max(0, new Date(iso).getTime() - Date.now()); const d = Math.floor(ms / 86400000), h = Math.floor((ms % 86400000) / 3600000); return d > 0 ? `${d} ${d === 1 ? "DAY" : "DAYS"}` : `${h} ${h === 1 ? "HOUR" : "HOURS"}`; };
const Arrow = ({ up }: { up: boolean }) => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden style={{ transform: up ? "none" : "rotate(180deg)" }}><path d="M12 3 3 13h5.5v8h7v-8H21z" /></svg>;
export const Medal = ({ rank }: { rank: number }) => { const [a, b, c] = [["#FFE58A", "#F5B800", "#B98300"], ["#F1F4F8", "#B8C2CF", "#7C8896"], ["#FFD2A8", "#E08A3C", "#A55A1C"]][rank - 1];
  return <svg width="30" height="36" viewBox="0 0 34 40" role="img" aria-label={`Rank ${rank}`}><path d="M8 0h8l3 14h-8zM26 0h-8l-3 14h8z" fill={c} opacity=".55" /><circle cx="17" cy="25" r="13" fill={c} /><circle cx="17" cy="24" r="12" fill={b} /><circle cx="17" cy="24" r="9" fill={a} /><text x="17" y="29" textAnchor="middle" fontSize="14" fontWeight="900" fill={c}>{rank}</text></svg>; };

/** Your weekly league: the ten league badges, time left, and everyone in your league with the promotion and demotion zones. */
export function LeagueBoard() {
  const [me, setMe] = useState<Me | null>(null);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [pick, setPick] = useState(false);
  const [cap, setCap] = useState(15);
  const [ms, setMs] = useState<{ cost: number; levels: number; xp_per: number } | null>(null);
  const router = useRouter();
  useEffect(() => { const f = () => setScrolled(window.scrollY > 4); f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, []);
  useEffect(() => { let on = true; const sb = supabaseBrowser();
    sb.rpc("match_status").then((r) => { if (on && r.data) setMs(r.data as never); });
    sb.rpc("league_me").then((r) => { if (on && r.data) setMe(r.data as Me); });
    sb.rpc("league_board").then((r) => { if (on) setRows((r.data ?? []) as Row[]); });
    return () => { on = false; }; }, []);
  useEffect(() => { document.getElementById("lb-me")?.scrollIntoView({ block: "center", behavior: "smooth" }); }, [rows]);
  if (!me || !rows) return <div className="space-y-3" aria-busy="true"><div className="skel h-24" /><div className="skel h-64" /></div>;
  const L = LEAGUES[me.tier], n = rows.length;
  const promo = Math.max(1, Math.ceil(n / 3));          // top third can move up, once they pass the weekly target
  const dem = n >= 5 ? Math.ceil(n / 5) : 0;             // bottom fifth drops
  const mine = rows.find((r) => r.is_me);
  return (<section aria-label="Your league">
    <div className="sticky top-0 z-20 -mx-4 px-4 pt-3 pb-2 space-y-3" style={{ background: "var(--page-bg)", borderBottom: `2px solid ${scrolled ? "var(--color-line)" : "transparent"}` }}>
    <div className="relative"><h1 className="text-3xl">{L.name} League</h1>
      <div className="mt-1 text-sm font-black text-bad inline-flex items-center gap-1.5"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>{left(me.ends_at)}</div></div>
    <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1" role="list" aria-label="Leagues">
      {LEAGUES.map((l, i) => <div key={l.key} role="listitem" className="shrink-0 grid justify-items-center gap-0.5"><span className="relative"><LeagueShield league={l} size={i === me.tier ? 70 : 54} locked={i > me.tier} />{i > me.tier && <span className="absolute inset-0 grid place-items-center text-[#6b7280]" aria-label="Locked"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M7 10V8a5 5 0 0 1 10 0v2h1a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zm2 0h6V8a3 3 0 0 0-6 0z" /></svg></span>}</span>{i <= me.tier && <span className={`text-[11px] font-black ${i === me.tier ? "text-ink" : "text-muted"}`}>{l.name}</span>}</div>)}
    </div>
    </div>
    <Link href="/match" aria-label="Match Madness" className="mt-3 mb-1 block rounded-3xl px-4 pt-3 pb-3.5 text-center text-white active:translate-y-[3px] transition-transform" style={{ background: "linear-gradient(#ff6a5c,#e8392b)", boxShadow: "0 6px 0 #a8241a, 0 10px 18px rgba(168,36,26,.25)" }}>
      <span className="flex items-center justify-center gap-2 text-lg font-black uppercase tracking-wide"><Icon name="bolt" size={22} />Match Madness</span>
      <span className="mt-1 flex items-center justify-center gap-3 text-sm font-black" style={{ color: "rgba(255,255,255,.95)" }}>
        <span className="inline-flex items-center gap-1.5"><Gold size={18} />{ms?.cost ?? 15} to play</span><span aria-hidden>·</span><span>Win up to +{(ms?.levels ?? 9) * (ms?.xp_per ?? 20)} XP</span></span></Link>
    <ol className="-mx-1 pt-2" aria-label="League standings">
      {rows.slice(0, cap).map((r) => (<li key={r.rank}>
        {n >= 3 && r.rank === promo + 1 && <div className="my-3 flex items-center justify-center gap-2 font-black uppercase tracking-wide text-ok"><Arrow up />Promotion zone<Arrow up /></div>}
        {dem > 0 && r.rank === n - dem + 1 && r.rank > promo + 1 && <div className="my-3 flex items-center justify-center gap-2 font-black uppercase tracking-wide text-bad"><Arrow up={false} />Demotion zone<Arrow up={false} /></div>}
        <div id={r.is_me ? "lb-me" : undefined} className="flex items-center gap-3 px-3 py-2.5 rounded-2xl cursor-pointer active:scale-[.99] transition-transform" onClick={() => router.push(r.is_me ? "/profile" : `/u/${r.username}`)} role="link" tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter") router.push(r.is_me ? "/profile" : `/u/${r.username}`); }} aria-label={`Open ${r.is_me ? "your" : r.name + "'s"} profile`} style={r.is_me ? { background: "color-mix(in srgb, var(--color-info) 16%, transparent)", boxShadow: "inset 0 0 0 2px color-mix(in srgb, var(--color-info) 45%, transparent)" } : undefined}>
          <span className="w-9 grid place-items-center shrink-0">{r.rank <= 3 ? <Medal rank={r.rank} /> : <span className={`font-black ${r.rank <= promo ? "text-ok" : "text-muted"}`}>{r.rank}</span>}</span>
          {r.is_me ? <button type="button" onClick={(e) => { e.stopPropagation(); setPick(true); }} aria-label="Set your status" className="rounded-full active:scale-95 transition-transform"><StatusAvatar avatar={r.avatar} name={r.name} status={r.status} size={48} mine /></button> : <StatusAvatar avatar={r.avatar} name={r.name} status={r.status} size={48} />}
          <span className="flex-1 min-w-0 truncate font-black">{r.name}{r.is_me ? " (you)" : ""}</span>
          <span className="font-black tabular-nums text-muted">{r.xp} XP</span>
        </div></li>))}
    </ol>
    {n > cap && <button type="button" className="btn w-full" onClick={() => setCap((c) => c + 15)}>Show 15 more ({n - cap} left)</button>}
    {n === 0 && <p className="text-center font-bold text-muted py-6">No one in your league has earned XP yet this week.</p>}
    {pick && mine && <StatusSheet avatar={mine.avatar} name={mine.name} current={mine.status ?? null} onClose={() => setPick(false)} onSaved={(s) => setRows((o) => (o ?? []).map((x) => x.is_me ? { ...x, status: s } : x))} />}
  </section>);
}
