"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Icon } from "@/components/Icons";
import { Avatar, AvatarFill } from "@/components/Avatar";
import { Wordmark } from "@/components/Brand";
import { ShareSheet } from "@/components/AnswerExtras";
import { BADGE_INLINE } from "@/lib/brandInline";

/** Your follow card: photo, name, @username and a QR code with our badge in the middle. Opens straight into the share sheet. */
export function QrCard({ username, name, avatar, trigger = "qr" }: { username: string; name: string; avatar?: string | null; trigger?: "qr" | "share" | "row" }) {
  const [open, setOpen] = useState(false);
  const [svg, setSvg] = useState("");
  const url = typeof window !== "undefined" ? `${window.location.origin}/u/${username}` : `/u/${username}`;
  useEffect(() => { if (open) QRCode.toString(url, { type: "svg", margin: 0, errorCorrectionLevel: "H", color: { dark: "#1b1b1f", light: "#ffffff" } }).then(setSvg); }, [open, url]);
  return (<>
    <button type="button" aria-label={trigger === "qr" ? "Your QR code" : "Share your follow link"} onClick={() => setOpen(true)} className={trigger === "qr" ? "grid place-items-center size-12 rounded-2xl border-2 border-line text-info" : trigger === "row" ? "w-full flex items-center gap-3 rounded-2xl border-2 border-b-4 border-line px-4 h-16 font-black text-left" : "btn w-full"}>
      {trigger === "row" ? <><span className="relative"><Avatar avatar={avatar ?? null} name={name} size={40} /><span className="absolute -right-1 -bottom-1 grid place-items-center size-5 rounded-full bg-paper border border-line text-info"><Icon name="share" size={12} /></span></span><span>Share follow link</span></> : <><Icon name={trigger === "qr" ? "qr" : "share"} size={24} />{trigger === "share" && <span className="ml-2">Share follow link</span>}</>}
    </button>
    {open && <ShareSheet bare onClose={() => setOpen(false)} label="Follow me on Xenia Sprint" text={`Follow me on Xenia Sprint: @${username}`} url={url}>
      <div className="rounded-[28px] p-2 shadow-2xl" style={{ backgroundColor: "#ffffff", color: "#111111" }}>
        <div className="aspect-square w-full overflow-hidden rounded-[20px]" style={{ backgroundColor: "#f3f3f6" }}><AvatarFill avatar={avatar} name={name} /></div>
        <div className="flex items-end gap-3 px-3 pt-3 pb-3">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="font-black text-2xl leading-tight truncate" style={{ color: "#1b1b1f" }}>{name}</div>
            <div className="text-sm font-bold truncate" style={{ color: "#8a8a94" }}>@{username}</div>
            <div className="pt-2"><Wordmark height={26} /></div>
          </div>
          <div className="relative size-[104px] shrink-0">
            <div className="size-full [&>svg]:size-full" dangerouslySetInnerHTML={{ __html: svg }} />
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 grid place-items-center rounded-lg" style={{ width: 30, height: 30, backgroundColor: "#ffffff" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={BADGE_INLINE} alt="" width={26} height={26} style={{ width: 26, height: 26, objectFit: "contain" }} />
            </span>
          </div>
        </div>
      </div>
    </ShareSheet>}
  </>);
}
