"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Mascot, type CharName } from "@/components/Mascot";

type Item = { c: CharName; t: string; b: string; href: string; tone: string };
/** One suggestion card that changes every few seconds. */
export function PromoRotator({ items }: { items: Item[] }) {
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((n) => (n + 1) % items.length), 5000); return () => clearInterval(t); }, [items.length]);
  const p = items[i];
  return (<div aria-live="off">
    <Link key={i} href={p.href} className="promo-fade flex items-center gap-3 rounded-3xl p-4" style={{ background: `color-mix(in srgb, var(${p.tone}) 18%, var(--color-paper))`, border: `2px solid color-mix(in srgb, var(${p.tone}) 45%, var(--color-line))` }}>
      <span className="min-w-0 flex-1"><span className="block font-black text-[17px] leading-tight">{p.t}</span><span className="block text-sm font-semibold text-muted mt-1">{p.b}</span>
        <span className="mt-2 inline-block rounded-xl bg-paper px-3 py-1.5 text-xs font-black uppercase tracking-wide" style={{ color: `var(${p.tone})` }}>Check it out</span></span>
      <Mascot name={p.c} size={72} /></Link>
    <div className="flex justify-center gap-1.5 pt-2" aria-hidden>{items.map((_, k) => <i key={k} className="size-1.5 rounded-full" style={{ background: k === i ? "var(--color-ink)" : "var(--color-line)" }} />)}</div>
  </div>);
}
