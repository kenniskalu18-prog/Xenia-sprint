import { LeaveClass } from "@/components/LeaveClass";
import { PrivacyToggle } from "@/components/PrivacyToggle";
import Link from "next/link";
import { requireUser, getHearts } from "@/lib/session";
import { updateProfileAction } from "../actions";
import { signOut } from "../../(auth)/actions";
import { Icon, type IconName } from "@/components/Icons";
import { ThemePicker } from "@/components/ThemePicker";
import { SoundSettings } from "@/components/SoundSettings";

export const metadata = { title: "Settings" };

function Row({ href, icon, title, hint }: { href: string; icon: IconName; title: string; hint: string }) {
  return (
    <Link href={href} className="set-row">
      <span className="set-ico"><Icon name={icon} size={22} /></span>
      <span className="flex-1 min-w-0"><span className="block font-black leading-tight">{title}</span><span className="block text-xs text-muted font-semibold">{hint}</span></span>
      <span className="set-chev" aria-hidden />
    </Link>);
}

export default async function Settings() {
  const { profile, isStaff } = await requireUser();
  const hearts = await getHearts();
  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/profile" aria-label="Back to profile" className="grid place-items-center size-10 rounded-xl border-2 border-line text-muted hover:bg-snow"><Icon name="back" size={20} /></Link>
        <h1 className="text-2xl">Settings</h1>
      </div>

      <section className="set-group" aria-labelledby="s-look">
        <h2 id="s-look" className="set-h">Appearance</h2>
        <div className="set-card space-y-3">
          <ThemePicker />
          <p className="text-xs text-muted">Saved on this device. Black uses a pure black background and saves battery on OLED screens.</p>
        </div>
      </section>

      <section className="set-group" aria-labelledby="s-sound">
        <h2 id="s-sound" className="set-h">Sound</h2>
        <div className="set-card"><SoundSettings /></div>
      </section>

      <form action={updateProfileAction} className="space-y-6">
        <section className="set-group" aria-labelledby="s-account">
          <h2 id="s-account" className="set-h">Account</h2>
          <div className="set-card space-y-4">
            <div><label className="label" htmlFor="name">Display name</label>
              <input id="name" name="name" defaultValue={profile.display_name} minLength={2} maxLength={40} required className="input" />
              <p className="text-xs text-muted mt-1">Classmates see this name and your picture. Change your picture from your profile.</p></div>
          </div>
        </section>

        <section className="set-group" aria-labelledby="s-learning">
          <h2 id="s-learning" className="set-h">Learning</h2>
          <div className="set-card space-y-4">
            <div><label className="label" htmlFor="goal">Daily goal</label>
              <select id="goal" name="goal" defaultValue={profile.daily_goal_lessons} className="input">{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} {n === 1 ? "lesson" : "lessons"} a day</option>)}</select></div>
            <div className="flex items-center gap-3 rounded-2xl bg-snow p-3">
              <span className="text-bad"><Icon name="heart" size={26} /></span>
              <p className="text-sm font-semibold"><b>{hearts.hearts} of 5 hearts.</b> You lose a heart for every 4 wrong answers in a quiz, and one comes back every 20 minutes.</p>
            </div>
          </div>
        </section>

        <button className="btn btn-gold w-full">Save name and daily goal</button>
      </form>

      <div className="space-y-6">
        {profile.cohort_id && <section className="set-group" aria-labelledby="s-class">
          <h2 id="s-class" className="set-h">Class</h2>
          <div className="set-card"><LeaveClass /></div>
        </section>}

        <section className="set-group" aria-labelledby="s-privacy">
          <h2 id="s-privacy" className="set-h">Privacy</h2>
          <div className="set-card">
            <PrivacyToggle initial={profile.show_on_leaderboards} />
          </div>
        </section>
      </div>

      <section className="set-group" aria-labelledby="s-support">
        <h2 id="s-support" className="set-h">Support</h2>
        <div className="set-card !p-0 overflow-hidden">
          <Row href="/help" icon="bulb" title="Help centre" hint="Answers about lessons, XP, hearts and badges" />
          <Row href="/privacy" icon="lock" title="Privacy policy" hint="What we store and who can see it" />
          <Row href="/terms" icon="book" title="Terms of use" hint="Rules for using Xenia Sprint" />
        </div>
      </section>

      {isStaff && (
        <section className="set-group" aria-labelledby="s-admin">
          <h2 id="s-admin" className="set-h">Course team</h2>
          <div className="set-card !p-0 overflow-hidden"><Row href="/admin" icon="admin" title="Admin console" hint="Content, users and announcements" /></div>
        </section>)}

      <form action={signOut}><button className="btn w-full !text-bad">Sign out</button></form>
      <p className="text-xs text-muted text-center pb-2">Xenia Sprint is learning support only. It is not an official exam or clinical tool.</p>
    </div>);
}
