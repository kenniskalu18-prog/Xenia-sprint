"use client";
import { Bee } from "@/components/Bee";
import { pickChar, Mascot, type CharName } from "@/components/Mascot";
import { BadgeArt } from "@/components/BadgeArt";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Avatar } from "@/components/Avatar";
import { StatusAvatar } from "@/components/StatusBadge";
import { FollowButton } from "@/components/FollowButton";
import { QrCard } from "@/components/QrCard";
import { Icon } from "@/components/Icons";
import { supabaseBrowser } from "@/lib/supabase/client";

type P = { id: string; name: string; avatar: string | null; username: string; i_follow?: boolean; why?: string };
type F = { name: string; avatar: string | null; username: string; text: string; at: string; kind?: string; code?: string; key?: string; likes?: number; liked?: boolean; comments?: number; liked_by?: string[]; likers?: { name: string; avatar: string | null; username: string }[] };

const Row = ({ p, sub }: { p: P; sub?: string }) => (
  <li className="flex items-center gap-3 py-2.5">
    <Link href={`/u/${p.username}`} className="flex items-center gap-3 min-w-0 flex-1"><Avatar avatar={p.avatar} name={p.name} size={46} />
      <span className="min-w-0"><span className="block font-black truncate">{p.name}</span><span className="block text-xs font-bold text-muted truncate">{sub ?? `@${p.username}`}</span></span></Link>
    <FollowButton id={p.id} initial={!!p.i_follow} small />
  </li>);

type Cm = { id: string; parent: string | null; name: string; username: string; avatar: string | null; body: string; at: string; mine: boolean; likes: number; liked: boolean };
const TIPS: { c: CharName; who: string; say: string }[] = [
  { c: "blitz", who: "Blitz", say: "Ten calm minutes today beats a long cram on Sunday. Pick one lesson and finish it." },
  { c: "neura", who: "Neura", say: "Say the answer out loud before you tap it. If you can explain it, you know it." },
  { c: "mito", who: "Mito", say: "Streaks run on small wins. One lesson keeps yours alive." },
  { c: "femo", who: "Femo", say: "Stuck on a bone? Open its diagram cards, then try the questions again." },
  { c: "heartley", who: "Heartley", say: "Cheer on a classmate. A like takes one tap and means more than you think." },
  { c: "cranio", who: "Cranio", say: "Sleep is revision too. Review once more tomorrow and it will stay." },
  { c: "optic", who: "Optic", say: "Look at the picture first, then read the label. Your eyes remember shapes before words." },
  { c: "lungo", who: "Lungo", say: "Breathe slowly before a quiz. A calm mind recalls faster than a rushed one." },
  { c: "nephra", who: "Nephra", say: "Drink some water and take a short walk. Your memory works better when you do." },
  { c: "stetho", who: "Stetho", say: "Wrong answers are useful. Read the explanation and you will not miss it again." },
  { c: "blitz", who: "Blitz", say: "Beat your own record, not someone else's. Try for one more lesson than yesterday." },
  { c: "scopey", who: "Scopey", say: "Teach a friend one fact today. Explaining it is the fastest way to learn it." },
  { c: "flexo", who: "Flexo", say: "Plan tomorrow's lesson tonight. Starting is the hardest part, so make it easy." },
  { c: "germina", who: "Germina", say: "Mix old topics with new ones. Reviewing what you learned last week locks it in." },
];
const PROMOS: { tag: string; text: string; cta: string; href: string; c: CharName; tone: string }[] = [
  { tag: "STATUS", text: "Show your mood next to your name on the league board. Pick a character or an icon.", cta: "SET YOUR STATUS", href: "/compete", c: "blitz", tone: "--color-info" },
  { tag: "LEAGUE", text: "See where you stand this week. A few lessons could move you into the promotion zone.", cta: "OPEN THE LEAGUE", href: "/compete", c: "heartley", tone: "--color-ok" },
  { tag: "STUDY", text: "Not sure what to do next? Your next lesson is waiting on the map.", cta: "JUMP BACK IN", href: "/learn", c: "neura", tone: "--color-gold" },
  { tag: "FRIENDS", text: "Studying is easier with company. Find classmates and follow them to fill this feed.", cta: "FIND CLASSMATES", href: "/friends", c: "femo", tone: "--color-ok" },
  { tag: "QUIZ", text: "Quizzes get harder as you answer well. Leave one halfway and you lose ground, so finish what you start.", cta: "START A QUIZ", href: "/blitz", c: "stetho", tone: "--color-bad" },
  { tag: "LIBRARY", text: "Slides, textbooks and videos for every module live in the library. Open one and read a page today.", cta: "OPEN THE LIBRARY", href: "/library", c: "cranio", tone: "--color-gold" },
  { tag: "STREAK", text: "One lesson a day keeps your streak alive. Do yours before the day ends.", cta: "KEEP MY STREAK", href: "/learn", c: "mito", tone: "--color-bad" },
  { tag: "CLASS", text: "Join your class or switch between classes from your profile to see classmates and the class board.", cta: "MY CLASSES", href: "/class", c: "helix", tone: "--color-info" },
  { tag: "FLASHCARDS", text: "Diagram cards make labels stick. Five minutes of cards before bed beats an hour of rereading.", cta: "PRACTISE CARDS", href: "/flashcards", c: "lungo", tone: "--color-ok" },
  { tag: "PROFILE", text: "Add a profile picture so your classmates can recognise you on the board.", cta: "EDIT PROFILE", href: "/profile", c: "mito", tone: "--color-info" },
  { tag: "OFFLINE", text: "Download a module and study with no data. Try offline mode before your next commute or power cut.", cta: "SET UP OFFLINE", href: "/offline", c: "capsule", tone: "--color-info" },
  { tag: "ATLAS", text: "Rotate the 3D skeleton, tap a bone or muscle and quiz yourself on it.", cta: "OPEN THE ATLAS", href: "/atlas", c: "scopey", tone: "--color-ok" },
  { tag: "VIDEOS", text: "Watch a short video for the module you are on. Seeing it moving makes it easier to remember.", cta: "WATCH A VIDEO", href: "/library", c: "optic", tone: "--color-bad" },
  { tag: "PRACTICE", text: "Read past questions or run a quick practice round to find the topics you keep missing.", cta: "PRACTISE", href: "/blitz", c: "beaker", tone: "--color-gold" },
  { tag: "MATCH MADNESS", text: "Spend coins on a matching round and win XP to climb the leaderboard.", cta: "PLAY MATCH MADNESS", href: "/match", c: "germina", tone: "--color-bad" },
  { tag: "SHOP", text: "Spend your diamonds on heart refills, double XP and extra Match Madness rounds.", cta: "OPEN THE SHOP", href: "/shop", c: "nephra", tone: "--color-info" },
  { tag: "PLANNER", text: "Plan your week so the hard topics get a slot before the exam, not after.", cta: "OPEN THE PLANNER", href: "/planner", c: "flexo", tone: "--color-ok" },
  { tag: "LEADERBOARD", text: "Check the General board and your class board. Everyone starts at the bottom of Bronze.", cta: "CHECK THE BOARD", href: "/compete", c: "lungo", tone: "--color-gold" },
];
/** Changes every 30 minutes, so the feed shows different cards through the day. */
const slotNow = () => Math.floor(Date.now() / 1800000);
export type Resume = { tag: string; text: string; cta: string; href: string; c: CharName; tone: string; img?: string; imgAlt?: string };
/** Orange is kept for the streak card; every other card takes the next colour in turn, so two neighbouring cards never match. */
const TONES = ["#1CB0F6", "#14B8A6", "#FFC800", "#58CC02", "#FF6FA8", "#9B7BFF"];
const STREAK_TONE = "#FF9600";
function PromoImg({ src, alt, tone }: { src: string; alt: string; tone: string }) {
  const [ok, setOk] = useState(false);
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} onLoad={() => setOk(true)} onError={() => setOk(false)} className={`w-full h-32 rounded-2xl object-cover border-2 ${ok ? "" : "hidden"}`} style={{ borderColor: `color-mix(in srgb, ${tone} 35%, transparent)` }} />;
}
function Promo({ card: p, tone }: { card: Resume; tone: string }) {
  return (<li className="py-4"><div className="rounded-3xl p-4 flex flex-col gap-3" style={{ background: `color-mix(in srgb, ${tone} 16%, var(--color-paper))`, border: `2px solid color-mix(in srgb, ${tone} 45%, transparent)` }}>
    <div className="flex items-center gap-4"><div className="shrink-0 w-24 grid place-items-center"><Mascot name={p.c} size={84} /></div>
      <div className="min-w-0"><span className="inline-block rounded-lg px-2 py-0.5 text-[11px] font-black tracking-wider" style={{ background: `color-mix(in srgb, ${tone} 28%, transparent)`, color: `color-mix(in srgb, ${tone} 55%, var(--color-ink))` }}>{p.tag}</span>
        <p className="mt-1.5 text-[15px] font-bold leading-snug">{p.text}</p></div></div>
    {p.img && <PromoImg src={p.img} alt={p.imgAlt ?? ""} tone={tone} />}
    <Link href={p.href} className="btn w-full !min-h-12 !text-sm !font-black tracking-wide text-center">{p.cta}</Link></div></li>);
}
const when = (s: string) => { const m = Math.max(1, Math.round((Date.now() - new Date(s).getTime()) / 60000)); return m < 60 ? `${m} min` : m < 1440 ? `${Math.round(m / 60)} h` : `${Math.round(m / 1440)} d`; };
const Heart = ({ on }: { on: boolean }) => <svg width="22" height="22" viewBox="0 0 24 24" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" aria-hidden><path d="M12 21s-8.5-5.2-8.5-11A4.7 4.7 0 0 1 12 7.4 4.7 4.7 0 0 1 20.5 10c0 5.8-8.5 11-8.5 11z" /></svg>;
const Bubble = () => <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" aria-hidden><path d="M4 5h16v11H9l-5 4z" /></svg>;

type Lk = { id: string; name: string; avatar: string | null; username: string; status?: string | null; is_me?: boolean; i_follow?: boolean };
function Likers({ k, n, onClose }: { k: string; n: number; onClose: () => void }) {
  const [list, setList] = useState<Lk[] | null>(null);
  useEffect(() => { supabaseBrowser().rpc("feed_likers", { p_key: k }).then((r) => setList((r.data as never) ?? [])); }, [k, n]);
  useEffect(() => { const f = (e: KeyboardEvent) => e.key === "Escape" && onClose(); window.addEventListener("keydown", f); const o = document.body.style.overflow; document.body.style.overflow = "hidden"; return () => { window.removeEventListener("keydown", f); document.body.style.overflow = o; }; }, [onClose]);
  return createPortal(<div className="fixed inset-0 z-[95] flex flex-col justify-end" role="dialog" aria-modal="true" aria-label="Reactions" style={{ background: "rgba(0,0,0,.55)" }} onClick={onClose}>
    <div onClick={(e) => e.stopPropagation()} className="mx-auto w-full max-w-2xl bg-paper rounded-t-3xl flex flex-col" style={{ maxHeight: "70dvh", paddingBottom: "max(.75rem, env(safe-area-inset-bottom))" }}>
      <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-line" />
      <div className="flex items-center justify-between px-4 pt-3 pb-2"><h2 className="text-base font-black">Reactions</h2><button type="button" aria-label="Close" onClick={onClose} className="text-muted"><Icon name="close" size={22} /></button></div>
      <ul className="overflow-y-auto px-4 pb-2 divide-y divide-line">
        {list === null && <li className="py-3"><div className="skel h-10" /></li>}
        {list?.map((p) => <li key={p.id} className="flex items-center gap-3 py-2.5">
          <Link href={`/u/${p.username}`} className="flex items-center gap-3 min-w-0 flex-1"><StatusAvatar avatar={p.avatar} name={p.name} status={p.status} size={44} /><span className="min-w-0"><span className="block font-black truncate">{p.name}{p.is_me ? " (you)" : ""}</span><span className="block text-xs font-bold text-muted truncate">@{p.username}</span></span></Link>
          {!p.is_me && <FollowButton id={p.id} initial={!!p.i_follow} small />}</li>)}
        {list?.length === 0 && <li className="py-6 text-center text-sm font-bold text-muted">No reactions yet.</li>}
      </ul></div></div>, document.body);
}

function Actions({ k, f, onComments, tip }: { k: string; f: Partial<F>; onComments?: () => void; tip?: boolean }) {
  const lsKey = "xs-like:" + k;
  const [st, setSt] = useState({ liked: !!f.liked, n: f.likes ?? 0 });
  useEffect(() => { try { const r = JSON.parse(localStorage.getItem(lsKey) || "null"); if (r && Date.now() - r.t < 7 * 864e5) setSt({ liked: !!r.liked, n: r.n as number }); } catch {} }, [lsKey]);
  const keep = (v: { liked: boolean; n: number }) => { try { localStorage.setItem(lsKey, JSON.stringify({ ...v, t: Date.now() })); } catch {} };
  const [showL, setShowL] = useState(false);
  const like = async () => {
    const nx = { liked: !st.liked, n: Math.max(0, st.n + (st.liked ? -1 : 1)) };
    setSt(nx); keep(nx);
    const { data } = await supabaseBrowser().rpc("toggle_like", { p_key: k });
    const d = data as { liked: boolean; count: number } | null; if (d) { const v = { liked: d.liked, n: d.count }; setSt(v); keep(v); }
  };
  const lk = f.likers ?? [];
  return (<div className="mt-2.5">
    <div className="flex items-center gap-4">
      <button type="button" onClick={like} aria-pressed={st.liked} aria-label={st.liked ? "Unlike" : "Like"} className="flex items-center gap-1.5 text-sm font-black active:scale-95 transition-transform" style={{ color: st.liked ? "var(--color-bad)" : "var(--color-muted)" }}><Heart on={st.liked} /></button>
      {!tip && <button type="button" onClick={onComments} aria-label="Comments" className="flex items-center gap-1.5 text-sm font-black text-muted active:scale-95 transition-transform"><Bubble />{(f.comments ?? 0) > 0 ? f.comments : ""}</button>}
      {st.n > 0 && !tip && <button type="button" onClick={() => setShowL((v) => !v)} aria-label="See who liked this" className="flex items-center gap-2 ml-auto">
        <span className="flex">{lk.slice(0, 3).map((p, i) => <span key={p.username} style={{ marginLeft: i ? -10 : 0, zIndex: 5 - i }} className="rounded-full ring-2 ring-[var(--page-bg)]"><Avatar avatar={p.avatar} name={p.name} size={26} plain /></span>)}</span>
        <span className="text-xs font-black text-muted">{st.n}</span></button>}
      {st.n > 0 && tip && <span className="text-xs font-black text-muted">{st.n}</span>}
    </div>
    {showL && <Likers k={k} n={st.n} onClose={() => setShowL(false)} />}
  </div>);
}

function CommentSheet({ k, who, onClose, onCount }: { k: string; who: string; onClose: () => void; onCount: (n: number) => void }) {
  const [list, setList] = useState<Cm[] | null>(null); const [v, setV] = useState(""); const [busy, setBusy] = useState(false);
  const [reply, setReply] = useState<Cm | null>(null); const [open, setOpen] = useState<Record<string, boolean>>({});
  const inp = useRef<HTMLInputElement>(null);
  const like = async (c: Cm) => { setList((o) => (o ?? []).map((x) => x.id === c.id ? { ...x, liked: !x.liked, likes: Math.max(0, x.likes + (x.liked ? -1 : 1)) } : x)); const { data } = await supabaseBrowser().rpc("toggle_comment_like", { p_comment: c.id }); const d = data as { liked: boolean; count: number } | null; if (d) setList((o) => (o ?? []).map((x) => x.id === c.id ? { ...x, liked: d.liked, likes: d.count } : x)); };
  useEffect(() => { supabaseBrowser().rpc("feed_comments_for", { p_key: k }).then((r) => setList((r.data as Cm[]) ?? [])); }, [k]);
  useEffect(() => { const f = (e: KeyboardEvent) => e.key === "Escape" && onClose(); window.addEventListener("keydown", f); const o = document.body.style.overflow; document.body.style.overflow = "hidden"; return () => { window.removeEventListener("keydown", f); document.body.style.overflow = o; }; }, [onClose]);
  const send = async () => { const b = v.trim(); if (!b || busy) return; setBusy(true); const { data } = await supabaseBrowser().rpc("post_comment", { p_key: k, p_body: b, p_parent: reply?.id ?? null }); setBusy(false); if (data) { setList(data as Cm[]); onCount((data as Cm[]).length); setV(""); if (reply) { setOpen((o) => ({ ...o, [reply.parent ?? reply.id]: true })); setReply(null); } } };
  const Item = ({ c, small }: { c: Cm; small?: boolean }) => (<div className="flex gap-3"><Avatar avatar={c.avatar} name={c.name} size={small ? 28 : 36} plain /><div className="min-w-0 flex-1"><div className="text-sm font-black">{c.name} <span className="text-xs font-bold text-muted">{when(c.at)}</span></div><div className="text-[15px] font-semibold break-words">{c.body}</div>
    <button type="button" className="mt-0.5 text-xs font-black text-muted" onClick={() => { setReply(c); inp.current?.focus(); }}>Reply</button></div>
    <button type="button" onClick={() => like(c)} aria-pressed={c.liked} aria-label={c.liked ? "Unlike comment" : "Like comment"} className="shrink-0 grid justify-items-center gap-0.5 self-start pt-1 active:scale-90 transition-transform" style={{ color: c.liked ? "var(--color-bad)" : "var(--color-muted)" }}><Heart on={c.liked} /><span className="text-[11px] font-black leading-none">{c.likes > 0 ? c.likes : ""}</span></button></div>);
  const tops = (list ?? []).filter((c) => !c.parent); const kids = (id: string) => (list ?? []).filter((c) => c.parent === id);
  return createPortal(<div className="fixed inset-0 z-[95] flex flex-col justify-end" role="dialog" aria-modal="true" aria-label="Comments" style={{ background: "rgba(0,0,0,.55)" }} onClick={onClose}>
    <div onClick={(e) => e.stopPropagation()} className="bg-paper rounded-t-3xl flex flex-col" style={{ maxHeight: "78dvh", paddingBottom: "max(.75rem, env(safe-area-inset-bottom))" }}>
      <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-line" />
      <div className="flex items-center justify-between px-4 pt-3 pb-2"><h2 className="text-base font-black">Comments</h2><button type="button" aria-label="Close" onClick={onClose} className="text-muted"><Icon name="close" size={22} /></button></div>
      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-4 min-h-[8rem]">
        {list === null && <div className="skel h-12" />}
        {tops.map((c) => { const ks = kids(c.id); return (<div key={c.id} className="space-y-3"><Item c={c} />
          {ks.length > 0 && <div className="pl-12 space-y-3">{open[c.id] ? ks.map((r) => <Item key={r.id} c={r} small />) : <button type="button" className="text-xs font-black text-muted flex items-center gap-2" onClick={() => setOpen((o) => ({ ...o, [c.id]: true }))}><span className="inline-block h-px w-6 bg-line" />View {ks.length} {ks.length === 1 ? "reply" : "replies"}</button>}</div>}</div>); })}
        {list?.length === 0 && <p className="text-center text-sm font-bold text-muted py-6">No comments yet. Start the conversation.</p>}
      </div>
      <div className="px-4 pt-2 border-t border-line">{reply && <div className="flex items-center justify-between text-xs font-bold text-muted pb-1.5"><span>Replying to {reply.name}</span><button type="button" aria-label="Cancel reply" onClick={() => setReply(null)}><Icon name="close" size={16} /></button></div>}<div className="flex items-center gap-2"><input ref={inp} autoFocus value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} maxLength={300} placeholder={reply ? `Reply to ${reply.name}` : `Add a comment for ${who}`} aria-label="Add a comment" className="flex-1 min-w-0 h-11 rounded-full bg-snow px-4 text-[15px] font-semibold outline-none" />
        <button type="button" onClick={send} disabled={!v.trim() || busy} className="font-black text-info disabled:opacity-40 px-1">Post</button></div></div>
    </div></div>, document.body);
}

function FeedList({ items, sug = [], resume = [] }: { items: F[]; sug?: P[]; resume?: Resume[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const [cn, setCn] = useState<Record<string, number>>({});
  const [slot, setSlot] = useState(slotNow);
  useEffect(() => { const t = setInterval(() => setSlot(slotNow()), 60000); return () => clearInterval(t); }, []);
  // Personal cards first, led by a promo that changes through the day (not always the shop); the rest rotate, never repeating a topic.
  const cards = useMemo(() => {
    const lead = PROMOS.filter((x) => x.tag !== "STREAK")[(slot * 3) % (PROMOS.length - 1)];
    const base = [lead, ...resume.filter((x) => x.tag !== lead.tag)];
    const used = new Set(base.map((x) => x.tag)); const pool = PROMOS.filter((x) => !used.has(x.tag));
    const all = [...base]; for (let i = 0; i < 12; i++) all.push(pool[(i + slot * 2) % pool.length]);
    let t = 0, prev = "";
    return all.map((c) => { let tone = STREAK_TONE; if (c.tag !== "STREAK") { tone = TONES[t++ % TONES.length]; if (tone === prev) tone = TONES[t++ % TONES.length]; } prev = tone; return { c, tone }; });
  }, [resume, slot]);
  const seen = new Set<string>(); const people = items.filter((f) => !seen.has(f.username) && !!seen.add(f.username)).slice(0, 12);
  const rows: (F | { tip: number } | { sug: number } | { card: number })[] = []; let ci = 0;
  items.forEach((f, i) => { const n = i + 1; rows.push(f);
    if (n >= 2 && (n - 2) % 3 === 0) rows.push({ card: ci++ });
    else if (n >= 4 && n % 3 === 1) rows.push({ tip: Math.floor(n / 3) });
    else if (sug.length && n % 6 === 3) rows.push({ sug: Math.floor(n / 6) }); });
  if (items.length < 2) rows.push({ card: ci++ });
  if (items.length && items.length < 4) rows.push({ tip: 0 });
  return (<div>
    {people.length > 0 && <ul className="flex gap-4 overflow-x-auto pb-3 -mx-1 px-1" aria-label="Friends with news">{people.map((p) => <li key={p.username} className="shrink-0 w-16 text-center">
      <Link href={`/u/${p.username}`} className="grid justify-items-center gap-1"><Avatar avatar={p.avatar} name={p.name} size={56} plain /><span className="text-[11px] font-black truncate w-full">{p.name.split(" ")[0]}</span></Link></li>)}</ul>}
    <ul className="divide-y divide-line">{rows.map((r, i) => {
      if ("sug" in r) { const start = (r.sug * 3) % Math.max(1, sug.length); const pick = [0, 1, 2].map((k) => sug[(start + k) % sug.length]).filter((p, k, a) => p && a.indexOf(p) === k);
        return (<li key={`sg${i}`} className="py-4"><div className="rounded-3xl border-2 border-line p-3 space-y-2"><h3 className="font-black px-1">People you may know</h3>
          <ul className="flex gap-3 overflow-x-auto pb-1 snap-x">{pick.map((p) => <li key={p.id} className="snap-start shrink-0 w-[140px] rounded-2xl border-2 border-line p-3 text-center space-y-2">
            <Link href={`/u/${p.username}`} className="grid justify-items-center gap-1"><Avatar avatar={p.avatar} name={p.name} size={56} /><span className="font-black truncate w-full text-sm">{p.name}</span></Link>
            <FollowButton id={p.id} initial={!!p.i_follow} small /></li>)}</ul></div></li>); }
      if ("card" in r) { const k = cards[r.card % cards.length]; return <Promo key={`pm${i}`} card={k.c} tone={k.tone} />; }
      if ("tip" in r) { const ti = (r.tip + slot * 3 + Math.floor(Date.now() / 86400000)) % TIPS.length; const t = TIPS[ti]; const k = `t:${ti}`;
        return (<li key={`tip${i}`} className="py-4 flex gap-3"><div className="shrink-0 w-11 grid place-items-center"><Mascot name={t.c} size={48} /></div>
          <div className="min-w-0 flex-1"><div className="font-black">{t.who}</div><p className="mt-1 rounded-2xl rounded-tl-md bg-snow px-3.5 py-2.5 text-[15px] font-semibold">{t.say}</p><Actions k={k} f={{}} tip /></div></li>); }
      const f = r; const key = f.key ?? `${f.username}:${i}`; const count = cn[key] ?? f.comments ?? 0;
      return (<li key={key} className="py-4 flex gap-3">
        <Link href={`/u/${f.username}`} className="shrink-0"><Avatar avatar={f.avatar} name={f.name} size={44} plain /></Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2"><Link href={`/u/${f.username}`} className="font-black truncate">{f.name}</Link><span className="text-xs font-bold text-muted shrink-0">{when(f.at)}</span></div>
          <p className="text-[15px] font-semibold mt-0.5">{f.kind === "achievement" ? <>Earned the <b>{f.text}</b> achievement</> : <>Finished <b>{f.text}</b></>}</p>
          {f.key && <Actions k={f.key} f={{ ...f, comments: count }} onComments={() => setOpen(open === f.key ? null : f.key!)} />}
          {f.key && open === f.key && <CommentSheet k={f.key} who={f.name} onClose={() => setOpen(null)} onCount={(n) => setCn((o) => ({ ...o, [key]: n }))} />}
        </div>
        <div className="shrink-0 self-start pt-1">{f.kind === "achievement" && f.code ? <BadgeArt code={f.code} earned size={64} /> : <Mascot name={pickChar(key)} size={64} />}</div>
      </li>); })}</ul></div>);
}

export function FriendsClient({ me, suggestions, feed, following, followers, resume = [] }: { resume?: Resume[]; me: { username: string; name: string; avatar?: string | null }; suggestions: P[]; feed: F[]; following: P[]; followers: P[] }) {
  const [q, setQ] = useState(""); const [res, setRes] = useState<P[] | null>(null);
  const [tab, setTab] = useState<"feed" | "following" | "followers">("feed");
  const [gone, setGone] = useState<string[]>([]);   // people just followed: leave the suggestions at once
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
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name" aria-label="Search by name or username" className="flex-1 bg-transparent font-black text-base !outline-none focus:!outline-none focus-visible:!outline-none" style={{ outline: "none", boxShadow: "none" }} /></label>
      <QrCard username={me.username} name={me.name} avatar={me.avatar} trigger="row" />
    </div>
    <Link href="/friends/streaks" className="flex items-center gap-3 rounded-2xl border-2 border-line px-4 py-3 font-black"><svg width="30" height="30" viewBox="0 0 24 24" aria-hidden><path d="M12 2c1 3.500 5 5.500 5 10a5 5 0 0 1-10 0c0-2 1-3.200 2-4.200C9 10 10 11 11 11c0-3-.800-5.500 1-9z" fill="#FF9600" /><path d="M12 13c1.500 1.200 2.500 2 2.500 3.500a2.500 2.500 0 0 1-5 0C9.500 15 11 14.500 12 13z" fill="#FFC800" /></svg><span className="flex-1">Friend Streaks<span className="block text-xs font-bold text-muted">Invite friends and keep streaks together</span></span><span className="text-muted" aria-hidden>›</span></Link>
    {res && <section aria-label="Search results"><ul className="divide-y divide-line">{res.map((p) => <Row key={p.id} p={p} />)}</ul>{!res.length && <p className="text-sm font-bold text-muted">No one found.</p>}</section>}
    {!res && <>
      {suggestions.filter((p) => !gone.includes(p.id)).length > 0 && <section className="space-y-2" aria-label="Friend suggestions"><h2 className="text-lg">Friend suggestions</h2>
        <ul className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1 snap-x">{suggestions.filter((p) => !gone.includes(p.id)).map((p) => <li key={p.id} className="snap-start shrink-0 w-[150px] rounded-2xl border-2 border-line p-3 text-center space-y-2">
          <Link href={`/u/${p.username}`} className="grid justify-items-center gap-1"><Avatar avatar={p.avatar} name={p.name} size={64} /><span className="font-black truncate w-full">{p.name}</span><span className="text-xs font-bold text-muted leading-tight min-h-[2.2em] line-clamp-2">{p.why ?? `@${p.username}`}</span></Link>
          <FollowButton id={p.id} initial={!!p.i_follow} small onChange={(on) => { if (on) setTimeout(() => setGone((g) => [...g, p.id]), 700); }} /></li>)}</ul></section>}
      <div className="flex gap-2" role="tablist">{(["feed", "following", "followers"] as const).map((k) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`px-4 py-2 rounded-full border-2 font-black text-sm capitalize ${tab === k ? "border-gold bg-gold-soft text-gold-deep" : "border-line text-muted"}`}>{k}{k === "following" ? ` ${following.length}` : k === "followers" ? ` ${followers.length}` : ""}</button>)}</div>
      {tab === "feed" && <FeedList items={feed} resume={resume} sug={suggestions.filter((p) => !gone.includes(p.id))} />}
      {tab === "feed" && !feed.length && <div className="text-center space-y-3 py-6"><Bee pose="welcome" size={150} />
        <h3 className="text-xl">Your feed is quiet</h3>
        <p className="text-sm font-semibold text-muted max-w-xs mx-auto">When people you follow finish lessons, keep streaks or win badges, it shows up here. Follow a few classmates to get it going.</p>
        <div className="flex justify-center gap-2"><button type="button" className="btn btn-gold" onClick={() => setTab("following")}>See who you follow</button></div></div>}
      {tab === "following" && <ul className="divide-y divide-line">{following.map((p) => <Row key={p.id} p={p} />)}{!following.length && <p className="text-sm font-bold text-muted py-2">You are not following anyone yet.</p>}</ul>}
      {tab === "followers" && <ul className="divide-y divide-line">{followers.map((p) => <Row key={p.id} p={p} />)}{!followers.length && <p className="text-sm font-bold text-muted py-2">No followers yet. Share your link.</p>}</ul>}
    </>}
  </div>);
}
