import Link from "next/link";
import { requireUser } from "@/lib/session";
import { SignOutButton } from "@/components/SignOutButton";
import { TourButton } from "@/components/AppTour";
import { ResetAccount } from "@/components/ResetAccount";

export const metadata = { title: "Settings" };

function Row({ href, title }: { href: string; title: string }) {
  return (
    <Link href={href} className="set-row">
      <span className="flex-1 min-w-0 font-black leading-tight">{title}</span>
      <span className="set-chev" aria-hidden />
    </Link>);
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (<section className="space-y-2" aria-label={title}>
    <h2 className="text-lg font-black px-1">{title}</h2>
    <div className="set-card !p-0 overflow-hidden">{children}</div>
  </section>);
}

export default async function Settings() {
  const { isStaff } = await requireUser();
  return (
    <div className="max-w-xl mx-auto -mt-4 pb-4">
      <header className="set-top">
        <h1>Settings</h1>
        <Link href="/profile" className="set-done">DONE</Link>
      </header>

      <div className="space-y-7 pt-5">
        <Group title="Account">
          <Row href="/plans" title="Your plan and upgrade" />
          <Row href="/settings/preferences" title="Preferences" />
          <Row href="/settings/profile" title="Profile" />
          <Row href="/settings/notifications" title="Notifications" />
          <Row href="/settings/courses" title="Courses" />
          <Row href="/settings/privacy" title="Privacy settings" />
        </Group>

        <Group title="Study">
          <Row href="/offline" title="Offline mode" />
          <TourButton />
        </Group>

        <Group title="Support">
          <Row href="/help" title="Help Center" />
          <Row href="/settings/feedback" title="Feedback" />
        </Group>

        {isStaff && (
          <Group title="Course team">
            <Row href="/admin" title="Admin console" />
          </Group>)}

        <section className="space-y-2" aria-label="Start again">
          <h2 className="text-lg font-black px-1">Start again</h2>
          <div className="set-card"><ResetAccount /></div>
        </section>

        <SignOutButton />
        <p className="text-xs text-muted text-center">Xenia Sprint is learning support only. It is not an official exam or clinical tool.</p>
        <p className="text-xs text-muted text-center font-semibold">&copy; Xenia Sprint. All rights reserved. <Link href="/terms" className="underline">Terms of Use</Link></p>
      </div>
    </div>);
}
