import { TopColor } from "@/components/TopColor";
import Link from "next/link";
import { Icon } from "@/components/Icons";
import { FriendStreaksView } from "@/components/FriendStreaksView";
import { FriendStreakHero } from "@/components/FriendStreakHero";

export const metadata = { title: "Friend Streaks" };
export const dynamic = "force-dynamic";
export default function FriendStreaks() {
  return (<div className="max-w-xl mx-auto space-y-5">
    <TopColor name="orange" />
    <div aria-hidden style={{ position: "fixed", top: 0, left: 0, right: 0, height: "calc(env(safe-area-inset-top, 0px) + 2px)", background: "#FF7A2F", zIndex: 60, pointerEvents: "none" }} />
    <div className="relative z-[1]">
      <div aria-hidden className="absolute -z-0 top-[-300px] bottom-0 left-1/2 w-screen max-w-[100vw] -translate-x-1/2" style={{ background: "linear-gradient(180deg,#FF7A2F,#F0552B)" }} />
      <div className="relative flex justify-start"><Link href="/friends" aria-label="Back" className="grid size-10 place-items-center rounded-full bg-white/20 text-white"><Icon name="back" size={24} /></Link></div>
      <FriendStreakHero bare />
    </div>
    <FriendStreaksView bare />
  </div>);
}
