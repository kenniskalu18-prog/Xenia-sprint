import { Bee } from "@/components/Bee";
import { RetryButton } from "./retry";

export const metadata = { title: "You're offline" };
export default function Offline() {
  return (
    <main className="off">
      <div className="off-glow" aria-hidden />
      <span className="mascot3d off-bee"><span className="m-body"><Bee pose="encourage" size={230} /></span></span>
      <h1 className="text-3xl">You&apos;re offline</h1>
      <p className="off-sub">Xenia Bee can&apos;t reach the internet right now. Check your data or Wi-Fi, then try again. Your progress is safe.</p>
      <RetryButton />
      <p className="text-xs font-bold text-muted">Lessons and scores load live, so you need a connection to study.</p>
    </main>);
}
