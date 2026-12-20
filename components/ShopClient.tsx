"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Gem, Gold } from "@/components/Currency";
import { Icon, type IconName } from "@/components/Icons";
import { Avatar, splitAv } from "@/components/Avatar";
import { Chest } from "@/components/Chest";
import { ConfirmPay } from "@/components/ConfirmPay";
import { Celebrate } from "@/components/Celebrate";

type W = { early?: string; owl?: string; timer_until?: string | null; gems: number; gold: number; bonus: number; boost_until: string | null; freezes: number; frames: string[]; frame: string };
const FRAMES = [{ id: "gold", name: "Gold" }, { id: "aurora", name: "Aurora" }, { id: "flame", name: "Flame" }, { id: "ocean", name: "Ocean" }];
const ITEMS: { id: string; icon: IconName; tone: string; title: string; body: string; cost: number }[] = [
  { id: "hearts", icon: "heart", tone: "--color-bad", title: "Refill hearts", body: "Back to 5 hearts at once.", cost: 10 },
  { id: "xp_boost", icon: "bolt", tone: "--color-gold", title: "Double XP", body: "Double XP on everything for 30 minutes.", cost: 20 },
  { id: "timer_boost", icon: "target", tone: "--color-info", title: "Timer boost", body: "Extra seconds on every timed question for 30 minutes.", cost: 450 },
  { id: "streak_freeze", icon: "fire", tone: "--color-info", title: "Streak freeze", body: "Saves your streak if you miss a day. Hold up to 2.", cost: 15 },
  { id: "match_round", icon: "cards", tone: "--color-info", title: "Extra Match Madness round", body: "One more round today.", cost: 5 },
];
const COINS = [{ id: "coins_s", coins: 30, cost: 10 }, { id: "coins_m", coins: 80, cost: 25 }, { id: "coins_l", coins: 220, cost: 60 }];
type PackIn = { id: string; gems: number; naira: number };
type Hist = { reference: string; gems: number; amount_kobo: number; status: string; created_at: string };

export function ShopClient({ payReady, packs }: { payReady: boolean; packs: PackIn[] }) {
  const sb = supabaseBrowser(); const router = useRouter();
  const [hist, setHist] = useState<Hist[]>([]);
  useEffect(() => { sb.rpc("my_purchases").then(({ data }) => { if (Array.isArray(data)) setHist(data as Hist[]); }, () => {}); }, [sb]);
  const [me, setMe] = useState<{ avatar: string | null; name: string }>({ avatar: null, name: "You" });
  useEffect(() => { sb.auth.getUser().then(async ({ data }) => { const id = data.user?.id; if (!id) return; const { data: p } = await sb.from("profiles").select("avatar,display_name").eq("id", id).maybeSingle(); if (p) setMe({ avatar: (p as { avatar: string | null }).avatar, name: (p as { display_name: string }).display_name }); }); }, [sb]);
  type Ask = { title: string; body?: string; cost: number; currency: "gems" | "gold"; run: () => void; preview?: React.ReactNode; label?: string };
  const [ask, setAsk] = useState<Ask | null>(null);
  const [w, setW] = useState<W | null>(null); const [msg, setMsg] = useState(""); const [won, setWon] = useState<{ id: string; title: string; body: string } | null>(null); const [busy, setBusy] = useState(""); const [, tick] = useState(0);
  const pull = useCallback(async () => { const { data } = await sb.rpc("my_wallet"); if (data) setW(data as W); }, [sb]);
  useEffect(() => { fetch("/api/pay/recheck", { method: "POST" }).then((r) => r.json()).then((j: { credited?: number }) => { if (j?.credited) { window.dispatchEvent(new Event("xs-wallet")); pull(); } }).catch(() => {}); }, [pull]);
  useEffect(() => { pull(); const t = setInterval(() => tick((n) => n + 1), 30000); return () => clearInterval(t); }, [pull]);
  const buy = async (id: string) => {
    setBusy(id); setMsg("");
    let ok = false, why = "";
    if (id === "hearts") { const { data } = await sb.rpc("buy_hearts", { p_with: "gems" }); const d = data as { ok: boolean; why?: string } | null; ok = !!d?.ok; why = d?.why ?? ""; if (ok) window.dispatchEvent(new CustomEvent("xs-hearts", { detail: { hearts: 5 } })); }
    else { const { data } = await sb.rpc("shop_buy", { p_item: id }); const d = data as { ok: boolean; why?: string } | null; ok = !!d?.ok; why = d?.why ?? ""; }
    setBusy(""); if (ok) { const co = COINS.find((c) => c.id === id), it = ITEMS.find((x) => x.id === id); setWon({ id, title: co ? `${co.coins} coins added` : `${it?.title ?? "Item"} added`, body: co ? "They are in your wallet now." : (it?.body ?? "It is yours now.") }); }
    setMsg(ok ? "" : why === "poor" ? "Not enough diamonds yet" : why === "full" ? (id === "hearts" ? "Your hearts are already full" : "You already hold 2 freezes") : "Could not buy that");
    window.dispatchEvent(new Event("xs-wallet")); pull();
  };
  const pay = async (id: string) => {
    setBusy("p" + id); setMsg("");
    const r = await fetch("/api/pay/initialize", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ packId: id }) }).then((x) => x.json()).catch(() => null) as { url?: string; error?: string } | null;
    if (r?.url) { window.location.href = r.url; return; }
    setBusy(""); setMsg(r?.error ?? "Could not start the payment.");
  };
  const frame = async (id: string) => {
    setBusy("f" + id); setMsg("");
    const { data } = await sb.rpc("shop_frame", { p_frame: id }); const d = data as { ok: boolean; why?: string } | null;
    setBusy(""); setMsg(d?.ok ? (id ? "Frame on" : "Frame off") : d?.why === "poor" ? "Not enough diamonds yet" : "Could not do that");
    window.dispatchEvent(new Event("xs-wallet")); await pull(); router.refresh();
  };
  const claim = async (kind: string) => { setBusy(kind); const { data } = await sb.rpc("claim_chest", { p_kind: kind }); const d = data as { ok: boolean } | null; setBusy(""); setMsg(d?.ok ? "Chest opened: +25 coins and +5 diamonds" : "Not ready yet"); window.dispatchEvent(new Event("xs-wallet")); pull(); };
  const itemList = (ids: string[]) => (
    <ul className="space-y-3">{ITEMS.filter((it) => ids.includes(it.id)).map((it) => (
      <li key={it.id} className="flex items-center gap-3 rounded-3xl border-2 border-b-4 border-line p-4">
        <span className="grid size-14 place-items-center rounded-2xl shrink-0" style={{ background: `color-mix(in srgb, var(${it.tone}) 16%, var(--color-paper))`, color: `var(${it.tone})` }}><Icon name={it.icon} size={30} /></span>
        <span className="min-w-0 flex-1"><span className="block font-black">{it.title}</span><span className="block text-sm font-semibold text-muted">{it.body}</span>{it.id === "streak_freeze" && <span className="mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-black" style={{ background: "color-mix(in srgb, var(--color-ok) 16%, var(--color-paper))", color: "var(--color-ok)" }}>{w?.freezes ?? 0} / 2 equipped</span>}{it.id === "timer_boost" && !!tmin && <span className="mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-black" style={{ background: "color-mix(in srgb, var(--color-info) 16%, var(--color-paper))", color: "var(--color-info)" }}>Active, {tmin} min left</span>}</span>
        <button type="button" disabled={!!busy} onClick={() => setAsk({ title: it.title, body: it.body, cost: it.cost, currency: "gems", run: () => buy(it.id), label: "Buy" })} aria-label={`Buy ${it.title} for ${it.cost} diamonds`}
          className="shrink-0 rounded-2xl px-4 min-h-12 font-black text-white inline-flex items-center gap-1.5 disabled:opacity-45 active:translate-y-[3px] transition-transform" style={{ background: "var(--color-info)", boxShadow: "0 4px 0 color-mix(in srgb, var(--color-info) 70%, black)" }}><Gem size={20} />{it.cost}</button>
      </li>))}</ul>
  );
  const tmin = w?.timer_until ? Math.max(0, Math.ceil((new Date(w.timer_until).getTime() - Date.now()) / 60000)) : 0;
  const boostMin = w?.boost_until ? Math.max(0, Math.ceil((new Date(w.boost_until).getTime() - Date.now()) / 60000)) : 0;
  return (<div className="max-w-xl mx-auto space-y-5">
    <div className="flex items-center justify-between"><Link href="/learn" aria-label="Close" className="grid size-10 place-items-center rounded-full text-muted"><Icon name="close" size={26} /></Link>
      <div className="flex items-center gap-4 font-black"><span className="inline-flex items-center gap-1.5"><Gem size={24} />{w?.gems ?? 0}</span><span className="inline-flex items-center gap-1.5"><Gold size={24} />{w?.gold ?? 0}</span></div></div>
    <h1 className="text-3xl">Shop</h1>
    <p className="font-semibold text-muted">Spend diamonds on things that help you study.</p>
    {boostMin > 0 && <p className="rounded-2xl px-4 py-3 font-black" style={{ background: "color-mix(in srgb, var(--color-gold) 18%, var(--color-paper))" }}>Double XP is on. {boostMin} min left.</p>}
    {(w?.freezes ?? 0) > 0 && <p className="text-sm font-black text-muted">You hold {w?.freezes} streak {w?.freezes === 1 ? "freeze" : "freezes"}.</p>}
    {(w?.bonus ?? 0) > 0 && <p className="text-sm font-black text-muted">You have {w?.bonus} extra Match Madness {w?.bonus === 1 ? "round" : "rounds"} saved.</p>}
    <h2 className="text-xl pt-2">Streak</h2>
    {itemList(["streak_freeze"])}
    <h2 className="text-xl pt-2">Power-Ups</h2>
    {itemList(["match_round", "hearts", "xp_boost", "timer_boost"])}
    <h2 id="coins" className="text-xl pt-2 scroll-mt-4">Coins</h2>
    <ul className="grid grid-cols-3 gap-3">{COINS.map((c) => (<li key={c.id} className="grid justify-items-center gap-2 rounded-3xl border-2 border-b-4 border-line p-3">
      <Gold size={40} /><span className="font-black">{c.coins}</span>
      <button type="button" disabled={!!busy} onClick={() => setAsk({ title: `${c.coins} coins`, body: "Coins pay for Match Madness and bonus rounds.", cost: c.cost, currency: "gems", run: () => buy(c.id), label: "Buy" })} aria-label={`Buy ${c.coins} coins for ${c.cost} diamonds`} className="w-full rounded-2xl min-h-11 font-black text-white inline-flex items-center justify-center gap-1.5 disabled:opacity-45 active:translate-y-[3px] transition-transform" style={{ background: "var(--color-info)", boxShadow: "0 4px 0 color-mix(in srgb, var(--color-info) 70%, black)" }}><Gem size={16} />{c.cost}</button></li>))}</ul>
    <h2 className="text-xl pt-2">Special offers</h2>
    <ul className="space-y-3">
      {([["early", "Early bird chest", "Finish a lesson between 6:00 am and noon. Holds 5 diamonds and 25 coins.", "rare"], ["owl", "Night owl chest", "Finish a lesson between 6:00 pm and midnight. Holds 5 diamonds and 25 coins.", "epic"]] as const).map(([k, t, b, tier]) => { const st = (w?.[k] as string | undefined) ?? "locked"; return (
        <li key={k} className="flex items-center gap-3 rounded-3xl border-2 border-b-4 border-line p-4">
          <span className="grid size-16 place-items-center shrink-0" style={{ opacity: st === "locked" ? .75 : 1 }}><Chest tier={tier} open={st === "claimed"} size={60} /></span>
          <span className="min-w-0 flex-1"><span className="block font-black">{t}</span><span className="block text-sm font-semibold text-muted">{st === "ready" ? "Unlocked. Tap Open to collect it." : st === "claimed" ? "Collected today. A new one comes tomorrow." : b}</span></span>
          <button type="button" disabled={st !== "ready" || !!busy} onClick={() => claim(k)} className="shrink-0 rounded-2xl px-4 min-h-12 font-black text-white disabled:opacity-45 active:translate-y-[3px] transition-transform" style={{ background: st === "ready" ? "var(--color-ok)" : "var(--color-muted)", boxShadow: "0 4px 0 color-mix(in srgb, " + (st === "ready" ? "var(--color-ok)" : "var(--color-muted)") + " 70%, black)" }}>{st === "claimed" ? "Opened" : st === "ready" ? "Open" : "Locked"}</button></li>); })}
      <li className="flex items-center gap-3 rounded-3xl border-2 border-b-4 border-line p-4"><span className="grid size-14 place-items-center rounded-2xl shrink-0" style={{ background: "color-mix(in srgb, var(--color-info) 16%, var(--color-paper))", color: "var(--color-info)" }}><Icon name="learn" size={30} /></span>
        <span className="min-w-0 flex-1"><span className="block font-black">Add to home screen</span><span className="block text-sm font-semibold text-muted">Open the share menu in your browser and choose Add to Home Screen.</span></span></li></ul>
    <h2 id="diamonds" className="text-xl pt-2 scroll-mt-4">Diamonds</h2>
    <ul className="space-y-3">{packs.map((k) => (<li key={k.id} className="flex items-center gap-3 rounded-3xl border-2 border-b-4 border-line p-4"><Gem size={44} /><span className="flex-1 text-xl font-black">{k.gems.toLocaleString("en-US")}</span>
      {payReady ? <button type="button" disabled={!!busy} onClick={() => pay(k.id)} aria-label={`Pay ${k.naira} naira with Paystack for ${k.gems} diamonds`} className="rounded-2xl px-4 min-h-12 font-black text-white disabled:opacity-45 active:translate-y-[3px] transition-transform" style={{ background: "var(--color-info)", boxShadow: "0 4px 0 color-mix(in srgb, var(--color-info) 70%, black)" }}>{busy === "p" + k.id ? "Opening..." : `₦${k.naira.toLocaleString("en-US")}`}</button>
        : <span className="rounded-2xl px-4 min-h-12 grid place-items-center font-black text-muted" style={{ background: "var(--color-snow)" }}>₦{k.naira.toLocaleString("en-US")}</span>}</li>))}
      <li className="text-center text-sm font-bold text-muted">{payReady ? "Secure card or bank payment with Paystack." : "Buying diamonds opens soon."}</li></ul>
    {hist.length > 0 && <><h3 className="text-base font-black text-muted">Your purchases</h3>
      <ul className="space-y-2">{hist.slice(0, 6).map((h) => (<li key={h.reference} className="flex items-center justify-between rounded-2xl border-2 border-line px-4 py-2 text-sm font-bold"><span>{h.gems.toLocaleString("en-US")} diamonds</span><span className="text-muted">₦{(h.amount_kobo / 100).toLocaleString("en-US")} · {h.status === "completed" ? "paid" : h.status}</span></li>))}</ul></>}
    <h2 className="text-xl pt-2">Profile frames</h2>
    <p className="text-sm font-semibold text-muted -mt-3">25 diamonds each. Yours to keep.</p>
    <ul className="grid grid-cols-2 gap-3">{FRAMES.map((f) => { const own = !!w?.frames?.includes(f.id); const on = w?.frame === f.id; const av = `${splitAv(me.avatar).base || "bee-neura"}|${f.id}`; return (
      <li key={f.id} className="grid justify-items-center gap-2 rounded-3xl border-2 border-b-4 border-line p-4">
        <Avatar avatar={av} name={me.name} size={88} /><span className="font-black">{f.name}</span>
        <button type="button" disabled={!!busy} onClick={() => own ? frame(on ? "" : f.id) : setAsk({ title: `${f.name} frame`, body: "This is how it will look on your picture. It is yours to keep.", cost: 25, currency: "gems", label: "Buy frame", preview: <Avatar avatar={av} name={me.name} size={120} />, run: () => frame(f.id) })} className="w-full rounded-2xl min-h-11 font-black text-white inline-flex items-center justify-center gap-1.5 disabled:opacity-45 active:translate-y-[3px] transition-transform"
          style={{ background: on ? "var(--color-muted)" : "var(--color-info)", boxShadow: "0 4px 0 color-mix(in srgb, " + (on ? "var(--color-muted)" : "var(--color-info)") + " 70%, black)" }}>{on ? "Take off" : own ? "Wear" : <><Gem size={18} />25</>}</button>
      </li>); })}</ul>
    {ask && <ConfirmPay title={ask.title} body={ask.body} cost={ask.cost} currency={ask.currency} have={ask.currency === "gems" ? (w?.gems ?? null) : (w?.gold ?? null)} preview={ask.preview} confirmLabel={ask.label} busy={!!busy} onCancel={() => setAsk(null)} onConfirm={async () => { const r = ask.run; setAsk(null); await r(); }} />}
    {won && <Celebrate kicker="Purchase complete" title={won.title} body={won.body} tone={won.id.startsWith("coins") ? "gold" : "orange"} art={won.id.startsWith("coins") ? <Gold size={150} /> : <span className="grid place-items-center size-40 rounded-full text-white" style={{ background: "#FF7A2F", boxShadow: "0 8px 0 #C95A1B" }}><Icon name={won.id === "hearts" ? "heart" : won.id.includes("freeze") ? "fire" : "bolt"} size={72} /></span>} onDone={() => setWon(null)} />}
    {msg && <p role="status" className="text-center font-black text-muted">{msg}</p>}
  </div>);
}
