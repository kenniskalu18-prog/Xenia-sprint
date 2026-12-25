"use client";
import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import type { MyPlan } from "@/lib/pay/plans";

const Lock = ({ s = 30 }: { s?: number }) => (<svg width={s} height={s} viewBox="0 0 24 24" aria-hidden><rect x="4" y="11" width="16" height="10" rx="3" fill="#111" /><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#111" strokeWidth="3" /></svg>);
// Without a plan the app stays open in free mode. These pages need a plan.
const PAID = ["/blitz/mine", "/blitz/links", "/blitz/shared", "/lobby", "/match", "/atlas", "/shared", "/planner/shared"];
const COUNTDOWN = ["/home", "/learn", "/library", "/profile"];
const under = (path: string, list: string[]) => list.some((p) => path === p || path.startsWith(p + "/"));

/** The drawer is put on the page itself, above the 3D viewer, which otherwise paints over anything beside it once it has loaded. */
function LockedAtlas({ children }: { children: React.ReactNode }) {
  const ready = useSyncExternalStore(() => () => {}, () => true, () => false);
  return (<>
    {/* Nothing of the atlas shows until the drawer is in place, and it can never be focused or touched. */}
    <div inert aria-hidden className={`pointer-events-none relative isolate z-0 select-none ${ready ? "" : "invisible"}`}>{children}</div>
    {ready && createPortal(<div className="fixed inset-0 z-[25] flex touch-none items-end md:[html[data-side]_&]:left-64" role="dialog" aria-label="The atlas opens with a plan">
      <div className="w-full rounded-t-[2rem] border-t-4 border-gold bg-paper px-5 pt-3 text-center text-ink shadow-[0_-12px_40px_rgba(0,0,0,.45)]" style={{ paddingBottom: "calc(5.75rem + env(safe-area-inset-bottom))" }}>
        <div className="mx-auto max-w-sm space-y-3">
          <span className="mx-auto block h-1.5 w-12 rounded-full bg-line" />
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-gold"><Lock s={30} /></span>
          <p className="text-xl font-black">The atlas opens with a plan</p>
          <Link data-noplay href="/plans" className="btn btn-theme w-full">SEE PLANS</Link>
          <Link href="/learn" className="block min-h-11 pt-2 font-black text-muted">Back to lessons</Link>
        </div></div></div>, document.body)}
  </>);
}

/** Countdown line during the free week (and near the end of a plan), and what free mode leaves locked. */
export function PlanGate({ plan, locked, children }: { plan: MyPlan | null; locked: boolean; children: React.ReactNode }) {
  const path = usePathname() ?? "";
  // Offline mode works without the network, so the phone has to remember whether this account has a plan.
  useEffect(() => { try { if (locked) localStorage.setItem("xs-locked", "1"); else localStorage.removeItem("xs-locked"); } catch { /* private window */ } }, [locked]);
  // The atlas can be seen behind its drawer, but not turned or touched.
  if (locked && under(path, ["/atlas"])) return <LockedAtlas>{children}</LockedAtlas>;
  if (locked && under(path, PAID)) return (<div className="max-w-sm mx-auto pt-10 text-center space-y-3" role="dialog" aria-label="Pick a plan">
    <span className="mx-auto grid size-20 place-items-center rounded-full bg-gold"><Lock s={38} /></span>
    <h1 className="text-2xl font-black">This opens with a plan</h1>
    <p className="font-semibold text-muted">Free mode gives the first lesson, 10 questions and 10 flashcards of each module.<span data-noplay> A plan opens everything.</span></p>
    <Link data-noplay href="/plans" className="btn btn-theme w-full">SEE PLANS</Link>
    <Link href="/learn" className="block min-h-11 pt-2 font-black text-muted">Back to lessons</Link>
  </div>);
  const show = !!plan && COUNTDOWN.includes(path) && (plan.state === "trial" || (plan.state === "active" && plan.days_left <= 7 && !(plan.card && plan.auto_renew)));
  return (<>
    {show && <Link data-noplay href="/plans" className="flex items-center justify-between gap-3 rounded-2xl border-2 border-gold bg-gold-soft px-3 py-2">
      <span className="text-sm font-black">{plan!.state === "trial" ? "Free trial" : "Plan"}: {plan!.days_left} {plan!.days_left === 1 ? "day" : "days"} left</span>
      <span className="rounded-xl bg-gold px-3 py-1 text-xs font-black text-black">SEE PLANS</span></Link>}
    {locked && path === "/learn" && <div className="flex gap-2">
      <Link href="/practice" className="flex-1 rounded-2xl border-2 border-line bg-white px-3 py-2 text-sm font-black">10 free questions today</Link>
      <Link data-noplay href="/plans" className="rounded-2xl bg-gold px-4 py-2 text-sm font-black text-black">SEE PLANS</Link></div>}
    {locked && (under(path, ["/blitz"]) || path === "/flashcards") && !path.endsWith("/play") && <Link data-noplay href="/plans" className="mb-3 flex items-center justify-between gap-3 rounded-2xl border-2 border-gold bg-gold-soft px-3 py-2">
      <span className="text-sm font-black">Free: 10 questions and 10 flashcards in each module</span>
      <span className="shrink-0 rounded-xl bg-gold px-3 py-1 text-xs font-black text-black">SEE PLANS</span></Link>}
    {children}
  </>);
}
