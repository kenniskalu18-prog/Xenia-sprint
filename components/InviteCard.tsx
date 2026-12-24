import { preload } from "react-dom";
import { avatarUrl, splitAv } from "@/components/Avatar";

/** The invite card drawn on the screen itself, so it shows at once. Link previews use the same design from /og/invite. */
export function InviteCard({ name, avatar, code }: { name: string; avatar?: string | null; code: string }) {
  preload("/og-mascot/invite-bg.png", { as: "image", fetchPriority: "high" });
  const photo = avatarUrl(avatar), base = splitAv(avatar).base, pose = /^bee-[a-z]{2,12}$/.test(base) ? base.slice(4) : "";
  const t = (n: number) => `${n / 12}cqw`;
  return (<div role="img" aria-label="Your invite card: 20% off the first month, ₦1,280 instead of ₦1,600" className="w-full overflow-hidden rounded-3xl border-2 border-line" style={{ containerType: "inline-size", background: "#FFC800" }}>
    <div className="relative font-black text-black" style={{ aspectRatio: "1200 / 630", background: "url(/og-mascot/invite-bg.png) center / cover", lineHeight: 1.15 }}>
      <div className="absolute flex flex-col items-start" style={{ left: t(60), top: t(36), width: t(590) }}>
        <div className="flex items-center" style={{ gap: t(20) }}>
          <span className="grid shrink-0 place-items-center overflow-hidden rounded-full bg-white" style={{ width: t(112), height: t(112), border: `${t(6)} solid #fff`, background: "#FFF6CC" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {photo ? <img src={photo} alt="" className="size-full object-cover" /> : pose ? <img src={`/og-mascot/av/${pose}.png`} alt="" className="h-[85%] w-auto" /> : <span style={{ fontSize: t(54) }}>{name.trim().slice(0, 1).toUpperCase()}</span>}
          </span>
          <span><span className="block" style={{ fontSize: t(42) }}>{name}</span><span className="block" style={{ fontSize: t(28) }}>invites you to join</span></span>
        </div>
        <div style={{ fontSize: t(100), lineHeight: 1, marginTop: t(14) }}>xenia</div>
        <div className="text-white" style={{ fontSize: t(100), lineHeight: 0.96, textShadow: `0 ${t(7)} 0 #C99A00` }}>sprint</div>
        <div className="flex items-center whitespace-nowrap" style={{ gap: t(22), marginTop: t(20) }}>
          <s style={{ fontSize: t(40), color: "#6E5600" }}>₦1,600</s><span style={{ fontSize: t(70) }}>₦1,280</span>
          <span className="rounded-full bg-black" style={{ fontSize: t(30), color: "#FFC800", padding: `${t(8)} ${t(20)}` }}>20% OFF</span>
        </div>
        <div style={{ fontSize: t(26) }}>your first month</div>
        <div className="max-w-full truncate rounded-full" style={{ background: "#fff", color: "#000", fontSize: t(30), padding: `${t(10)} ${t(28)}`, marginTop: t(14) }}>my code: {code}</div>
      </div>
    </div>
  </div>);
}
