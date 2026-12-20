import Link from "next/link";
import { requireUser } from "@/lib/session";
import { updateProfileAction } from "../../actions";
import { Icon } from "@/components/Icons";
import { ThemePicker } from "@/components/ThemePicker";
import { SoundSettings } from "@/components/SoundSettings";

export const metadata = { title: "Preferences" };
export default async function Preferences() {
  const { profile } = await requireUser();
  return (<div className="max-w-xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/settings" aria-label="Back to settings" className="grid place-items-center size-10 rounded-xl border-2 border-line text-muted hover:bg-snow"><Icon name="back" size={20} /></Link>
        <h1 className="text-2xl">Preferences</h1>
      </div>
      <section className="set-group" aria-labelledby="s-sound"><h2 id="s-sound" className="set-h">Lesson experience</h2><div className="set-card !py-1"><SoundSettings /></div></section>
      <form action={updateProfileAction}><input type="hidden" name="name" value={profile.display_name} />
        <section className="set-group" aria-labelledby="s-goal"><h2 id="s-goal" className="set-h">Daily goal</h2>
          <div className="set-card space-y-4"><select id="goal" name="goal" aria-label="Daily goal" defaultValue={profile.daily_goal_lessons} className="input">{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} {n === 1 ? "lesson" : "lessons"} a day</option>)}</select>
            <button className="btn btn-gold w-full">Save</button></div></section></form>
      <section className="set-group" aria-labelledby="s-look"><h2 id="s-look" className="set-h">Appearance</h2>
        <div className="set-card space-y-3"><ThemePicker /><p className="text-xs text-muted">Saved on this device. Black uses a pure black background and saves battery on OLED screens.</p></div></section>
    </div>);
}
