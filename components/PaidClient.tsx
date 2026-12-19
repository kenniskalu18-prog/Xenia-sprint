"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Gem } from "@/components/Currency";
import { Icon } from "@/components/Icons";

type S = { status: string; gems?: number };
export function PaidClient({ reference }: { reference: string }) {
  const [s, setS] = useState<S>({ status: "pending" }); const [tries, setTries] = useState(0);
  useEffect(() => {
    if (!reference) return; let stop = false; let n = 0;
    const go = async () => {
      n++; setTries(n);
      const r = await fetch(`/api/pay/status?ref=${encodeURIComponent(reference)}`, { cache: "no-store" }).then((x) => x.json()).catch(() => null) as S | null;
      if (stop) return; if (r) setS(r);
      if (r?.status === "completed") { window.dispatchEvent(new Event("xs-wallet")); return; }
      if (!r || r.status === "pending") if (n < 45) setTimeout(go, 2000);
    };
    go(); return () => { stop = true; };
  }, [reference]);
  const waiting = s.status === "pending" && tries < 45; const done = s.status === "completed";
  return (<div className="max-w-md mx-auto grid justify-items-center gap-4 text-center pt-16">
    {done ? <><span className="grid size-24 place-items-center rounded-full" style={{ background: "color-mix(in srgb, var(--color-ok) 18%, var(--color-paper))", color: "var(--color-ok)" }}><Icon name="check" size={52} /></span>
      <h1 className="text-3xl">Payment received</h1><p className="inline-flex items-center gap-2 text-xl font-black"><Gem size={30} />+{s.gems} diamonds</p></>
    : waiting ? <><span className="size-16 rounded-full border-4 border-line border-t-[var(--color-info)] animate-spin" aria-hidden /><h1 className="text-2xl">Checking your payment...</h1><p className="font-semibold text-muted">This takes a few seconds. You can stay on this page.</p></>
    : s.status === "failed" ? <><h1 className="text-2xl">Payment did not go through</h1><p className="font-semibold text-muted">You were not charged diamonds. Try again with another card.</p></>
    : s.status === "expired" || s.status === "abandoned" ? <><h1 className="text-2xl">This payment was not completed</h1><p className="font-semibold text-muted">Nothing was charged. Start a new purchase from the shop.</p></>
    : <><h1 className="text-2xl">Still waiting for the bank</h1><p className="font-semibold text-muted">If money left your account, the diamonds arrive on their own within a few minutes. Check the shop again later.</p></>}
    <Link href="/shop" className="rounded-2xl px-6 min-h-12 grid place-items-center font-black text-white" style={{ background: "var(--color-info)", boxShadow: "0 4px 0 color-mix(in srgb, var(--color-info) 70%, black)" }}>Back to shop</Link>
  </div>);
}
