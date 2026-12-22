"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { MyPlan } from "@/lib/pay/plans";

const Lock = ({ s = 30 }: { s?: number }) => (<svg width={s} height={s} viewBox="0 0 24 24" aria-hidden><rect x="4" y="11" width="16" height="10" rx="3" fill="#111" /><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#111" strokeWidth="3" /></svg>);
// Without a plan, only paying and account pages open. Every bottom tab is locked.
const OPEN = ["/plans", "/settings", "/help", "/notifications"];
const COUNTDOWN = ["/home", "/learn", "/library", "/profile"];

/** Countdown line during the free month (and near the end of a plan), and the padlock once it is over. */
export function PlanGate({ plan, locked, children }: { plan: MyPlan | null; locked: boolean; children: React.ReactNode }) {
  const path = usePathname() ?? "";
  const open = OPEN.some((p) => path === p || path.startsWith(p + "/"));
  if (locked && !open) return (<div className="max-w-sm mx-auto pt-10 text-center space-y-3" role="dialog" aria-label="Pick a plan">
    <span className="mx-auto grid size-20 place-items-center rounded-full bg-gold"><Lock s={38} /></span>
    <h1 className="text-2xl font-black">Pick a plan to continue</h1>
    <p className="font-semibold text-muted">Your free trial has ended.<span data-noplay> Pay for a plan to open everything again.</span> Your progress, streak and XP are safe.</p>
    <Link data-noplay href="/plans" className="btn btn-theme w-full">SEE PLANS</Link>
    <Link href="/settings" className="block min-h-11 pt-2 font-black text-muted">Settings</Link>
  </div>);
  const show = !!plan && COUNTDOWN.includes(path) && (plan.state === "trial" || (plan.state === "active" && plan.days_left <= 7 && !(plan.card && plan.auto_renew)));
  return (<>
    {show && <Link data-noplay href="/plans" className="flex items-center justify-between gap-3 rounded-2xl border-2 border-gold bg-gold-soft px-3 py-2">
      <span className="text-sm font-black">{plan!.state === "trial" ? "Free trial" : "Plan"}: {plan!.days_left} {plan!.days_left === 1 ? "day" : "days"} left</span>
      <span className="rounded-xl bg-gold px-3 py-1 text-xs font-black text-black">SEE PLANS</span></Link>}
    {children}
  </>);
}
