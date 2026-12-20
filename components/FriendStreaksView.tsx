import Link from "next/link";
import { requireUser } from "@/lib/session";
import { Avatar } from "@/components/Avatar";
import { Bee } from "@/components/Bee";
import { InviteFriends } from "@/components/InviteFriends";

type FS = { id: string; name: string; avatar: string | null; username: string; streak: number; me_today: boolean; they_today: boolean };
const Flame = ({ on }: { on: boolean }) => (<svg width="30" height="30" viewBox="0 0 24 24" aria-hidden><path d="M12 2c1 3.500 5 5.500 5 10a5 5 0 0 1-10 0c0-2 1-3.200 2-4.200C9 10 10 11 11 11c0-3-.800-5.500 1-9z" fill={on ? "#FF9600" : "var(--color-line)"} /><path d="M12 13c1.500 1.200 2.500 2 2.500 3.500a2.500 2.500 0 0 1-5 0C9.500 15 11 14.500 12 13z" fill={on ? "#FFC800" : "var(--color-muted)"} opacity={on ? 1 : .5} /></svg>);

/** The Friend Streaks list: used on the Streak page and on the Friends page. */
export async function FriendStreaksView() {
  const { sb, profile } = await requireUser();
  const { data: uname } = await sb.rpc("ensure_username");
  const { data } = await sb.rpc("friend_streaks");
  const list = ((data as FS[] | null) ?? []);
  const live = list.filter((f) => f.streak > 0);
  const rest = list.filter((f) => f.streak <= 0);
  const row = (f: FS) => (<li key={f.id} className="flex items-center gap-3 py-2.5 px-3 rounded-2xl border-2 border-b-4 border-line bg-paper">
    <Link href={`/u/${f.username}`} className="flex items-center gap-3 min-w-0 flex-1"><Avatar avatar={f.avatar} name={f.name} size={50} />
      <span className="min-w-0"><span className="block font-black truncate">{f.name}</span>
        <span className="block text-xs font-bold text-muted truncate">{f.me_today && f.they_today ? "You both practised today" : f.me_today ? `Waiting for ${f.name.split(" ")[0]}` : f.they_today ? `${f.name.split(" ")[0]} is waiting for you` : f.streak > 0 ? "Practise today to keep it" : "Practise on the same day to start"}</span></span></Link>
    <span className="flex items-center gap-1 font-black text-lg tabular-nums"><Flame on={f.streak > 0} />{f.streak}</span>
  </li>);
  return (<div className="space-y-5">
    <div className="flex items-center gap-3 rounded-3xl border-2 border-b-4 border-line p-4" style={{ background: "color-mix(in srgb, #ff9600 10%, var(--color-paper))" }}>
      <div className="min-w-0 flex-1"><div className="text-5xl font-black leading-none" style={{ color: "#ff9600" }}>{live.length}</div><div className="text-lg font-black mt-1" style={{ color: "#ff9600" }}>friend streak{live.length === 1 ? "" : "s"}</div>
        <p className="text-sm font-bold text-muted leading-snug mt-2">Follow each other and earn XP on the same day. Every day you both do it, the streak grows.</p></div>
      <Bee pose="celebrate" size={104} label="" /></div>
    {live.length > 0 && <section aria-label="Active streaks"><h2 className="text-lg mb-1">Active streaks</h2><ul className="space-y-2">{live.map(row)}</ul></section>}
    {rest.length > 0 && <section aria-label="Friends"><h2 className="text-lg mb-1">Friends</h2><ul className="space-y-2">{rest.map(row)}</ul></section>}
    {list.length === 0 && <p className="text-sm font-bold text-muted text-center py-2">No friends yet. Follow someone who follows you back and your streak starts here.</p>}
    <InviteFriends username={(uname as string) ?? ""} name={profile.display_name} />
    <Link href="/friends" className="btn w-full !min-h-12 text-center">Find friends and see who follows you</Link>
  </div>);
}
