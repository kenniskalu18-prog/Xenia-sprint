"use client";
import { BRANDS } from "@/lib/brandIcons";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/Icons";
import { Bee } from "@/components/Bee";
import { Wordmark } from "@/components/Brand";
import { Md } from "@/components/ui";

/** Bottom sheet with a preview card and a row of ways to send it. */
export function ShareSheet({ onClose, text, label, children, url: link, bare = false }: { onClose: () => void; text: string; label: string; children: React.ReactNode; url?: string; bare?: boolean }) {
  const [copied, setCopied] = useState(false);
  const url = link ?? (typeof window !== "undefined" ? window.location.origin : "");
  const enc = encodeURIComponent;
  const targets: { n: string; b: keyof typeof BRANDS; href: string }[] = [
    { n: "WhatsApp", b: "whatsapp", href: `https://wa.me/?text=${enc(`${text} ${url}`)}` },
    { n: "X", b: "x", href: `https://twitter.com/intent/tweet?text=${enc(text)}&url=${enc(url)}` },
    { n: "Facebook", b: "facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}&quote=${enc(text)}` },
    { n: "Telegram", b: "telegram", href: `https://t.me/share/url?url=${enc(url)}&text=${enc(text)}` },
  ];
  const copy = async () => { try { await navigator.clipboard.writeText(`${text} ${url}`); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* ignore */ } };
  const cardRef = useRef<HTMLDivElement>(null);
  /** Shares the card as a picture with the link as its caption; falls back to the link alone. */
  const more = async () => {
    try {
      if (cardRef.current && typeof navigator.canShare === "function") {
        try {
          const { toBlob } = await import("html-to-image");
          const blob = await toBlob(cardRef.current, { pixelRatio: 2, cacheBust: true });
          const file = blob && new File([blob], "xenia-sprint.png", { type: "image/png" });
          if (file && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: `${text}\n${url}` }); return; }
        } catch (e) { if ((e as Error)?.name === "AbortError") return; }
      }
      if (navigator.share) { await navigator.share({ title: "Xenia Sprint", text, url }); return; }
    } catch { return; }
    void copy();
  };
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && onClose(); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [onClose]);
  const circle = "grid place-items-center size-14 rounded-full text-white text-xl font-black";
  return createPortal(<div className="fixed inset-0 z-[95] flex flex-col" role="dialog" aria-modal="true" aria-label={label} style={{ background: "rgba(0,0,0,.72)" }} onClick={onClose}>
    <div className="flex-1 grid place-items-center p-5"><div ref={cardRef} onClick={(e) => e.stopPropagation()} className={bare ? "w-full max-w-[330px]" : "w-full max-w-sm rounded-3xl p-5 shadow-2xl"} style={bare ? undefined : { color: "#111", backgroundColor: "#ffffff" }}>{children}</div></div>
    <div onClick={(e) => e.stopPropagation()} className="bg-paper rounded-t-3xl p-4 pb-[max(1rem,env(safe-area-inset-bottom))] space-y-3">
      <div className="flex items-center gap-3"><button type="button" aria-label="Close" onClick={onClose} className="text-muted"><Icon name="close" size={24} /></button><div className="flex-1 text-center text-xs font-black uppercase tracking-widest text-muted">{label}</div><span className="w-6" /></div>
      <div className="flex justify-around">
        {targets.map((t) => <a key={t.n} href={t.href} target="_blank" rel="noopener noreferrer" className="grid justify-items-center gap-1 text-xs font-bold"><span className={circle} style={{ background: t.b === "x" ? "#000" : BRANDS[t.b].hex, border: t.b === "x" ? "2px solid #3a3a3a" : undefined }}><svg width="28" height="28" viewBox="0 0 24 24" fill="#fff" aria-hidden><path d={BRANDS[t.b].path} /></svg></span>{t.n}</a>)}
        <button type="button" onClick={more} className="grid justify-items-center gap-1 text-xs font-bold"><span className={`${circle} !bg-snow !text-ink border-2 border-line`}><Icon name="share" size={24} /></span>More</button>
        <button type="button" onClick={copy} className="grid justify-items-center gap-1 text-xs font-bold"><span className={`${circle} !bg-snow !text-ink border-2 border-line`}><Icon name="check" size={24} /></span>{copied ? "Copied" : "Copy"}</button>
      </div>
    </div></div>, document.body);
}

/** Share icon for the answer sheet: opens a card with the question and answer, then a row of ways to send it. */
export function ShareQuestion({ stem, answer }: { stem: string; answer: string }) {
  const [open, setOpen] = useState(false);
  return (<>
    <button type="button" aria-label="Share this question" onClick={() => setOpen(true)} className="grid place-items-center size-10 text-ink"><Icon name="share" size={24} /></button>
    {open && <ShareSheet onClose={() => setOpen(false)} label="Share this question" text={`${stem}\nAnswer: ${answer}\n\nStudying on Xenia Sprint.`}>
      <div className="space-y-4"><div className="rounded-2xl border-2 p-4 space-y-2" style={{ borderColor: "#E5E7EB" }}><div className="font-black text-lg leading-snug">{stem}</div><div className="text-sm font-bold" style={{ color: "#555" }}>{answer}</div></div>
        <div className="flex items-end justify-between"><Wordmark height={30} /><Bee pose="welcome" size={84} /></div></div>
    </ShareSheet>}
  </>);
}

/** Full-screen explanation of the answer, with a Continue lesson button. */
export function ExplainAnswer({ stem, answer, explanation, image, onContinue }: { stem: string; answer: string; explanation: string; image?: string | null; onContinue: () => void }) {
  const [open, setOpen] = useState(false);
  return (<>
    <button type="button" onClick={() => setOpen(true)} className="btn w-full !min-h-12 !bg-transparent border-2 !border-current !shadow-none" aria-label="Explain my answer">EXPLAIN MY ANSWER</button>
    {open && createPortal(<div className="fixed inset-0 z-[80] bg-paper flex flex-col" role="dialog" aria-modal="true" aria-label="Explain my answer">
      <div className="flex items-center gap-3 p-4 pt-[max(1rem,env(safe-area-inset-top))]"><button type="button" aria-label="Back" onClick={() => setOpen(false)} className="text-ink"><Icon name="back" size={26} /></button><h2 className="text-xl font-black">Explain my answer</h2></div>
      <div className="flex-1 overflow-y-auto px-4 pb-4"><div className="max-w-2xl mx-auto space-y-4">
        <div className="rounded-2xl border-2 border-line p-4 space-y-1"><div className="text-xs font-black uppercase tracking-widest text-muted">Question</div><div className="font-black leading-snug">{stem}</div></div>
        {image && /* eslint-disable-next-line @next/next/no-img-element */ <img src={image.startsWith("http") || image.startsWith("/") ? image : `/media/${image}`} alt="" className="w-full rounded-2xl border-2 border-line" style={{ backgroundColor: "#ffffff" }} />}
        <div className="rounded-2xl border-2 border-ok bg-ok-soft p-4 space-y-1"><div className="text-xs font-black uppercase tracking-widest text-ok-dark">Answer</div><div className="font-black text-ok-dark">{answer}</div></div>
        <div className="rounded-2xl border-2 border-line p-4 leading-relaxed font-semibold"><Md text={explanation} /></div>
      </div></div>
      <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"><div className="max-w-2xl mx-auto"><button type="button" className="btn btn-theme w-full !min-h-14 !text-base" onClick={() => { setOpen(false); onContinue(); }} aria-label="Continue lesson">CONTINUE LESSON</button></div></div>
    </div>, document.body)}
  </>);
}

/** Brief full-screen celebration after a run of correct answers: the mascot jumps and the streak and XP show. */
export function RowCelebration({ n, xp, onDone }: { n: number; xp: number; onDone: () => void }) {
  useEffect(() => { const t = setTimeout(onDone, 2600); return () => clearTimeout(t); }, [onDone]);
  return createPortal(<div className="fixed inset-0 z-[90] grid place-items-center bg-paper cursor-pointer" role="status" aria-live="polite" onClick={onDone}>
    <div className="text-center space-y-4 px-6">
      <div className="row-jump inline-block"><Bee pose="celebrate" size={190} /></div>
      <div className="text-5xl font-black text-gold-deep leading-none">{n} in a row</div>
      {xp > 0 && <div className="inline-flex items-center gap-1 rounded-2xl border-2 border-gold bg-gold-soft text-gold-deep px-4 py-2 text-2xl font-black"><Icon name="bolt" size={26} />+{xp} XP</div>}
      <p className="text-sm font-bold text-muted">Keep going.</p>
    </div></div>, document.body);
}
