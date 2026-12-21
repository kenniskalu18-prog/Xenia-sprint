import Link from "next/link";
import { requireUser } from "@/lib/session";
import { FriendStreakHero } from "@/components/FriendStreakHero";
import { FriendStreakList } from "@/components/FriendStreakList";

type FS = { id: string; name: string; avatar: string | null; username: string; streak: number; broken?: number; me_today?: boolean; they_today?: boolean };

/** The Friend Streaks list: used on the Streak page and on the Friends page. */
export async function FriendStreaksView({ bare }: { bare?: boolean } = {}) {
  const { sb, profile } = await requireUser();
  const { data: uname } = await sb.rpc("ensure_username");
  const { data } = await sb.rpc("friend_streaks");
  const list = ((data as FS[] | null) ?? []);
  return (<div className="space-y-5">
    {!bare && <FriendStreakHero />}
    <FriendStreakList list={list} username={(uname as string) ?? ""} name={profile.display_name} />
    <Link href="/friends" className="block text-center text-sm font-black text-info">Find friends and see who follows you</Link>
  </div>);
}
