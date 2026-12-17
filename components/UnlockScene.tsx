"use client";
import Link from "next/link";
import { useEffect } from "react";
import { Bee } from "@/components/Bee";
import { sfx } from "@/lib/sfx";

/** Full-screen "next level unlocked" moment: a padlock pops open in a burst of gold. */
export function UnlockScene({ title, href, backHref, onBack, image, text, label }: { title: string; href: string; backHref: string; onBack?: () => void; image?: string | null; text?: string; label?: string }) {
  useEffect(() => { const t = setTimeout(() => sfx.badge(), 650); return () => clearTimeout(t); }, []);
  const sparks = Array.from({ length: 20 }, (_, k) => k);
  return (
    <div className="bu" role="dialog" aria-modal="true" aria-label={`Next level unlocked: ${title}`}>
      <div className="bu-rays" aria-hidden />
      <div className="bu-card">
        <div className="bu-top">Next level unlocked!</div>
        <div className="bu-stage">
          {sparks.map((k) => <span key={k} className="bu-spark ul-spark" aria-hidden style={{ ["--a" as string]: `${(k / sparks.length) * 360}deg`, ["--r" as string]: `${90 + (k % 4) * 22}px`, ["--dl" as string]: `${(k % 6) * 0.06 + 0.75}s`, ["--s" as string]: `${6 + (k % 3) * 3}px` }} />)}
          <div className="bu-ring ul-ring" aria-hidden />
          <svg className="ul-lock" width="150" height="170" viewBox="0 0 150 170" aria-hidden>
            <g className="ul-shackle"><path d="M42 78 V52 a33 33 0 0 1 66 0 V78" fill="none" stroke="#B8860B" strokeWidth="15" strokeLinecap="round" /></g>
            <rect x="22" y="76" width="106" height="82" rx="20" fill="#F5C518" stroke="#B8860B" strokeWidth="6" />
            <rect x="30" y="82" width="90" height="26" rx="13" fill="#fff" opacity=".35" />
            <circle cx="75" cy="112" r="11" fill="#7A5A00" /><rect x="70" y="112" width="10" height="26" rx="5" fill="#7A5A00" />
          </svg>
        </div>
        {image && (/* eslint-disable-next-line @next/next/no-img-element */ <img src={`/media/${image}`} alt="" className="mx-auto max-h-40 w-full object-contain rounded-2xl bg-white/90 p-2 mb-2" />)}
        {label && <p className="bu-desc text-xs font-black uppercase tracking-widest">{label}</p>}
        <p className="bu-desc font-black text-lg">{title}</p>
        {text && <p className="bu-desc">{text}</p>}
        <p className="bu-desc">You cleared the last one, so this lesson is open now.</p>
        <div className="bu-bee"><Bee pose="sprint" size={96} /></div>
        <Link href={href} className="btn btn-gold w-full" autoFocus>Start this lesson</Link>
        <Link href={backHref} onClick={onBack} className="btn w-full mt-2">Back to the map</Link>
      </div>
    </div>);
}
