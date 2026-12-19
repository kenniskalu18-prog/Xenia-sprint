"use client";
import { useState } from "react";
import { createPortal } from "react-dom";
import { Mascot, CHAR_NAMES, type CharName } from "@/components/Mascot";
import { Avatar } from "@/components/Avatar";
import { supabaseBrowser } from "@/lib/supabase/client";

const I = (children: React.ReactNode) => <svg viewBox="0 0 32 32" width="100%" height="100%" aria-hidden>{children}</svg>;
export const STATUS_ICONS: Record<string, { label: string; art: React.ReactNode }> = {
  trophy: { label: "Trophy", art: I(<><path d="M9 5h14v8a7 7 0 0 1-14 0z" fill="#FFC800" /><path d="M9 7H4c0 5 2 7 5 7M23 7h5c0 5-2 7-5 7" fill="none" stroke="#E0A800" strokeWidth="2.2" /><rect x="14" y="19" width="4" height="5" fill="#E0A800" /><rect x="10" y="24" width="12" height="3.5" rx="1.5" fill="#B98300" /></>) },
  flame: { label: "On fire", art: I(<><path d="M16 3c1 5 8 8 8 16a8 8 0 0 1-16 0c0-4 2-6 3-8 1 3 2 3 3 3-1-4-1-7 2-11z" fill="#FF8A1F" /><path d="M16 15c1 3 4 4 4 8a4 4 0 0 1-8 0c0-3 3-4 4-8z" fill="#FFD84D" /></>) },
  hundred: { label: "100", art: I(<><text x="16" y="21" textAnchor="middle" fontSize="13" fontWeight="900" fill="#EF4B5A" fontFamily="system-ui">100</text><path d="M5 25h22" stroke="#EF4B5A" strokeWidth="2.4" strokeLinecap="round" /></>) },
  star: { label: "Star", art: I(<path d="m16 3 3.9 8 8.8 1.2-6.4 6.1 1.6 8.7L16 22.8 8.1 27l1.6-8.7L3.3 12.2l8.8-1.2z" fill="#FFC800" stroke="#E0A800" strokeWidth="1.4" strokeLinejoin="round" />) },
  bolt: { label: "Fast", art: I(<path d="M18 2 6 18h8l-2 12 12-17h-8z" fill="#1CB0F6" />) },
  book: { label: "Studying", art: I(<><path d="M4 7c4-2 8-2 12 1v18c-4-3-8-3-12-1z" fill="#2F6BFF" /><path d="M28 7c-4-2-8-2-12 1v18c4-3 8-3 12-1z" fill="#6E9BFF" /></>) },
  heart: { label: "Love", art: I(<path d="M16 28S4 20 4 11a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 9-12 17-12 17z" fill="#EF4B5A" />) },
  crown: { label: "Crown", art: I(<><path d="m3 24 2-14 7 6 4-10 4 10 7-6 2 14z" fill="#FFC800" /><rect x="3" y="24" width="26" height="4" rx="1.5" fill="#E0A800" /></>) },
  target: { label: "Focused", art: I(<><circle cx="16" cy="16" r="12" fill="#EF4B5A" /><circle cx="16" cy="16" r="8" fill="#fff" /><circle cx="16" cy="16" r="4.5" fill="#EF4B5A" /></>) },
  moon: { label: "Night owl", art: I(<path d="M26 19A11 11 0 1 1 13 6a9 9 0 0 0 13 13z" fill="#8B5CF6" />) },
  smile: { label: "Happy", art: I(<><circle cx="16" cy="16" r="13" fill="#FFC800" /><circle cx="11.5" cy="13" r="1.9" fill="#4B3A00" /><circle cx="20.5" cy="13" r="1.9" fill="#4B3A00" /><path d="M10 19c2 4 10 4 12 0" fill="none" stroke="#4B3A00" strokeWidth="2.2" strokeLinecap="round" /></>) },
  sleepy: { label: "Tired", art: I(<><circle cx="16" cy="16" r="13" fill="#9AA7B8" /><path d="M9 14h5M18 14h5" stroke="#3B4656" strokeWidth="2.2" strokeLinecap="round" /><path d="M12 22h8" stroke="#3B4656" strokeWidth="2.2" strokeLinecap="round" /></>) },
};
const CHARS: CharName[] = ["blitz", "heartley", "neura", "femo", "mito", "flexo", "helix", "cranio", "lungo", "stetho"];

/** The small mood or status picture beside a profile picture: an icon, or one of the characters. */
export function StatusArt({ status, size }: { status: string; size: number }) {
  if (status.startsWith("c:") && (CHAR_NAMES as string[]).includes(status.slice(2))) return <Mascot name={status.slice(2) as CharName} size={size} label="" still />;
  if (status.startsWith("i:") && STATUS_ICONS[status.slice(2)]) return <span style={{ width: size, height: size, display: "block" }}>{STATUS_ICONS[status.slice(2)].art}</span>;
  return null;
}
export function StatusChip({ status, size }: { status?: string | null; size: number }) {
  if (!status) return null;
  const d = Math.round(size * 0.46);
  return <span className="absolute grid place-items-center rounded-full overflow-hidden" aria-hidden style={{ width: d, height: d, right: -d * 0.12, bottom: -d * 0.12, background: "var(--color-paper)", border: "2px solid var(--color-line)", padding: d * 0.1 }}><StatusArt status={status} size={d * 0.8} /></span>;
}
export function StatusAvatar({ avatar, name, status, size, mine }: { avatar?: string | null; name: string; status?: string | null; size: number; mine?: boolean }) {
  const d = Math.round(size * 0.46);
  return <span className="relative inline-block shrink-0" style={{ width: size, height: size }}><Avatar avatar={avatar} name={name} size={size} plain />
    {status ? <StatusChip status={status} size={size} /> : mine ? <span className="absolute grid place-items-center rounded-full text-muted font-black" aria-hidden style={{ width: d, height: d, right: -d * 0.12, bottom: -d * 0.12, border: "2px dashed var(--color-muted)", background: "var(--color-paper)", fontSize: d * 0.62, lineHeight: 1 }}>+</span> : null}</span>;
}

/** Your own picture with the status badge: tap to add or change it. Nothing shows for other people until they set one. */
export function MyBadge({ avatar, name, initial, size = 120 }: { avatar: string | null; name: string; initial: string | null; size?: number }) {
  const [st, setSt] = useState<string | null>(initial); const [open, setOpen] = useState(false);
  return (<><button type="button" onClick={() => setOpen(true)} aria-label="Set your status" className="rounded-full active:scale-95 transition-transform"><StatusAvatar avatar={avatar} name={name} status={st} size={size} mine /></button>
    {open && <StatusSheet avatar={avatar} name={name} current={st} onClose={() => setOpen(false)} onSaved={setSt} />}</>);
}

/** Bottom sheet to choose or clear your status. */
export function StatusSheet({ avatar, name, current, onClose, onSaved }: { avatar: string | null; name: string; current: string | null; onClose: () => void; onSaved: (s: string | null) => void }) {
  const [sel, setSel] = useState<string | null>(current); const [busy, setBusy] = useState(false);
  const save = async (v: string | null) => { setBusy(true); await supabaseBrowser().rpc("set_status", { p_status: v ?? "" }); setBusy(false); onSaved(v); onClose(); };
  const opt = (k: string, label: string, el: React.ReactNode) => (
    <button key={k} type="button" aria-label={label} aria-pressed={sel === k} onClick={() => setSel(k)} className="size-16 rounded-2xl grid place-items-center p-2 active:scale-95 transition-transform" style={{ background: "var(--color-snow)", border: `2px solid ${sel === k ? "var(--color-info)" : "var(--color-line)"}` }}>{el}</button>);
  return createPortal(<div className="fixed inset-0 z-[95] flex flex-col justify-end" role="dialog" aria-modal="true" aria-label="Set your status" style={{ background: "rgba(0,0,0,.55)" }} onClick={onClose}>
    <div onClick={(e) => e.stopPropagation()} className="mx-auto w-full max-w-lg bg-paper rounded-t-3xl px-5 pt-3 space-y-4" style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}>
      <div className="mx-auto h-1 w-10 rounded-full bg-line" />
      <h2 className="text-xl font-black text-center">Set your status</h2>
      <div className="flex justify-center"><StatusAvatar avatar={avatar} name={name} status={sel} size={104} /></div>
      <div className="flex flex-wrap justify-center gap-2.5 max-h-[34dvh] overflow-y-auto py-1">
        {Object.entries(STATUS_ICONS).map(([k, v]) => opt(`i:${k}`, v.label, <StatusArt status={`i:${k}`} size={40} />))}
        {CHARS.map((c) => opt(`c:${c}`, c, <StatusArt status={`c:${c}`} size={46} />))}
      </div>
      <button type="button" className="btn btn-info w-full !min-h-14" disabled={busy} onClick={() => save(sel)}>Done</button>
      <button type="button" className="w-full py-2 text-sm font-black uppercase tracking-wide text-muted" disabled={busy} onClick={() => save(null)}>Clear status</button>
    </div></div>, document.body);
}
