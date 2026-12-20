"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Gem, Gold } from "@/components/Currency";
import { sfx } from "@/lib/sfx";

// The next time the hint shows is kept outside the component, so moving between screens does not restart the wait.
let nextAt = 0;
const gap = () => (45 + Math.random() * 90) * 1000;   // 45 to 135 seconds apart, never the same twice

/** Diamond and coin overlapped as one badge. Now and then (at varied, spaced times) they jingle and a small "Shop" tag drops down. */
export function ShopBadge() {
  const el = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (!nextAt) nextAt = Date.now() + 15000 + Math.random() * 25000;
    let off: ReturnType<typeof setTimeout>, t: ReturnType<typeof setTimeout>;
    const tick = () => {
      if (Date.now() >= nextAt) {
        el.current?.classList.add("shop-on"); try { sfx.pop(); } catch { /* sound optional */ }
        off = setTimeout(() => el.current?.classList.remove("shop-on"), 4600);
        nextAt = Date.now() + gap();
      }
      t = setTimeout(tick, 2000);
    };
    tick();
    return () => { clearTimeout(t); clearTimeout(off); };
  }, []);
  return (<Link ref={el} href="/shop" aria-label="Shop: buy diamonds and coins" className="shop-badge absolute -right-3 -top-2.5 z-10 flex items-center">
    <span className="shop-gem"><Gem size={17} /></span><span className="shop-coin -ml-2 mt-1"><Gold size={15} /></span>
    <span aria-hidden className="shop-tag">Shop</span>
  </Link>);
}
