import Link from "next/link";
import { Icon } from "@/components/Icons";
import { FriendStreaksView } from "@/components/FriendStreaksView";

export const metadata = { title: "Friend Streaks" };
export const dynamic = "force-dynamic";
export default function FriendStreaks() {
  return (<div className="max-w-xl mx-auto space-y-5">
    <div className="flex items-center gap-3"><Link href="/friends" aria-label="Back" className="text-ink"><Icon name="back" size={26} /></Link><h1 className="text-2xl">Friend Streaks</h1></div>
    <FriendStreaksView />
  </div>);
}
