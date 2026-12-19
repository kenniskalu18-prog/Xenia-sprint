"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import QRCode from "qrcode";
import { Icon } from "@/components/Icons";
import { Avatar } from "@/components/Avatar";
import { Wordmark } from "@/components/Brand";

/** QR code of your follow link, with copy and share. Icon buttons. */
export function QrCard({ username, name, avatar, trigger = "qr" }: { username: string; name: string; avatar?: string | null; trigger?: "qr" | "share" | "row" }) {
  const [open, setOpen] = useState(false);
  const [svg, setSvg] = useState("");
  const [copied, setCopied] = useState(false);
  const url = typeof window !== "undefined" ? `${window.location.origin}/u/${username}` : `/u/${username}`;
  useEffect(() => { if (open) QRCode.toString(url, { type: "svg", margin: 0, color: { dark: "#111111", light: "#ffffff" } }).then(setSvg); }, [open, url]);
  const share = async () => {
    try { if (navigator.share) { await navigator.share({ title: `${name} on Xenia Sprint`, text: `Follow me on Xenia Sprint: @${username}`, url }); return; } } catch { return; }
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch {}
  };
  return (<>
    <button type="button" aria-label={trigger === "qr" ? "Your QR code" : "Share your follow link"} onClick={() => setOpen(true)} className={trigger === "qr" ? "grid place-items-center size-12 rounded-2xl border-2 border-line text-info" : trigger === "row" ? "w-full flex items-center gap-3 rounded-2xl border-2 border-b-4 border-line px-4 h-16 font-black text-left" : "btn w-full"}>
      {trigger === "row" ? <><span className="relative"><Avatar avatar={avatar ?? null} name={name} size={40} /><span className="absolute -right-1 -bottom-1 grid place-items-center size-5 rounded-full bg-paper border border-line text-info"><Icon name="share" size={12} /></span></span><span>Share follow link</span></> : <><Icon name={trigger === "qr" ? "qr" : "share"} size={24} />{trigger === "share" && <span className="ml-2">Share follow link</span>}</>}
    </button>
    {open && createPortal(<div className="hearts-sheet" role="dialog" aria-modal="true" aria-label="Your QR code" onClick={() => setOpen(false)}>
      <div onClick={(e) => e.stopPropagation()} className="text-center space-y-3">
        <div className="mx-auto w-[300px] max-w-full overflow-hidden rounded-3xl bg-white text-left shadow-xl" style={{ color: "#111" }}>
          <div className="grid place-items-center py-5" style={{ background: "linear-gradient(160deg,#FFF2A8,#FFC800)" }}><Avatar avatar={avatar ?? null} name={name} size={132} /></div>
          <div className="flex items-end gap-3 p-4">
            <div className="min-w-0 flex-1 space-y-1"><div className="font-black text-xl leading-tight truncate">{name}</div><div className="text-sm font-bold truncate" style={{ color: "#666" }}>@{username}</div><div className="pt-2"><Wordmark height={26} /></div></div>
            <div className="size-[84px] shrink-0 [&>svg]:size-full" dangerouslySetInnerHTML={{ __html: svg }} />
          </div>
        </div>
        <div className="flex gap-2"><button className="btn flex-1" onClick={share} aria-label="Share"><Icon name="share" size={22} /></button><button className="btn flex-1" onClick={() => setOpen(false)} aria-label="Close"><Icon name="close" size={22} /></button></div>
        {copied && <p className="text-sm font-bold text-muted">Link copied</p>}
      </div>
    </div>, document.body)}
  </>);
}
