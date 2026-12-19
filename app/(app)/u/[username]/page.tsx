import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { Avatar } from "@/components/Avatar";
import { FollowButton } from "@/components/FollowButton";
import { Icon } from "@/components/Icons";
import Link from "next/link";
import { BadgeArt } from "@/components/BadgeArt";

export const metadata = { title: "Profile" };
export default async function Person({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const { sb } = await requireUser();
  const { data } = await sb.rpc("person_card", { p_username: username });
  const c = data as { id: string; name: string; avatar: string | null; username: string; joined: string; xp: number; followers: number; following: number; i_follow: boolean; me: boolean } | null;
  if (!c) notFound();
  const { data: bd } = await sb.rpc("person_badges", { p_username: username });
  const badges = (bd as { code: string; name: string }[] | null) ?? [];
  return (<div className="max-w-xl mx-auto space-y-5 text-center">
    <div className="pt-4"><Avatar avatar={c.avatar} name={c.name} size={120} /></div>
    <div><h1 className="text-2xl">{c.name}</h1><p className="text-sm font-bold text-muted">@{c.username} · Joined {new Date(c.joined).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</p></div>
    <div className="flex justify-center gap-10 font-black"><div><div className="text-xl">{c.following}</div><div className="text-xs text-muted">Following</div></div><div><div className="text-xl">{c.followers}</div><div className="text-xs text-muted">Followers</div></div>
      <div><div className="text-xl flex items-center justify-center gap-1 text-gold-dark"><Icon name="bolt" size={20} /><span className="text-ink">{c.xp}</span></div><div className="text-xs text-muted">XP</div></div></div>
    {c.me ? <Link href="/profile" className="btn w-full">Your profile</Link> : <div className="flex justify-center"><FollowButton id={c.id} initial={c.i_follow} /></div>}
    <section className="text-left space-y-3 pt-2" aria-label="Achievements"><h2 className="text-lg">Achievements</h2>
      {badges.length ? <ul className="grid grid-cols-3 gap-4">{badges.map((b) => <li key={b.code} className="grid justify-items-center gap-1 text-center"><BadgeArt code={b.code} earned size={76} /><span className="text-xs font-black leading-tight">{b.name}</span></li>)}</ul>
        : <p className="text-sm font-semibold text-muted">No achievements to show yet.</p>}</section>
  </div>);
}
