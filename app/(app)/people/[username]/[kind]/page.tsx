import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { Avatar } from "@/components/Avatar";
import { FollowButton } from "@/components/FollowButton";
import { Icon } from "@/components/Icons";
import { subjectCover } from "@/lib/moduleArt";

export const metadata = { title: "People" };
export const dynamic = "force-dynamic";
type Row = { id: string; display_name: string; username: string; avatar: string | null; following: boolean; followers: number };
const TABS = [["following", "Following"], ["followers", "Followers"], ["courses", "Courses"]] as const;

/** Full lists behind the profile counts: who they follow, who follows them, and their courses. */
export default async function People({ params }: { params: Promise<{ username: string; kind: string }> }) {
  const { username, kind } = await params;
  if (!TABS.some(([k]) => k === kind)) notFound();
  const { sb, user } = await requireUser();
  const { data: pr } = await sb.rpc("person_profile", { p_username: username });
  const p = pr as { id: string; name: string; me: boolean; locked?: boolean; courses?: string[]; followers: number; following: number } | null;
  if (!p) notFound();
  const first = p.me ? "You" : p.name.split(" ")[0];
  const rows = kind === "courses" || p.locked ? [] : (((await sb.rpc("follow_list", { p_uid: p.id, p_kind: kind })).data ?? []) as Row[]);
  const courses = p.courses ?? [];
  const count = (k: string) => (k === "followers" ? p.followers : k === "following" ? p.following : courses.length);
  return (<div className="max-w-xl mx-auto space-y-4">
    <div className="flex items-center gap-3"><Link href={p.me ? "/profile" : `/u/${username}`} aria-label="Back" className="text-ink"><Icon name="back" size={26} /></Link><h1 className="text-2xl truncate">{p.me ? "You" : p.name}</h1></div>
    <div className="flex" role="tablist">{TABS.map(([k, l]) => <Link key={k} role="tab" aria-selected={kind === k} replace href={`/people/${username}/${k}`} className={`flex-1 text-center py-3 font-black text-sm border-b-4 ${kind === k ? "border-info text-info" : "border-line text-muted"}`}>{l}<span className="block text-xs font-bold">{count(k)}</span></Link>)}</div>
    {p.locked ? <p className="text-center font-bold text-muted py-8">This profile is private.</p>
      : kind === "courses" ? (courses.length ? <ul className="divide-y divide-line">{courses.map((c) => <li key={c} className="flex items-center gap-3 py-3"><span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl border-2 border-line bg-white">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={subjectCover(c.toLowerCase())} alt="" className="size-full object-contain p-1" /></span><span className="font-black text-lg">{c}</span></li>)}</ul> : <p className="text-center font-bold text-muted py-8">{first} {p.me ? "have" : "has"} not started a course yet.</p>)
      : rows.length === 0 ? <p className="text-center font-bold text-muted py-8">{kind === "followers" ? `No followers yet.` : `${first} ${p.me ? "are" : "is"} not following anyone yet.`}</p>
      : <ul className="divide-y divide-line">{rows.map((r) => (<li key={r.id} className="flex items-center gap-3 py-3">
          <Link href={r.id === user.id ? "/profile" : `/u/${r.username}`} className="flex items-center gap-3 min-w-0 flex-1"><Avatar avatar={r.avatar} name={r.display_name} size={50} />
            <span className="min-w-0"><span className="block font-black truncate">{r.display_name}</span><span className="block text-xs font-bold text-muted truncate">@{r.username} · {r.followers} followers</span></span></Link>
          {r.id !== user.id && <FollowButton id={r.id} initial={r.following} small />}</li>))}</ul>}
  </div>);
}
