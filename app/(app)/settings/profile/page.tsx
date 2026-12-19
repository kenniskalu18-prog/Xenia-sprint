import Link from "next/link";
import { requireUser } from "@/lib/session";
import { updateProfileAction } from "../../actions";
import { Icon } from "@/components/Icons";
import { UsernameField } from "@/components/UsernameField";
import { AvatarEditor } from "@/components/AvatarEditor";
import { ExportData } from "@/components/ExportData";

export const metadata = { title: "Profile settings" };
export default async function ProfileSettings() {
  const { sb, profile, user } = await requireUser();
  const { data: uname } = await sb.rpc("ensure_username");
  return (<div className="max-w-xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/settings" aria-label="Back to settings" className="grid place-items-center size-10 rounded-xl border-2 border-line text-muted hover:bg-snow"><Icon name="back" size={20} /></Link>
        <h1 className="text-2xl">Profile</h1>
      </div>
      <AvatarEditor uid={user.id} avatar={profile.avatar} name={profile.display_name} />
      <form action={updateProfileAction}><input type="hidden" name="goal" value={profile.daily_goal_lessons} />
        <section className="set-group"><div className="set-card space-y-4">
          <div><label className="label" htmlFor="name">Display name</label>
            <input id="name" name="name" defaultValue={profile.display_name} minLength={2} maxLength={40} required className="input" />
            <p className="text-xs text-muted mt-1">Friends and classmates see this name and your picture.</p></div>
          <button className="btn btn-gold w-full">Save name</button></div></section></form>
      <section className="set-group"><div className="set-card"><UsernameField initial={(uname as string) ?? ""} /></div></section>
      <section className="set-group"><label className="label" htmlFor="em">Email</label><input id="em" className="input" value={user.email ?? ""} readOnly aria-readonly /></section>
      <ExportData />
    </div>);
}
