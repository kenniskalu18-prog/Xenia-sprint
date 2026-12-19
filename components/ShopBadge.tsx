"use client";
import Link from "next/link";
import { Gem, Gold } from "@/components/Currency";

/** Diamond and coin overlapped as one badge. Every few seconds they jingle, and a small "Shop" tag drops down so people know where to buy. */
export function ShopBadge() {
  return (<Link href="/shop" aria-label="Shop: buy diamonds and coins" className="shop-badge absolute -right-3 -top-2.5 z-10 flex items-center">
    <span className="shop-gem"><Gem size={17} /></span><span className="shop-coin -ml-2 mt-1"><Gold size={15} /></span>
    <span aria-hidden className="shop-tag">Shop</span>
  </Link>);
}
