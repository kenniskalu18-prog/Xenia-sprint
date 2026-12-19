"use client";
import { Bee } from "@/components/Bee";
import { pickChar, Mascot } from "@/components/Mascot";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { FollowButton } from "@/components/FollowButton";
import { QrCard } from "@/components/QrCard";
import { Icon } from "@/components/Icons";
import { supabaseBrowser } from "@/lib/supabase/client";

type P = { id: string; name: string; avatar: string | null; username: string; i_follow?: boolean; why?: string };
type F = { name: string; avatar: string | null; username: string; text: string; at: string; kind?: string; key?: string; likes?: number; liked?: boolean; liked_by?: string[] };

const Row = ({ p, sub }: { p: P; sub?: string }) => (
  <li className="flex items-center gap-3 py-2.5">
    <Link href={`/u/${p.username}`} className="flex items-center gap-3 min-w-0 flex-1"><Avatar avatar={p.avatar} name={p.name} size={46} />
      <span className="min-w-0"><span className="block font-black truncate">{p.name}</span><span className="block text-xs font-bold text-muted truncate">{sub ?? `@${p.username}`}</span></span></Link>
    <FollowButton id={p.id} initial={!!p.i_follow} small />
  </li>);

function FeedList({ items, ago }: { items: F[]; ago: (s: string) => string }) {
  const [st, setSt] = useState<Record<string, { liked: boolean; n: number }>>({});
  const like = async (f: F) => {
    if (!f.key) return;
    const cur = st[f.key] ?? { liked: !!f.liked, n: f.likes ?? 0 };
    setSt((o) => ({ ...o, [f.key!]: { liked: !cur.liked, n: Math.max(0, cur.n + (cur.liked ? -1 : 1)) } }));
    const { data } = await supabaseBrowser().rpc("toggle_like", { p_key: f.key });
    const d = data as { liked: boolean; count: number } | null;
    if (d) setSt((o) => ({ ...o, [f.key!]: { liked: d.liked, n: d.count } }));
  };
  const seen = new Set<string>(); const people = items.filter((f) => !seen.has(f.username) && !!seen.add(f.username)).slice(0, 12);
  return (<div>
    {people.length > 0 && <ul className="flex gap-4 overflow-x-auto pb-3 -mx-1 px-1" aria-label="Friends with news">{people.map((p) => <li key={p.username} className="shrink-0 w-16 text-center">
      <Link href={`/u/${p.username}`} className="grid justify-items-center gap-1"><span className="rounded-full p-[3px]" style={{ background: "var(--color-info)" }}><span className="block rounded-full p-[2px] bg-paper"><Avatar avatar={p.avatar} name={p.name} size={52} /></span></span><span className="text-[11px] font-black truncate w-full">{p.name.split(" ")[0]}</span></Link></li>)}</ul>}
    <ul className="divide-y divide-line">{items.map((f, i) => {
      const cur = f.key ? st[f.key] ?? { liked: !!f.liked, n: f.likes ?? 0 } : { liked: false, n: 0 };
      const by = f.liked_by ?? [];
      return (<li key={f.key ?? i} className="py-4 flex gap-3">
        <Link href={`/u/${f.username}`} className="shrink-0"><Avatar avatar={f.avatar} name={f.name} size={44} /></Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2"><Link href={`/u/${f.username}`} className="font-black truncate">{f.name}</Link><span className="text-xs font-bold text-muted shrink-0">{ago(f.at)}</span></div>
          <p className="text-[15px] font-semibold mt-0.5">{f.kind === "achievement" ? <>Earned the <b>{f.text}</b> achievement</> : <>Finished <b>{f.text}</b></>}</p>
          {f.key && <div className="mt-2 flex items-center gap-2">
            <button type="button" onClick={() => like(f)} aria-pressed={cur.liked} aria-label={cur.liked ? "Unlike" : "Like"} className="flex items-center gap-1.5 font-black text-sm" style={{ color: cur.liked ? "var(--color-bad)" : "var(--color-muted)" }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill={cur.liked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round"><path d="M12 21s-8.5-5.2-8.5-11A4.7 4.7 0 0 1 12 7.4 4.7 4.7 0 0 1 20.5 10c0 5.8-8.5 11-8.5 11z" /></svg>{cur.n > 0 ? cur.n : ""}</button>
            {by.length > 0 && <span className="text-xs font-bold text-muted truncate">Liked by {by.join(" and ")}{cur.n > by.length ? ` and ${cur.n - by.length} more` : ""}</span>}
          </div>}
        </div>
        <div className="shrink-0 self-center"><Mascot name={pickChar(f.key ?? f.username + i)} size={64} /></div>
      </li>); })}</ul></div>);
}

export function FriendsClient({ me, suggestions, feed, following, followers }: { me: { username: string; name: string; avatar?: string | null }; suggestions: P[]; feed: F[]; following: P[]; followers: P[] }) {
  const [q, setQ] = useState(""); const [res, setRes] = useState<P[] | null>(null);
  const [tab, setTab] = useState<"feed" | "following" | "followers">("feed");
  const t = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (t.current) clearTimeout(t.current);
    if (q.trim().length < 2) { setRes(null); return; }
    t.current = setTimeout(async () => { const { data } = await supabaseBrowser().rpc("search_people", { p_q: q }); setRes((data as P[]) ?? []); }, 250);
    return () => { if (t.current) clearTimeout(t.current); };
  }, [q]);
  const ago = (s: string) => { const m = Math.max(1, Math.round((Date.now() - new Date(s).getTime()) / 60000)); return m < 60 ? `${m} min` : m < 1440 ? `${Math.round(m / 60)} h` : `${Math.round(m / 1440)} d`; };
  return (<div className="max-w-xl mx-auto space-y-5">
    <h1 className="text-2xl">Find your friends</h1>
    <div className="space-y-3">
      <label className="flex items-center gap-3 rounded-2xl border-2 border-b-4 border-line px-4 h-16 focus-within:border-info">
        <span className="text-info"><Icon name="atlas" size={26} /></span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name" aria-label="Search by name or username" className="flex-1 bg-transparent font-black text-base outline-none" /></label>
      <QrCard username={me.username} name={me.name} avatar={me.avatar} trigger="row" />
    </div>
    {res && <section aria-label="Search results"><ul className="divide-y divide-line">{res.map((p) => <Row key={p.id} p={p} />)}</ul>{!res.length && <p className="text-sm font-bold text-muted">No one found.</p>}</section>}
    {!res && <>
      {suggestions.length > 0 && <section className="space-y-2" aria-label="Friend suggestions"><h2 className="text-lg">Friend suggestions</h2>
        <ul className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1 snap-x">{suggestions.map((p) => <li key={p.id} className="snap-start shrink-0 w-[150px] rounded-2xl border-2 border-line p-3 text-center space-y-2">
          <Link href={`/u/${p.username}`} className="grid justify-items-center gap-1"><Avatar avatar={p.avatar} name={p.name} size={64} /><span className="font-black truncate w-full">{p.name}</span><span className="text-xs font-bold text-muted leading-tight min-h-[2.2em] line-clamp-2">{p.why ?? `@${p.username}`}</span></Link>
          <FollowButton id={p.id} initial={!!p.i_follow} small /></li>)}</ul></section>}
      <div className="flex gap-2" role="tablist">{(["feed", "following", "followers"] as const).map((k) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`px-4 py-2 rounded-full border-2 font-black text-sm capitalize ${tab === k ? "border-gold bg-gold-soft text-gold-deep" : "border-line text-muted"}`}>{k}{k === "following" ? ` ${following.length}` : k === "followers" ? ` ${followers.length}` : ""}</button>)}</div>
      {tab === "feed" && <FeedList items={feed} ago={ago} />}
      {tab === "feed" && !feed.length && <div className="text-center space-y-3 py-6"><Bee pose="welcome" size={150} />
        <h3 className="text-xl">Your feed is quiet</h3>
        <p className="text-sm font-semibold text-muted max-w-xs mx-auto">When people you follow finish lessons, keep streaks or win badges, it shows up here. Follow a few classmates to get it going.</p>
        <div className="flex justify-center gap-2"><button type="button" className="btn btn-gold" onClick={() => setTab("following")}>See who you follow</button></div></div>}
      {tab === "following" && <ul className="divide-y divide-line">{following.map((p) => <Row key={p.id} p={p} />)}{!following.length && <p className="text-sm font-bold text-muted py-2">You are not following anyone yet.</p>}</ul>}
      {tab === "followers" && <ul className="divide-y divide-line">{followers.map((p) => <Row key={p.id} p={p} />)}{!followers.length && <p className="text-sm font-bold text-muted py-2">No followers yet. Share your link.</p>}</ul>}
    </>}
  </div>);
}
