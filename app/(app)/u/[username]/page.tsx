import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { Avatar } from "@/components/Avatar";
import { FollowButton } from "@/components/FollowButton";
import { Icon } from "@/components/Icons";
import { BadgeArt } from "@/components/BadgeArt";
import { Mascot, type CharName } from "@/components/Mascot";
import { LeagueShield } from "@/components/LeagueShield";
import { QrCard } from "@/components/QrCard";
import { WeekChart } from "@/components/WeekChart";
import { PersonMenu } from "@/components/PersonMenu";
import { LEAGUES } from "@/lib/league";

export const metadata = { title: "Profile" };
type P = { id: string; name: string; avatar: string | null; username: string; joined: string; me: boolean; private: boolean; locked?: boolean; followers: number; following: number; i_follow: boolean; i_blocked: boolean;
  streak?: number; best?: number; tier?: number; xp?: number; week?: number[]; my_week?: number[]; learning?: { code: string; title: string } | null; courses?: string[]; badges?: { code: string; name: string }[] };
const PROMO: { c: CharName; t: string; b: string; href: string; tone: string }[] = [
  { c: "blitz", t: "Climb the league", b: "Earn XP this week", href: "/compete", tone: "--color-info" },
  { c: "neura", t: "Pick up a lesson", b: "Your next one is waiting", href: "/learn", tone: "--color-ok" },
  { c: "heartley", t: "Find classmates", b: "Follow people you know", href: "/friends", tone: "--color-gold" },
];

export default async function Person({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const { sb } = await requireUser();
  const { data } = await sb.rpc("person_profile", { p_username: username });
  const c = data as P | null;
  if (!c) notFound();
  if (c.me) redirect("/profile");
  const first = c.name.split(" ")[0];
  const header = (<>
    <div className="-mx-4 pt-6 pb-0 grid place-items-center" style={{ background: "color-mix(in srgb, var(--color-info) 16%, var(--color-paper))" }}><Avatar avatar={c.avatar} name={c.name} size={170} plain /></div>
  </>);
  if (c.locked) return (<div className="max-w-xl mx-auto">
    {header}
    <div className="grid justify-items-center gap-2 text-center pt-8 pb-4">
      <span className="grid place-items-center size-24 rounded-2xl bg-snow text-muted"><Icon name="lock" size={54} /></span>
      <h2 className="text-lg font-black pt-3">This profile is private</h2><p className="font-semibold text-muted">You are unable to follow this learner.</p></div>
    <PersonMenu id={c.id} name={first} blocked={c.i_blocked} />
  </div>);
  const week = c.week ?? []; const mine = c.my_week ?? []; const today = new Date().getUTCDay();
  const weekXp = week.slice(0, today + 1).reduce((a, b) => a + b, 0), myXp = mine.slice(0, today + 1).reduce((a, b) => a + b, 0);
  const L = LEAGUES[c.tier ?? 0];
  const stat = (n: number, l: string) => <div><div className="text-lg font-black">{n}</div><div className="text-sm font-bold text-muted">{l}</div></div>;
  return (<div className="max-w-xl mx-auto space-y-5 pb-4">
    {header}
    <div className="space-y-4">
      <p className="text-sm font-black uppercase tracking-wide text-muted">@{c.username} · Joined {new Date(c.joined).getFullYear()}</p>
      <div className="flex gap-8">{stat(c.courses?.length ?? 0, "Courses")}{stat(c.following, "Following")}{stat(c.followers, "Followers")}</div>
      <div className="flex gap-3 items-stretch"><div className="flex-1">{c.i_blocked ? <span className="btn w-full !cursor-default">Blocked</span> : <FollowButton id={c.id} initial={c.i_follow} wide />}</div><QrCard username={c.username} name={c.name} avatar={c.avatar} trigger="qr" /></div>
    </div>
    <ul className="flex gap-3 overflow-x-auto snap-x -mx-4 px-4 pb-1" aria-label="Suggestions">{PROMO.map((p) => (
      <li key={p.t} className="snap-start shrink-0 w-[78%]"><Link href={p.href} className="flex items-center gap-3 rounded-3xl p-4 h-full" style={{ background: `color-mix(in srgb, var(${p.tone}) 18%, var(--color-paper))`, border: `2px solid color-mix(in srgb, var(${p.tone}) 40%, transparent)` }}>
        <span className="min-w-0 flex-1"><span className="block font-black text-[17px] leading-tight">{p.t}</span><span className="block text-sm font-semibold text-muted mt-1">{p.b}</span><span className="mt-2 inline-block rounded-xl bg-paper px-3 py-1.5 text-xs font-black tracking-wide" style={{ color: `var(${p.tone})` }}>CHECK IT OUT</span></span>
        <Mascot name={p.c} size={72} /></Link></li>))}</ul>
    <section aria-label="Weekly progress" className="space-y-2"><h2 className="text-sm font-black uppercase tracking-wide text-muted">Weekly progress</h2>
      <WeekChart them={week} mine={mine} todayIdx={today} />
      <div className="flex items-center justify-between font-black"><span className="inline-flex items-center gap-2"><i className="size-3 rounded-full" style={{ background: "var(--color-info)" }} />{first}</span><span className="text-muted">{weekXp} XP</span></div>
      <div className="flex items-center justify-between font-black"><span className="inline-flex items-center gap-2"><i className="size-3 rounded-full" style={{ background: "var(--color-muted)" }} />You</span><span className="text-muted">{myXp} XP</span></div></section>
    <section aria-label="Overview" className="space-y-3"><h2 className="text-sm font-black uppercase tracking-wide text-muted">Overview</h2>
      <div className="grid grid-cols-2 gap-x-4 gap-y-5">
        <div className="flex items-center gap-3"><span className="text-orange-500"><Icon name="fire" size={32} /></span><span className="font-black">{c.streak ?? 0} {(c.streak ?? 0) === 1 ? "day" : "days"}<span className="block text-xs font-bold text-muted">Day streak</span></span></div>
        <div className="flex items-center gap-3"><span className="text-gold"><Icon name="bolt" size={32} /></span><span className="font-black">{c.xp ?? 0} XP<span className="block text-xs font-bold text-muted">Total XP</span></span></div>
        <div className="flex items-center gap-3"><LeagueShield league={L} size={36} /><span className="font-black">{L.name}<span className="block text-xs font-bold text-muted">League</span></span></div>
        <div className="flex items-center gap-3"><span className="text-info"><Icon name="book" size={32} /></span><span className="font-black leading-tight">{c.learning?.code ?? "Not started"}<span className="block text-xs font-bold text-muted">{c.learning?.title ? "Learning now" : "Learning"}</span></span></div>
      </div></section>
    <section aria-label="Achievements" className="space-y-3"><h2 className="text-sm font-black uppercase tracking-wide text-muted">Achievements</h2>
      {c.badges?.length ? <ul className="grid grid-cols-4 gap-3">{c.badges.slice(0, 8).map((b) => <li key={b.code} className="grid justify-items-center gap-1 text-center"><BadgeArt code={b.code} earned size={68} /><span className="text-[11px] font-black leading-tight">{b.name}</span></li>)}</ul>
        : <p className="text-sm font-semibold text-muted">No achievements to show yet.</p>}</section>
    <PersonMenu id={c.id} name={first} blocked={c.i_blocked} />
  </div>);
}
