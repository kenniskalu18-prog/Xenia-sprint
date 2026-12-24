import Link from "next/link";
import { requireUser } from "@/lib/session";
import { SignOutButton } from "@/components/SignOutButton";
import { TourButton } from "@/components/AppTour";
import { ResetAccount } from "@/components/ResetAccount";
import { LeagueShield } from "@/components/LeagueShield";
import { LEAGUES } from "@/lib/league";
import { PLANS, type MyPlan } from "@/lib/pay/plans";

export const metadata = { title: "Settings" };

function Row({ href, title, extra }: { href: string; title: string; extra?: React.ReactNode }) {
  return (
    <Link href={href} className="set-row">
      <span className="flex-1 min-w-0 font-black leading-tight">{title}</span>
      {extra}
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
  const { sb, isStaff } = await requireUser();
  const plan = isStaff ? null : ((await sb.rpc("my_plan")).data as MyPlan | null);
  const paidPlan = plan?.state === "active" ? PLANS.find((p) => p.id === plan.plan) : undefined;
  const tag = paidPlan ? <span className="inline-flex items-center gap-1.5 text-sm font-black"><LeagueShield league={LEAGUES.find((l) => l.key === paidPlan.id)!} size={30} shield label={`${paidPlan.name} plan`} />{paidPlan.name}</span>
    : plan?.state === "trial" || plan?.state === "off" ? <span className="rounded-full bg-gold-soft px-3 py-1 text-xs font-black text-gold-deep">Free</span> : null;
  return (
    <div className="max-w-xl mx-auto -mt-4 pb-4">
      <header className="set-top">
        <h1>Settings</h1>
        <Link href="/profile" className="set-done">DONE</Link>
      </header>

      <div className="space-y-7 pt-5">
        <Group title="Account">
          <div data-noplay><Row href="/plans" title="Your plan and upgrade" extra={tag} /></div>
          <Row href="/referrals" title="Invite friends" />
          {isStaff && <Row href="/level" title="My level" />}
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
          <Row href="/delete-account" title="Delete account" />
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
