"use client";
import { useEffect, useRef } from "react";

/** Horizontal snap-scrolling row. Centres the child marked data-active on mount / when `focusKey` changes. */
export function Carousel({ children, focusKey, label }: { children: React.ReactNode; focusKey?: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>("[data-active='true']");
    const row = ref.current;
    if (el && row) row.scrollTo({ left: el.offsetLeft - (row.clientWidth - el.clientWidth) / 2, behavior: "smooth" });
  }, [focusKey]);
  return <div ref={ref} className="snap-row" role="region" aria-label={label} tabIndex={0}>{children}</div>;
}
