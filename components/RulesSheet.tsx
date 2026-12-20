"use client";
import { useState } from "react";
import { createPortal } from "react-dom";
import { GamePreview } from "@/components/GamePreview";
import { gameOf, howOf } from "@/lib/lobbyGames";

const KEY = "xs-rules-off";
export const rulesOff = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } };

/** How to play, with the game's picture. A tick box lets people stop it opening by itself; the "?" button always brings it back. */
export function RulesSheet({ game, onClose, onDismiss, cta = "Got it" }: { game: string; onClose: () => void; onDismiss?: () => void; cta?: string }) {
  const [never, setNever] = useState(false);
  const go = () => { try { if (never) localStorage.setItem(KEY, "1"); } catch { /* ignore */ } onClose(); };
  const g = gameOf(game);
  if (typeof document === "undefined") return null;
  return createPortal(<div className="fixed inset-0 z-[90] grid items-end" style={{ background: "rgba(0,0,0,.55)" }} onClick={onDismiss ?? onClose} role="presentation">
    <div role="dialog" aria-modal="true" aria-label="How to play" onClick={(e) => e.stopPropagation()} style={{ background: "var(--color-paper)", color: "var(--color-ink)", borderRadius: "28px 28px 0 0", width: "100%", maxWidth: 520, margin: "0 auto", padding: "16px 20px calc(20px + env(safe-area-inset-bottom, 0px))", animation: "sheetup .22s ease-out", maxHeight: "90dvh", overflowY: "auto" }}>
      <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" />
      <div className="flex items-center gap-4">
        <span className="block size-24 shrink-0 overflow-hidden rounded-2xl"><GamePreview id={game} className="h-full w-full" /></span>
        <div className="min-w-0"><p className="text-xs font-black uppercase tracking-wide text-muted">How to play</p><h3 className="text-2xl font-black leading-tight">{g.name}</h3><p className="text-sm font-bold text-muted leading-snug">{g.rule}</p></div>
      </div>
      <ol className="mt-4 space-y-2.5">{howOf(game).map((t, i) => (<li key={i} className="flex gap-3"><span className="grid size-6 shrink-0 place-items-center rounded-full text-xs font-black text-white" style={{ background: "var(--color-info)" }}>{i + 1}</span><span className="font-semibold leading-snug">{t}</span></li>))}</ol>
      <label className="mt-4 flex items-center gap-3 font-bold text-sm"><input type="checkbox" checked={never} onChange={(e) => setNever(e.target.checked)} className="size-5" />Never show this again (the ? button still opens it)</label>
      <button type="button" onClick={go} className="btn btn-theme mt-4 w-full !min-h-14 !text-base">{cta}</button>
    </div></div>, document.body);
}
