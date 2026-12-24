"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { MyPlan } from "@/lib/pay/plans";

const Lock = ({ s = 30 }: { s?: number }) => (<svg width={s} height={s} viewBox="0 0 24 24" aria-hidden><rect x="4" y="11" width="16" height="10" rx="3" fill="#111" /><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#111" strokeWidth="3" /></svg>);
// Without a plan the app stays open in free mode. These pages need a plan.
const PAID = ["/blitz", "/lobby", "/match", "/atlas", "/shared", "/planner/shared"];
const COUNTDOWN = ["/home", "/learn", "/library", "/profile"];
const under = (path: string, list: string[]) => list.some((p) => path === p || path.startsWith(p + "/"));

/** Countdown line during the free week (and near the end of a plan), and what free mode leaves locked. */
export function PlanGate({ plan, locked, children }: { plan: MyPlan | null; locked: boolean; children: React.ReactNode }) {
  const path = usePathname() ?? "";
    // The atlas can be seen behind its padlock, but not turned or touched.
  if (locked && under(path, ["/atlas"])) return (<div className="relative max-h-[75dvh] overflow-hidden">
    <div inert aria-hidden className="pointer-events-none select-none">{children}</div>
    <div className="absolute inset-0 z-20 grid place-items-center bg-black/35 p-6"><div className="w-full max-w-xs space-y-3 rounded-3xl border-2 border-line bg-paper p-5 text-center text-ink">
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-gold"><Lock s={30} /></span>
      <p className="text-lg font-black">The atlas opens with a plan</p>
      <Link data-noplay href="/plans" className="btn btn-theme w-full">SEE PLANS</Link></div></div>
  </div>);
  if (locked && under(path, PAID)) return (<div className="max-w-sm mx-auto pt-10 text-center space-y-3" role="dialog" aria-label="Pick a plan">
    <span className="mx-auto grid size-20 place-items-center rounded-full bg-gold"><Lock s={38} /></span>
    <h1 className="text-2xl font-black">This opens with a plan</h1>
    <p className="font-semibold text-muted">The first lesson of every topic and 10 questions a day stay free.<span data-noplay> A plan opens everything.</span></p>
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
    {children}
  </>);
}
