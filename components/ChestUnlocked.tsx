"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Chest } from "@/components/Chest";
import { Gem, Gold } from "@/components/Currency";
import { sfx } from "@/lib/sfx";

type Kind = "early" | "owl";
const INFO: Record<Kind, { title: string; tier: "rare" | "epic"; when: string }> = {
  early: { title: "Early bird chest", tier: "rare", when: "You finished a lesson before noon." },
  owl: { title: "Night owl chest", tier: "epic", when: "You finished a lesson in the evening." },
};
const REWARD = { gems: 5, gold: 25 };
export function ChestScreen({ kind, step, busy, onOpen, onClose }: { kind: Kind; step: "ready" | "opening" | "won"; busy: boolean; onOpen: () => void; onClose: () => void }) {
  const info = INFO[kind];
  return (<div className="fixed inset-0 z-[89] bg-paper flex flex-col" role="dialog" aria-modal="true" aria-label={info.title}>
    <div className="flex-1 flex flex-col items-center justify-center gap-5 px-6 text-center">
      <p className="text-sm font-black uppercase tracking-widest text-muted">{step === "won" ? "Reward" : "New chest"}</p>
      <h1 className="text-3xl">{step === "won" ? "You got" : `${info.title} unlocked`}</h1>
      <div className={step === "opening" ? "cu-shake" : step === "won" ? "cu-pop" : "cu-hop"}><Chest tier={info.tier} open size={step === "won" ? 150 : 190} /></div>
      {step === "won"
        ? <div className="flex gap-4 cu-rise">
            <span className="inline-flex items-center gap-2 rounded-2xl border-2 border-line px-5 py-3 text-2xl font-black"><Gem size={34} />+{REWARD.gems}</span>
            <span className="inline-flex items-center gap-2 rounded-2xl border-2 border-gold bg-gold-soft px-5 py-3 text-2xl font-black text-gold-deep"><Gold size={34} />+{REWARD.gold}</span></div>
        : <p className="font-bold text-muted max-w-xs">{info.when} Open it to claim {REWARD.gems} diamonds and {REWARD.gold} coins.</p>}
    </div>
    <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] max-w-2xl w-full mx-auto grid gap-2">
      {step === "won"
        ? <button type="button" className="btn btn-theme w-full !min-h-14 !text-base" onClick={() => onClose()}>CONTINUE</button>
        : <><button type="button" disabled={busy} className="btn btn-theme w-full !min-h-14 !text-base" onClick={onOpen}>{busy ? "OPENING" : "CLAIM REWARD"}</button>
          <button type="button" disabled={busy} className="btn w-full" onClick={() => onClose()}>Later</button></>}
    </div>
  </div>);
}


/** Shows on any page the moment an Early bird or Night owl chest unlocks, then reveals the prize when opened. */
export function ChestUnlocked() {
  const [kind, setKind] = useState<Kind | null>(null);
  const [step, setStep] = useState<"ready" | "opening" | "won">("ready");
  const [busy, setBusy] = useState(false);
  const seen = useRef<Set<string>>(new Set());
  const path = usePathname();
  const check = useCallback(async () => {
    if (kind) return;
    const { data } = await supabaseBrowser().rpc("my_wallet");
    const w = data as { early?: string; owl?: string } | null;
    const day = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });
    for (const k of ["early", "owl"] as Kind[]) {
      if (w?.[k] === "ready" && !seen.current.has(k + day)) { seen.current.add(k + day); setKind(k); setStep("ready"); sfx.fanfare(); return; }
    }
  }, [kind]);
  useEffect(() => { const t = setTimeout(() => void check(), 2500); return () => clearTimeout(t); }, [path, check]);
  useEffect(() => { const i = setInterval(() => { if (document.visibilityState === "visible") void check(); }, 60000); return () => clearInterval(i); }, [check]);
  useEffect(() => { const f = () => void check(); window.addEventListener("xs-lesson-done", f); return () => window.removeEventListener("xs-lesson-done", f); }, [check]);
  if (!kind || typeof document === "undefined") return null;
  const open = async () => {
    setBusy(true); setStep("opening"); sfx.fanfare();
    const [{ data }] = await Promise.all([supabaseBrowser().rpc("claim_chest", { p_kind: kind }), new Promise((r) => setTimeout(r, 1100))]);
    setBusy(false);
    if ((data as { ok?: boolean } | null)?.ok) { setStep("won"); sfx.correct(); window.dispatchEvent(new Event("xs-wallet")); } else setKind(null);
  };
  return createPortal(<ChestScreen kind={kind} step={step} busy={busy} onOpen={open} onClose={() => setKind(null)} />, document.body);
}
