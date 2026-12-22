"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Avatar } from "@/components/Avatar";
import { Gem, Gold } from "@/components/Currency";

export type Winner = { place: number; name: string; avatar: string | null; xp: number; days: number; coins: number; gems: number; is_me: boolean; school?: string | null; reward?: "days" | "discount" | "box"; naira?: number | null };
export type Winners = { month: string; rows: Winner[]; seen?: boolean; fresh?: boolean; preview?: boolean };
const METAL = [["#FFE58A", "#F5B800", "#B98300"], ["#EEF1F6", "#B8C2CF", "#7C8896"], ["#FFD2A8", "#E08A3C", "#A55A1C"]];
const PLACE = ["first", "second", "third"];
export const prizeText = (w: { reward?: string; days: number; naira?: number | null }) => w.reward === "box" ? "Mystery box" : w.reward === "discount" ? `A month for N${w.naira}` : `${w.days} days free`;
const CONFETTI = Array.from({ length: 28 }, (_, i) => ({ left: (i * 37) % 100, delay: (i % 9) * 0.35, dur: 3 + (i % 5) * 0.5, c: ["#FFC800", "#58CC02", "#1CB0F6", "#FF4B91", "#A560FF"][i % 5] }));

/** The month's top three on a podium, with what each one won. */
export function WinnersView({ data, onDone, done = "CONTINUE" }: { data: Winners; onDone?: () => void; done?: string }) {
  const month = new Date(data.month + "T12:00:00Z").toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
  const me = data.rows.find((r) => r.is_me);
  const [box, setBox] = useState<{ reward: string; days: number; naira: number | null } | null>(null);
  const [opening, setOpening] = useState(false);
  const open = async () => { setOpening(true); const { data: d } = await supabaseBrowser().rpc("open_prize_box", { p_month: data.month }); setBox(d as typeof box); setOpening(false); };
  const order = [2, 1, 3].map((p) => data.rows.find((r) => r.place === p)).filter(Boolean) as Winner[];
  return (<div className="relative mx-auto w-full max-w-md space-y-4 overflow-hidden pb-2 text-center">
    <style>{`@keyframes xs-fall{from{transform:translateY(-40px) rotate(0)}to{transform:translateY(105vh) rotate(540deg)}}@media (prefers-reduced-motion:reduce){.xs-confetti{display:none}}`}</style>
    <div className="xs-confetti pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>{CONFETTI.map((c, i) => <span key={i} className="absolute top-0 block h-3 w-2 rounded-sm" style={{ left: `${c.left}%`, background: c.c, animation: `xs-fall ${c.dur}s linear ${c.delay}s infinite` }} />)}</div>
    <div><div className="text-xs font-black uppercase tracking-widest text-muted">{data.preview ? `Preview · ${month}` : month}</div><h1 className="text-3xl font-black">{me ? `Congratulations, you came ${PLACE[me.place - 1]}` : "Top 3 of the month"}</h1></div>
    <div className="flex items-end justify-center gap-2 pt-4">{order.map((w) => { const [a, b, c] = METAL[w.place - 1]; const first = w.place === 1; return (
      <div key={w.place} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
        <span className="flex rounded-full p-1.5 leading-none" style={{ background: `linear-gradient(160deg,${a},${b})`, boxShadow: `0 4px 0 ${c}` }}><Avatar avatar={w.avatar} name={w.name} size={first ? 86 : 66} plain /></span>
        <span className="w-full truncate text-sm font-black">{w.is_me ? "You" : w.name}</span><span className="text-xs font-bold text-muted">{w.xp.toLocaleString("en-US")} XP</span>{w.school && <span className="line-clamp-2 text-[11px] font-bold leading-tight text-muted">{w.school}</span>}
        <span className="grid w-full place-items-center rounded-t-2xl text-4xl font-black text-white" style={{ height: first ? 112 : w.place === 2 ? 82 : 62, background: `linear-gradient(180deg,${b},${c})` }}>{w.place}</span>
      </div>); })}</div>
    <ul className="space-y-2 text-left">{data.rows.map((w) => (<li key={w.place} className="flex items-center gap-3 rounded-2xl border-2 border-b-4 bg-paper p-3" style={{ borderColor: METAL[w.place - 1][1] }}>
      <span className="grid size-9 shrink-0 place-items-center rounded-full font-black text-white" style={{ background: METAL[w.place - 1][2] }}>{w.place}</span>
      <span className="min-w-0 flex-1"><span className="block truncate font-black">{w.is_me ? "You" : w.name}</span><span className="block text-xs font-bold text-muted">{prizeText(w.is_me && box ? { ...w, reward: box.reward, naira: box.naira } : w)}</span></span>
      <span className="inline-flex items-center gap-1 text-sm font-black"><Gold size={20} />{w.coins}</span><span className="inline-flex items-center gap-1 text-sm font-black"><Gem size={20} />{w.gems}</span></li>))}</ul>
    {me && me.reward === "box" && !data.preview && !box && <button type="button" onClick={open} disabled={opening} className="btn relative w-full border-gold bg-gold-soft">{opening ? "OPENING..." : "OPEN YOUR MYSTERY BOX"}</button>}
    {box && <p role="status" className="rounded-2xl border-2 border-gold bg-gold-soft p-3 text-lg font-black">{box.reward === "discount" ? `You got a month of Bronze for N${box.naira}. It is waiting on the Plans page.` : `You got ${box.days} days free. They are already on your account.`}</p>}
    <p className="text-sm font-bold text-muted">{data.preview ? "This is only a preview. No prizes have been added." : me ? "Your prizes have been added to your account." : "Finish in the top 3 this month to win these."} Cash awards may be added soon.</p>
    {onDone && <button type="button" onClick={onDone} className="btn btn-theme relative w-full">{done}</button>}
  </div>);
}

/** Shows last month's winners to everyone the first time they open the app after the draw. */
export function WinnersGate() {
  const [data, setData] = useState<Winners | null>(null); const path = usePathname() ?? "";
  useEffect(() => { supabaseBrowser().rpc("month_winners").then(({ data: d }) => { const w = d as Winners | null; if (w?.rows?.length && w.fresh && !w.seen) setData(w); }); }, []);
  if (!data || path.startsWith("/winners")) return null;
  const close = () => { supabaseBrowser().rpc("month_winners_ack", { p_month: data.month }).then(() => {}); setData(null); };
  return (<div className="fixed inset-0 z-[90] overflow-y-auto bg-paper p-5 pt-[calc(env(safe-area-inset-top)+1.25rem)] text-ink" role="dialog" aria-modal="true" aria-label="This month's winners"><WinnersView data={data} onDone={close} /></div>);
}
