import Link from "next/link";
import { requireUser } from "@/lib/session";
import { signOut } from "../../(auth)/actions";
import { Icon, type IconName } from "@/components/Icons";
import { TourButton } from "@/components/AppTour";
import { ResetAccount } from "@/components/ResetAccount";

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
  const { isStaff } = await requireUser();
  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/profile" aria-label="Back to profile" className="grid place-items-center size-10 rounded-xl border-2 border-line text-muted hover:bg-snow"><Icon name="back" size={20} /></Link>
        <h1 className="text-2xl">Settings</h1>
      </div>

      <div className="set-card !p-0 overflow-hidden">
        <Row href="/settings/preferences" icon="gear" title="Preferences" hint="Theme, sound and daily goal" />
        <Row href="/settings/profile" icon="profile" title="Profile" hint="Name, username and picture" />
        <Row href="/settings/notifications" icon="speaker" title="Notifications" hint="Study reminders" />
        <Row href="/settings/courses" icon="book" title="Courses" hint="Add or remove what you study" />
        <Row href="/settings/privacy" icon="lock" title="Privacy" hint="Who can find you and see your progress" />
        <Row href="/help" icon="bulb" title="Help Center" hint="Answers about lessons, XP, hearts and achievements" />
        <Row href="/settings/feedback" icon="flag" title="Feedback" hint="Tell us what to improve" />
      </div>
      <div className="set-card !p-0 overflow-hidden"><Row href="/offline" icon="library" title="Offline mode" hint="Blitz, flashcards and notes with data off" /></div>
      <div className="set-card"><TourButton /></div>

      {isStaff && (
        <section className="set-group" aria-labelledby="s-admin">
          <h2 id="s-admin" className="set-h">Course team</h2>
          <div className="set-card !p-0 overflow-hidden"><Row href="/admin" icon="admin" title="Admin console" hint="Content, users and announcements" /></div>
        </section>)}

      <section className="set-group" aria-labelledby="s-reset">
        <h2 id="s-reset" className="set-h">Start again</h2>
        <div className="set-card"><ResetAccount /></div>
      </section>

      <form action={signOut}><button className="btn w-full !text-bad">Sign out</button></form>
      <p className="text-xs text-muted text-center pb-2">Xenia Sprint is learning support only. It is not an official exam or clinical tool.</p>
    </div>);
}
