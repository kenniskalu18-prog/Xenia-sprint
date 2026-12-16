import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { Nav } from "@/components/Nav";
import { TopBar } from "@/components/TopBar";
import { Notice } from "@/components/ui";
import { Suspense } from "react";
import { NavProgress } from "@/components/NavProgress";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { profile, isStaff } = await requireUser();
  if (!profile.onboarded) redirect("/onboarding");
  return (
    <div className="md:pl-64">
      <Suspense fallback={null}><NavProgress /></Suspense>
      <Nav isStaff={isStaff} />
      <TopBar />
      <main id="main" className="max-w-5xl mx-auto p-4 pb-28 md:pb-10 space-y-5">
        {profile.status === "suspended" && <Notice kind="bad">Your account is paused. Contact your course team.</Notice>}
        {children}
        <footer className="text-xs text-muted pt-6 text-center">Learning support only: not an official exam or clinical tool. <a className="underline" href="/privacy">Privacy</a> · <a className="underline" href="/terms">Terms</a> · <a className="underline" href="/help">Help</a></footer>
      </main>
    </div>
  );
}
