"use client";
import Link from "next/link";
import { createPortal } from "react-dom";
import { useEffect, useState, type ReactNode } from "react";
import { Gem, Gold } from "@/components/Currency";
import { Icon } from "@/components/Icons";

/** "Are you sure?" sheet for anything that costs diamonds or coins. If the player cannot afford it, it offers the shop instead. */
export function ConfirmPay({ title, body, cost, currency, have, busy, preview, confirmLabel = "Confirm", onConfirm, onCancel }: {
  title: string; body?: string; cost: number; currency: "gems" | "gold"; have: number | null; busy?: boolean; preview?: ReactNode; confirmLabel?: string; onConfirm: () => void; onCancel: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); const o = document.body.style.overflow; document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = o; }; }, []);
  if (!mounted) return null;
  const Cur = currency === "gems" ? Gem : Gold; const poor = have !== null && have < cost;
  const name = currency === "gems" ? "diamonds" : "coins";
  return createPortal(<div className="confirm-back" role="dialog" aria-modal="true" aria-label={title} onClick={onCancel}>
    <div className="confirm-sheet" onClick={(e) => e.stopPropagation()}>
      {preview}
      <h2 className="text-2xl">{title}</h2>
      {body && <p className="font-semibold text-muted">{body}</p>}
      <p className="inline-flex items-center gap-2 text-2xl font-black"><Cur size={30} />{cost}</p>
      <p className="text-sm font-bold text-muted">You have {have ?? "..."} {name}</p>
      {poor ? <>
        <p className="font-black" style={{ color: "var(--color-bad)" }}>You do not have enough {name}.</p>
        <Link href={currency === "gems" ? "/shop#diamonds" : "/shop#coins"} onClick={onCancel} className="w-full rounded-2xl min-h-14 grid place-items-center font-black text-white" style={{ background: "var(--color-info)", boxShadow: "0 4px 0 color-mix(in srgb, var(--color-info) 70%, black)" }}>{currency === "gems" ? "Buy diamonds" : "Get coins"}</Link>
      </> : <button type="button" disabled={busy} onClick={onConfirm} className="w-full rounded-2xl min-h-14 inline-flex items-center justify-center gap-2 font-black text-white disabled:opacity-50 active:translate-y-[3px] transition-transform" style={{ background: "var(--color-ok)", boxShadow: "0 4px 0 color-mix(in srgb, var(--color-ok) 70%, black)" }}><Icon name="check" size={22} />{busy ? "..." : confirmLabel}</button>}
      <button type="button" onClick={onCancel} className="w-full rounded-2xl min-h-12 font-black text-muted">Not now</button>
    </div>
  </div>, document.body);
}
