"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { MyPlan } from "@/lib/pay/plans";

const Lock = ({ s = 30 }: { s?: number }) => (<svg width={s} height={s} viewBox="0 0 24 24" aria-hidden><rect x="4" y="11" width="16" height="10" rx="3" fill="#111" /><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#111" strokeWidth="3" /></svg>);
// Pages that stay open after the free month, so people can look around, pay, or manage their account.
const OPEN = ["/plans", "/settings", "/help", "/notifications", "/profile"];
const LOOK = ["/home", "/learn", "/library"];   // visible, but tapping anything inside shows the padlock

/** Countdown line during the free month (and near the end of a plan), and the padlock once it is over. */
export function PlanGate({ plan, locked, children }: { plan: MyPlan | null; locked: boolean; children: React.ReactNode }) {
  const path = usePathname() ?? ""; const [ask, setAsk] = useState(false);
  const open = OPEN.some((p) => path === p || path.startsWith(p + "/"));
  const look = LOOK.includes(path);
  const show = !!plan && (plan.state === "trial" || locked || (plan.state === "active" && plan.days_left <= 7 && !(plan.card && plan.auto_renew)));
  const sheet = (<div className="confirm-back" role="dialog" aria-modal="true" aria-label="Locked" onClick={() => setAsk(false)}>
    <div className="confirm-sheet" onClick={(e) => e.stopPropagation()}>
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-gold"><Lock /></span>
      <h2 className="text-xl font-black">Your free month has ended</h2>
      <p className="text-sm font-semibold text-muted">Pick a plan to keep learning. Your progress, streak and XP are safe.</p>
      <Link href="/plans" className="btn btn-theme w-full" onClick={() => setAsk(false)}>SEE PLANS</Link>
      <button type="button" className="font-black text-muted min-h-11" onClick={() => setAsk(false)}>Not now</button>
    </div></div>);
  return (<>
    {show && (LOOK.includes(path) || path === "/profile") && <Link href="/plans" className="flex items-center justify-between gap-3 rounded-2xl border-2 border-gold bg-gold-soft px-3 py-2">
      <span className="text-sm font-black">{locked ? "Free month ended" : plan!.state === "trial" ? `Free month: ${plan!.days_left} ${plan!.days_left === 1 ? "day" : "days"} left` : `Plan ends in ${plan!.days_left} ${plan!.days_left === 1 ? "day" : "days"}`}</span>
      <span className="rounded-xl bg-gold px-3 py-1 text-xs font-black text-black">SEE PLANS</span></Link>}
    {!locked || open ? children
      : look ? <div className="relative" onClickCapture={(e) => { if ((e.target as HTMLElement).closest("a,button")) { e.preventDefault(); e.stopPropagation(); setAsk(true); } }}>
          <span className="pointer-events-none absolute right-2 top-2 z-10 grid size-10 place-items-center rounded-full bg-gold"><Lock s={20} /></span>{children}</div>
      : <div className="max-w-sm mx-auto pt-10 text-center space-y-3"><span className="mx-auto grid size-20 place-items-center rounded-full bg-gold"><Lock s={38} /></span>
          <h1 className="text-2xl font-black">This is locked</h1><p className="font-semibold text-muted">Your free month has ended. Pick a plan to open it.</p><Link href="/plans" className="btn btn-theme w-full">SEE PLANS</Link></div>}
    {ask && sheet}
  </>);
}
