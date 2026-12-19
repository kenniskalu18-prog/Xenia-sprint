"use client";
import { useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/Icons";
import { Wordmark } from "@/components/Brand";

/** Share button for the streak page: a card with your streak, shared as text and link. */
export function StreakShare({ streak, username }: { streak: number; username: string }) {
  const [open, setOpen] = useState(false); const [copied, setCopied] = useState(false);
  const text = `I am on a ${streak} day streak on Xenia Sprint.`;
  const share = async () => {
    const url = window.location.origin;
    try { if (navigator.share) { await navigator.share({ title: "Xenia Sprint", text, url }); return; } } catch { return; }
    try { await navigator.clipboard.writeText(`${text} ${url}`); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* ignore */ }
  };
  return (<>
    <button type="button" aria-label="Share your streak" onClick={() => setOpen(true)} className="text-info"><Icon name="share" size={24} /></button>
    {open && createPortal(<div className="hearts-sheet" role="dialog" aria-modal="true" aria-label="Share your streak" onClick={() => setOpen(false)}>
      <div onClick={(e) => e.stopPropagation()} className="text-center space-y-3">
        <div className="mx-auto w-[260px] rounded-3xl bg-white p-6 shadow-xl space-y-2" style={{ color: "#111" }}>
          <div className="grid place-items-center"><Wordmark height={30} /></div>
          <div className="grid place-items-center py-2" style={{ color: "#FF9600" }}><Icon name="fire" size={110} /></div>
          <div className="text-7xl font-black leading-none" style={{ color: "#FF9600" }}>{streak}</div>
          <div className="text-xl font-black" style={{ color: "#FF9600" }}>day streak</div>
          <div className="flex justify-between text-xs font-bold pt-3" style={{ color: "#777" }}><span>{username}</span><span>{new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span></div>
        </div>
        <div className="flex gap-2"><button className="btn flex-1" onClick={share} aria-label="Share"><Icon name="share" size={22} /></button><button className="btn flex-1" onClick={() => setOpen(false)} aria-label="Close"><Icon name="close" size={22} /></button></div>
        {copied && <p className="text-sm font-bold text-muted">Copied</p>}
      </div></div>, document.body)}
  </>);
}
