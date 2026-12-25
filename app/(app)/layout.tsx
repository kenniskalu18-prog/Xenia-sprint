import { CoursePrompt } from "@/components/CoursePrompt";
import { WinnersGate } from "@/components/MonthWinners";
import { PayRecheck } from "@/components/PayRecheck";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { requireUser } from "@/lib/session";
import { Nav } from "@/components/Nav";
import { TopBar } from "@/components/TopBar";
import { DarkImages } from "@/components/DarkImages";
import { HideOnSettings } from "@/components/HideOnSettings";
import { Snow } from "@/components/Snow";
import { Notice } from "@/components/ui";
import { Suspense } from "react";
import { NavProgress } from "@/components/NavProgress";
import { PushPrompt } from "@/components/PushPrompt";
import { UsagePing } from "@/components/UsagePing";
import { SchoolPrompt } from "@/components/SchoolPrompt";
import { PhonePrompt } from "@/components/PhonePrompt";
import { NotifyWatcher } from "@/components/NotifyWatcher";
import { AnnouncementPop } from "@/components/AnnouncementPop";
import { ReminderRunner } from "@/components/ReminderRunner";
import NetworkBanner from "@/components/NetworkBanner";
import { StreakNudge } from "@/components/StreakNudge";
import { AppTour } from "@/components/AppTour";
import { GlobalHaptics } from "@/components/GlobalHaptics";
import { StreakCelebration } from "@/components/StreakCelebration";
import { DailyChest } from "@/components/DailyChest";
import { ChestUnlocked } from "@/components/ChestUnlocked";
import { InstallPrompt } from "@/components/InstallPrompt";
import { InviteApply } from "@/components/InviteApply";
import { PlanGate } from "@/components/PlanGate";
import type { MyPlan } from "@/lib/pay/plans";
import { DeviceGuard } from "@/components/DeviceGuard";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { sb, profile, isStaff } = await requireUser();
  if (!profile.onboarded) redirect("/onboarding");
  const plan = isStaff ? null : ((await sb.rpc("my_plan")).data as MyPlan | null);
  const locked = plan?.state === "locked";   // the database decides, and it also refuses the content
  return (
    <div className="side-room">
      <Suspense fallback={null}><NavProgress /></Suspense><PayRecheck /><WinnersGate /><CoursePrompt userId={profile.id} />
      <Suspense fallback={null}><UsagePing /></Suspense>
      <NotifyWatcher /><SchoolPrompt /><PhonePrompt /><AnnouncementPop />
      <NetworkBanner />
      <AppTour userId={profile.id} fresh={Date.now() - new Date((profile as { created_at?: string }).created_at ?? 0).getTime() < 3 * 86400000} />
      <GlobalHaptics /><DeviceGuard userId={profile.id} />
      <StreakCelebration /><DailyChest /><ChestUnlocked /><InviteApply />
      <PushPrompt userId={profile.id} /><InstallPrompt />
      <ReminderRunner userId={profile.id} />
      <Nav isStaff={isStaff} locked={locked} />
      {/* JUPEB has no atlas. */}
      {(profile as { track?: string }).track === "jupeb" && <style>{`a[href="/atlas"]{display:none!important}`}</style>}
      {/* Wide screens: the profile picture sits at the bottom left, away from the menu button. */}
      <Link href="/profile" aria-label="Your profile" className="side-me hidden md:block"><Avatar avatar={profile.avatar} name={profile.display_name} size={42} /></Link>
      <DarkImages /><HideOnSettings><TopBar /></HideOnSettings>
      <Snow />
      <main id="main" className="max-w-5xl mx-auto p-4 pb-28 md:pb-10 space-y-5">
        {profile.status === "suspended" && <Notice kind="bad">Your account is paused. Contact your course team.</Notice>}
        <StreakNudge />
        <PlanGate plan={plan} locked={locked}>{children}</PlanGate>
      </main>
    </div>
  );
}
