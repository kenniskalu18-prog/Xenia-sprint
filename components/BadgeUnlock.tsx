"use client";
import { useEffect, useState } from "react";
import { BadgeArt, badgeTier } from "@/components/BadgeArt";
import { Bee } from "@/components/Bee";

export type NewBadge = { code: string; name: string; description: string };
const TIER: Record<string, string> = { bronze: "Bronze", silver: "Silver", gold: "Gold", ember: "Fire", ruby: "Ruby", sapphire: "Sapphire", amethyst: "Amethyst", emerald: "Emerald", obsidian: "Legend" };

/** Full-screen celebration when one or more badges are unlocked. Shows them one at a time. */
export function BadgeUnlock({ badges, onDone }: { badges: NewBadge[]; onDone: () => void }) {
  const [i, setI] = useState(0);
  const b = badges[i];
  useEffect(() => {
    if (!b) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onDone(); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [b, onDone]);
  if (!b) return null;
  const last = i === badges.length - 1;
  const sparks = Array.from({ length: 22 }, (_, k) => k);
  return (
    <div className="bu" role="dialog" aria-modal="true" aria-label={`Badge unlocked: ${b.name}`}>
      <div className="bu-rays" aria-hidden />
      <div className="bu-card" key={b.code}>
        <div className="bu-top">Badge unlocked!</div>
        <div className="bu-stage">
          {sparks.map((k) => <span key={k} className="bu-spark" aria-hidden style={{ ["--a" as string]: `${(k / sparks.length) * 360}deg`, ["--r" as string]: `${96 + (k % 4) * 22}px`, ["--dl" as string]: `${(k % 6) * 0.06 + 0.35}s`, ["--s" as string]: `${6 + (k % 3) * 3}px` }} />)}
          <div className="bu-ring" aria-hidden />
          <div className="bu-badge"><BadgeArt code={b.code} earned size={168} /></div>
        </div>
        <h2 className="bu-name">{b.name}</h2>
        <p className="bu-desc">{b.description}</p>
        <span className="bu-tier">{TIER[badgeTier(b.code)]} badge</span>
        <div className="bu-bee"><Bee pose="celebrate" size={88} /></div>
        <button className="btn btn-gold w-full" autoFocus onClick={() => (last ? onDone() : setI(i + 1))}>{last ? "Awesome!" : `Next badge (${i + 1}/${badges.length})`}</button>
      </div>
    </div>);
}
