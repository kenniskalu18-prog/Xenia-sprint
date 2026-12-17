"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";

export type Rec = { id: string; title: string; channel: string | null; tag: string };

/** Related videos, laid out like a video site: a full-width picture with the title underneath, more loading as you scroll. Choosing one swaps it in for the video being watched. */
export function VideoRecs({ items, back }: { items: Rec[]; back: string }) {
  const [n, setN] = useState(10);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = end.current; if (!el) return;
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) setN((x) => Math.min(items.length, x + 10)); }, { rootMargin: "600px" });
    io.observe(el); return () => io.disconnect();
  }, [items.length]);
  return (<div className="space-y-5 md:space-y-3">
    {items.slice(0, n).map((x) => (
      <Link key={x.id} replace href={`/view?k=video&id=${x.id}&b=${encodeURIComponent(back)}`} className="block md:flex md:gap-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`https://i.ytimg.com/vi/${x.id}/hqdefault.jpg`} alt="" loading="lazy" className="w-[calc(100%+2rem)] -mx-4 max-w-none aspect-video object-cover bg-neutral-200 md:mx-0 md:w-40 md:max-w-40 md:shrink-0 md:rounded-lg" />
        <div className="flex gap-3 pt-2.5 md:pt-0 md:block min-w-0">
          <span className="md:hidden grid place-items-center size-9 shrink-0 rounded-full bg-neutral-200 text-sm font-black text-neutral-600">{(x.channel ?? x.tag).slice(0, 1).toUpperCase()}</span>
          <div className="min-w-0"><div className="font-semibold text-[15px] leading-snug line-clamp-2">{x.title}</div><div className="text-xs text-neutral-500 mt-0.5">{[x.channel, x.tag].filter(Boolean).join(" · ")}</div></div>
        </div>
      </Link>))}
    <div ref={end} aria-hidden className="h-px" />
  </div>);
}
