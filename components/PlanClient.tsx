"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { Bee } from "@/components/Bee";
import { supabaseBrowser } from "@/lib/supabase/client";
import { PLANS, type MyPlan, type PlanId } from "@/lib/pay/plans";
import { LeagueShield } from "@/components/LeagueShield";
import { LEAGUES } from "@/lib/league";

const naira = (n: number) => `N${n.toLocaleString("en-GB")}`;
const soon = (s: string) => { const d = new Date(s); return d.getTime() - Date.now() < 86400000 ? ` at ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" })}` : ""; };
const day = (s: string) => new Date(s).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" });

export function PlanClient({ plan, paid }: { plan: MyPlan; paid: string | null }) {
  const router = useRouter(); const sb = supabaseBrowser();
  const [pick, setPick] = useState<PlanId>(plan.plan ?? "gold"); 
  const [auto, setAuto] = useState(true);
  const [way, setWay] = useState<"card" | "other">("card");
  const [removing, setRemoving] = useState(false);
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState("");
  // Back from paying: unlock the rest of the app at once, and keep asking for half a minute if Paystack is still confirming.
  const tries = useRef(0);
  useEffect(() => {
    if (!paid) return;
    const ok = paid === "credited" || paid === "already";
    if (ok ? tries.current > 0 : tries.current >= 10) return;
    const t = setTimeout(() => { tries.current += 1; router.refresh(); }, ok ? 50 : 3000);
    return () => clearTimeout(t);
  });
  const [deal, setDeal] = useState<number | null>(null);
  useEffect(() => { sb.rpc("my_deal").then(({ data }) => setDeal(typeof data === "number" ? data : null)); }, [sb]);
  /* A second or third place prize: one month of whichever plan you buy costs the prize price. */
  const price = (id: PlanId) => { const m = PLANS.find((p) => p.id === id)!.months; const full = plan.prices[id]; const prize = deal ? Math.min(full, Math.ceil((full * (m - 1)) / m) + deal) : full; return Math.min(prize, full - (plan.ref_off ?? 0)); };
  const current = PLANS.find((p) => p.id === plan.plan);
  const next = plan.state === "active" ? PLANS.find((p) => p.months > (current?.months ?? 0)) : undefined;
  const full = (months: number) => plan.prices.bronze * months;   // what the same time costs month by month
  const chosen = PLANS.find((p) => p.id === pick)!; const saving = full(chosen.months) - plan.prices[pick];
  const upgrade = () => { if (next) setPick(next.id); document.getElementById("choose")?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const pay = async () => {
    setBusy(true); setMsg("");
    const r = await fetch("/api/pay/plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ plan: pick, card: way === "card", auto: way === "card" && (plan.card ? plan.auto_renew : auto) }) }).catch(() => null);
    const j = r ? ((await r.json().catch(() => null)) as { url?: string; error?: string } | null) : null;
    if (j?.url) { window.location.href = j.url; return; }
    setMsg(j?.error ?? "Could not start the payment. Check your connection."); setBusy(false);
  };
  const renew = async (v: boolean) => { await sb.rpc("sub_set_auto", { p_on: v }); router.refresh(); };
  const forget = async () => { await sb.rpc("sub_forget_card"); router.refresh(); };
  const title = plan.state === "trial" ? "Free trial" : plan.state === "active" ? `${current?.name ?? "Your"} plan` : plan.state === "staff" ? "Course team" : plan.state === "off" ? "Free for now" : "No active plan";
  return (<div className="max-w-xl mx-auto space-y-4">
    <h1 className="text-3xl font-black">Plans</h1>
    {paid === "credited" || paid === "already" ? <p className="rounded-2xl border-2 border-ok p-3 font-black">Payment received. Your plan is active.</p> : paid ? <p className="rounded-2xl border-2 border-line p-3 font-bold">That payment has not been confirmed yet. If money left your account, open this page again in a few minutes.</p> : null}
    <section className="rounded-3xl border-2 border-b-4 border-gold bg-gold-soft p-4" aria-label="Current plan">
      <div className="text-xs font-black uppercase tracking-widest text-muted">Current plan</div>
      <div className="flex items-end justify-between gap-3"><div className="text-2xl font-black">{title}</div>
        {plan.ends && <div className="text-right"><div className="text-3xl font-black tabular-nums leading-none">{plan.days_left}</div><div className="text-xs font-black text-muted">{plan.days_left === 1 ? "day left" : "days left"}</div></div>}</div>
      <p className="text-sm font-semibold text-muted mt-1">{plan.state === "trial" && plan.ends ? `Everything is free until ${day(plan.ends)}.` : plan.state === "active" && plan.ends ? (plan.card && plan.auto_renew ? `Renews on ${day(plan.ends)}${soon(plan.ends)}.` : `Ends on ${day(plan.ends)}${soon(plan.ends)}.`) : plan.state === "staff" ? "Your account is never locked." : plan.state === "off" ? "Everything is open. Your free trial has not started yet." : "Choose a plan below to unlock the app."}</p>
      {next && <button type="button" onClick={upgrade} className="btn btn-theme w-full mt-3">UPGRADE PLAN</button>}
    </section>
    {plan.card && <section className="set-card space-y-3" aria-label="Saved card">
      <button type="button" role="switch" aria-checked={plan.auto_renew} onClick={() => renew(!plan.auto_renew)} className="flex w-full items-center justify-between gap-4 text-left"><span><span className="block font-black">Renew automatically</span><span className="block text-xs font-bold text-muted">{plan.auto_renew ? "Your card is charged when the plan ends." : "Off. The plan stops when it ends."}</span></span><span className={`tgl ${plan.auto_renew ? "is-on" : ""}`} aria-hidden><i /></span></button>
      <div className="flex items-center justify-between gap-3 border-t-2 border-line pt-3"><span className="text-sm font-black capitalize">{plan.card.brand} ending {plan.card.last4}</span><button type="button" onClick={() => setRemoving(true)} className="text-sm font-black text-bad">Remove card</button></div>
    </section>}
    {removing && createPortal(<div className="fixed inset-0 z-[95] flex flex-col justify-end" role="dialog" aria-modal="true" aria-label="Remove card" style={{ background: "rgba(0,0,0,.55)" }} onClick={() => setRemoving(false)}>
      <div onClick={(e) => e.stopPropagation()} className="mx-auto w-full max-w-2xl space-y-4 rounded-t-3xl bg-paper px-5 pt-5 text-center text-ink" style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}>
        <div className="grid place-items-center"><Bee pose="encourage" size={110} label="" /></div>
        <h2 className="text-2xl leading-tight">Are you sure you want to remove your card?</h2>
        <p className="font-semibold text-muted">It is only used to renew your plan, so you are not locked out in the middle of studying. To stop automatic payments you can switch off Renew automatically and keep the card. We never see your PIN or full card number.</p>
        <button type="button" className="btn btn-theme w-full !min-h-14 !text-base" onClick={() => setRemoving(false)}>KEEP MY CARD</button>
        <button type="button" className="min-h-12 w-full font-black text-bad" onClick={async () => { await forget(); setRemoving(false); }}>Remove card</button>
      </div></div>, document.body)}
    <a href="/referrals" className="flex items-center justify-between gap-3 rounded-2xl border-2 border-line bg-white px-3 py-3"><span className="text-sm font-black">{plan.ref_off ? `Referral discount: ${naira(plan.ref_off)} off your next payment` : "Invite friends and pay less"}</span><span className="rounded-xl bg-gold px-3 py-1 text-xs font-black text-black">INVITE</span></a>
    <div className="flex items-center justify-between"><h2 id="choose" className="text-lg font-black scroll-mt-20">{plan.state === "active" ? "Upgrade or add time" : "Choose a plan"}</h2>{plan.class_rate && <span className="rounded-full bg-gold-soft px-3 py-1 text-xs font-black text-gold-deep">Class rate</span>}</div>
    <div className="space-y-2" role="radiogroup" aria-label="Plans">{PLANS.map((p) => (<button key={p.id} type="button" role="radio" aria-checked={pick === p.id} onClick={() => setPick(p.id)} className="flex w-full items-center gap-3 rounded-2xl border-2 border-b-4 bg-paper p-3 text-left" style={{ borderColor: pick === p.id ? "var(--color-info)" : "var(--color-line)" }}>
      <LeagueShield league={LEAGUES.find((l) => l.key === p.id)!} size={46} shield label={`${p.name} shield`} />
      <span className="flex-1 min-w-0"><span className="block font-black">{p.name}</span><span className="block text-xs font-bold text-muted">{p.months === 1 ? "1 month" : `${p.months} months`}</span></span>
      <span className="text-right">{full(p.months) > plan.prices[p.id] && <s className="block text-xs font-bold text-muted" aria-label={`${naira(full(p.months))} if paid monthly`}>{naira(full(p.months))}</s>}{price(p.id) < plan.prices[p.id] && <s className="block text-xs font-bold text-muted">{naira(plan.prices[p.id])}</s>}<span className="block text-lg font-black">{naira(price(p.id))}</span>{price(p.id) < plan.prices[p.id] && <span className="block text-xs font-black text-ok">{deal ? "Your prize" : "Friend discount"}</span>}{full(p.months) > plan.prices[p.id] && p.save && <span className="block text-xs font-black text-ok">{p.save}</span>}</span></button>))}</div>
    {saving > 0 && <p className="text-sm font-bold text-center">Paying monthly for {chosen.months} months costs <s className="text-muted">{naira(full(chosen.months))}</s>. Pay once and save <b className="text-ok">{naira(saving)}</b>.</p>}
    <h2 className="pt-1 text-lg font-black">How do you want to pay?</h2>
    <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="How to pay">{([["card", "Card", "Can renew by itself"], ["other", "Transfer or other", "Bank transfer, USSD and more"]] as const).map(([v, t, d]) => (
      <button key={v} type="button" role="radio" aria-checked={way === v} onClick={() => setWay(v)} className="rounded-2xl border-2 border-b-4 bg-paper p-3 text-left" style={{ borderColor: way === v ? "var(--color-info)" : "var(--color-line)" }}><span className="block font-black">{t}</span><span className="block text-xs font-bold text-muted">{d}</span></button>))}</div>
    {way === "card" && !plan.card && <button type="button" role="switch" aria-checked={auto} onClick={() => setAuto(!auto)} className="flex w-full items-center justify-between gap-4 rounded-2xl border-2 border-line p-3 text-left"><span className="font-black">Renew automatically</span><span className={`tgl ${auto ? "is-on" : ""}`} aria-hidden><i /></span></button>}
    <button type="button" onClick={pay} disabled={busy} className="btn btn-theme w-full">{busy ? "OPENING..." : `PAY ${naira(price(pick))}`}</button>
    {msg && <p role="alert" className="text-sm font-bold text-bad text-center">{msg}</p>}
    <section className="rounded-2xl border-2 border-line p-3" aria-label="Payment safety">
      <div className="font-black">Pay safely</div>
      <p className="mt-1 text-sm font-semibold text-muted">No one from Xenia Sprint will ever ask you to send money to them directly. Pay only here. All payments are secured by Paystack, and we never see your PIN or full card number.</p>
    </section>
  </div>);
}
