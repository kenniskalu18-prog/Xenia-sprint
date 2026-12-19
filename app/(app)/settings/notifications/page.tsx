import Link from "next/link";
import { requireUser } from "@/lib/session";
import { Icon } from "@/components/Icons";
import { NotifySettings } from "@/components/NotifySettings";

export const metadata = { title: "Notifications" };
export default async function Notifications() {
  const { user } = await requireUser();
  return (<div className="max-w-xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/settings" aria-label="Back to settings" className="grid place-items-center size-10 rounded-xl border-2 border-line text-muted hover:bg-snow"><Icon name="back" size={20} /></Link>
        <h1 className="text-2xl">Notifications</h1>
      </div>
      <section className="set-group"><div className="set-card"><NotifySettings userId={user.id} /></div></section>
      <p className="text-xs text-muted text-center">Set reminder times in the Planner.</p>
    </div>);
}
