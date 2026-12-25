import { preload } from "react-dom";
import { avatarUrl, splitAv } from "@/components/Avatar";

/** The invite card drawn on the screen itself, so it shows at once. Link previews use the same design from /og/invite. */
export function InviteCard({ name, avatar, code }: { name: string; avatar?: string | null; code: string }) {
  preload("/og-mascot/invite-bg.png", { as: "image", fetchPriority: "high" });
  const photo = avatarUrl(avatar), base = splitAv(avatar).base, pose = /^bee-[a-z]{2,12}$/.test(base) ? base.slice(4) : "";
  const t = (n: number) => `${n / 12}cqw`;
  return (<div role="img" aria-label="Your invite card: 20% off the first month, ₦1,280 instead of ₦1,600" className="w-full overflow-hidden rounded-3xl border-2 border-line" style={{ containerType: "inline-size", background: "#FFC800" }}>
    <div className="relative font-black text-black" style={{ aspectRatio: "1200 / 630", background: "url(/og-mascot/invite-bg.png) center / cover", lineHeight: 1.15 }}>
      <span className="absolute grid place-items-center overflow-hidden rounded-full" style={{ left: t(36), top: t(190), width: t(250), height: t(250), border: `${t(9)} solid #fff`, background: "#FFF6CC" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {photo ? <img src={photo} alt="" className="size-full object-cover" /> : pose ? <img src={`/og-mascot/av/${pose}.png`} alt="" className="h-[85%] w-auto" /> : <span style={{ fontSize: t(120) }}>{name.trim().slice(0, 1).toUpperCase()}</span>}
      </span>
      <div className="absolute flex flex-col items-start justify-center" style={{ left: t(308), top: 0, bottom: 0, width: t(350) }}>
        <div className="max-w-full truncate" style={{ fontSize: t(44) }}>{name}</div>
        <div style={{ fontSize: t(28) }}>invites you to join</div>
        <div style={{ fontSize: t(100), lineHeight: 1, marginTop: t(10) }}>xenia</div>
        <div className="text-white" style={{ fontSize: t(100), lineHeight: 0.96, textShadow: `0 ${t(7)} 0 #C99A00` }}>sprint</div>
        <div className="flex items-center whitespace-nowrap" style={{ gap: t(14), marginTop: t(18) }}>
          <s style={{ fontSize: t(32), color: "#6E5600" }}>₦1,600</s><span style={{ fontSize: t(60) }}>₦1,280</span>
        </div>
        <div className="flex items-center whitespace-nowrap" style={{ gap: t(12) }}>
          <span className="rounded-full bg-black" style={{ fontSize: t(26), color: "#FFC800", padding: `${t(6)} ${t(16)}` }}>20% OFF</span>
          <span style={{ fontSize: t(24) }}>first month</span>
        </div>
        <div className="max-w-full truncate rounded-full" style={{ background: "#fff", color: "#000", fontSize: t(code.length > 14 ? 24 : 30), padding: `${t(10)} ${t(24)}`, marginTop: t(16) }}>my code: {code}</div>
      </div>
    </div>
  </div>);
}
