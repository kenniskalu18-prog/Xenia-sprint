"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Gem, Gold } from "@/components/Currency";
import { Icon, type IconName } from "@/components/Icons";

type W = { gems: number; gold: number; bonus: number; boost_until: string | null };
const ITEMS: { id: "hearts" | "match_round" | "xp_boost"; icon: IconName; tone: string; title: string; body: string; cost: number }[] = [
  { id: "hearts", icon: "heart", tone: "--color-bad", title: "Refill hearts", body: "Back to 5 hearts at once.", cost: 10 },
  { id: "xp_boost", icon: "bolt", tone: "--color-gold", title: "Double XP", body: "Every lesson and quiz pays double XP for 30 minutes.", cost: 20 },
  { id: "match_round", icon: "target", tone: "--color-info", title: "Extra Match Madness round", body: "One more round today, beyond the 3 free ones. You still pay the 15 coins to play it.", cost: 5 },
];

export function ShopClient() {
  const sb = supabaseBrowser();
  const [w, setW] = useState<W | null>(null); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(""); const [, tick] = useState(0);
  const pull = useCallback(async () => { const { data } = await sb.rpc("my_wallet"); if (data) setW(data as W); }, [sb]);
  useEffect(() => { pull(); const t = setInterval(() => tick((n) => n + 1), 30000); return () => clearInterval(t); }, [pull]);
  const buy = async (id: string) => {
    setBusy(id); setMsg("");
    let ok = false, why = "";
    if (id === "hearts") { const { data } = await sb.rpc("buy_hearts", { p_with: "gems" }); const d = data as { ok: boolean; why?: string } | null; ok = !!d?.ok; why = d?.why ?? ""; if (ok) window.dispatchEvent(new CustomEvent("xs-hearts", { detail: { hearts: 5 } })); }
    else { const { data } = await sb.rpc("shop_buy", { p_item: id }); const d = data as { ok: boolean; why?: string } | null; ok = !!d?.ok; why = d?.why ?? ""; }
    setBusy(""); setMsg(ok ? "Done" : why === "poor" ? "Not enough diamonds yet" : why === "full" ? "Your hearts are already full" : "Could not buy that");
    window.dispatchEvent(new Event("xs-wallet")); pull();
  };
  const boostMin = w?.boost_until ? Math.max(0, Math.ceil((new Date(w.boost_until).getTime() - Date.now()) / 60000)) : 0;
  return (<div className="max-w-xl mx-auto space-y-5">
    <div className="flex items-center justify-between"><Link href="/learn" aria-label="Close" className="grid size-10 place-items-center rounded-full text-muted"><Icon name="close" size={26} /></Link>
      <div className="flex items-center gap-4 font-black"><span className="inline-flex items-center gap-1.5"><Gem size={24} />{w?.gems ?? 0}</span><span className="inline-flex items-center gap-1.5"><Gold size={24} />{w?.gold ?? 0}</span></div></div>
    <h1 className="text-3xl">Shop</h1>
    <p className="font-semibold text-muted">Spend diamonds on things that help you study. Coins come from the treasure chests on your map.</p>
    {boostMin > 0 && <p className="rounded-2xl px-4 py-3 font-black" style={{ background: "color-mix(in srgb, var(--color-gold) 18%, var(--color-paper))" }}>Double XP is on. {boostMin} min left.</p>}
    {(w?.bonus ?? 0) > 0 && <p className="text-sm font-black text-muted">You have {w?.bonus} extra Match Madness {w?.bonus === 1 ? "round" : "rounds"} saved.</p>}
    <ul className="space-y-3">{ITEMS.map((it) => (
      <li key={it.id} className="flex items-center gap-3 rounded-3xl border-2 border-b-4 border-line p-4">
        <span className="grid size-14 place-items-center rounded-2xl shrink-0" style={{ background: `color-mix(in srgb, var(${it.tone}) 16%, var(--color-paper))`, color: `var(${it.tone})` }}><Icon name={it.icon} size={30} /></span>
        <span className="min-w-0 flex-1"><span className="block font-black">{it.title}</span><span className="block text-sm font-semibold text-muted">{it.body}</span></span>
        <button type="button" disabled={!!busy || (w?.gems ?? 0) < it.cost} onClick={() => buy(it.id)} aria-label={`Buy ${it.title} for ${it.cost} diamonds`}
          className="shrink-0 rounded-2xl px-4 min-h-12 font-black text-white inline-flex items-center gap-1.5 disabled:opacity-45 active:translate-y-[3px] transition-transform" style={{ background: "var(--color-info)", boxShadow: "0 4px 0 color-mix(in srgb, var(--color-info) 70%, black)" }}><Gem size={20} />{it.cost}</button>
      </li>))}</ul>
    {msg && <p role="status" className="text-center font-black text-muted">{msg}</p>}
  </div>);
}
