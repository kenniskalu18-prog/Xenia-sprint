"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import QRCode from "qrcode";
import { Icon } from "@/components/Icons";

/** QR code of your follow link, with copy and share. Icon buttons. */
export function QrCard({ username, name, trigger = "qr" }: { username: string; name: string; trigger?: "qr" | "share" }) {
  const [open, setOpen] = useState(false);
  const [svg, setSvg] = useState("");
  const [copied, setCopied] = useState(false);
  const url = typeof window !== "undefined" ? `${window.location.origin}/u/${username}` : `/u/${username}`;
  useEffect(() => { if (open) QRCode.toString(url, { type: "svg", margin: 1, color: { dark: "#111111", light: "#ffffff" } }).then(setSvg); }, [open, url]);
  const share = async () => {
    try { if (navigator.share) { await navigator.share({ title: `${name} on Xenia Sprint`, text: `Follow me on Xenia Sprint: @${username}`, url }); return; } } catch { return; }
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch {}
  };
  return (<>
    <button type="button" aria-label={trigger === "qr" ? "Your QR code" : "Share your follow link"} onClick={() => setOpen(true)} className={trigger === "qr" ? "grid place-items-center size-12 rounded-2xl border-2 border-line text-info" : "btn w-full"}>
      <Icon name={trigger === "qr" ? "qr" : "share"} size={24} />{trigger === "share" && <span className="ml-2">Share follow link</span>}
    </button>
    {open && createPortal(<div className="hearts-sheet" role="dialog" aria-modal="true" aria-label="Your QR code" onClick={() => setOpen(false)}>
      <div onClick={(e) => e.stopPropagation()} className="text-center space-y-3">
        <div className="mx-auto rounded-2xl bg-white p-3 w-[240px] h-[240px]" dangerouslySetInnerHTML={{ __html: svg }} />
        <div className="font-black text-xl">{name}</div><div className="text-sm font-bold text-muted">@{username}</div>
        <div className="flex gap-2"><button className="btn flex-1" onClick={share} aria-label="Share"><Icon name="share" size={22} /></button><button className="btn flex-1" onClick={() => setOpen(false)} aria-label="Close"><Icon name="close" size={22} /></button></div>
        {copied && <p className="text-sm font-bold text-muted">Link copied</p>}
      </div>
    </div>, document.body)}
  </>);
}
