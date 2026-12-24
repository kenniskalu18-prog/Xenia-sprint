import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

export const runtime = "edge";

const PHOTO = /^[0-9a-f-]{36}\/[0-9]{10,16}\.jpg$/;
const data = async (url: string) => {
  const r = await fetch(url); if (!r.ok) return "";
  const b = new Uint8Array(await r.arrayBuffer()); let bin = "";
  for (let i = 0; i < b.length; i += 8192) bin += String.fromCharCode(...b.subarray(i, i + 8192));
  return `data:image/png;base64,${btoa(bin)}`;
};

/** The invite card: who is inviting (photo, character or initial), the mascot, and the 20% off price. */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams, origin = req.nextUrl.origin;
  const by = (q.get("by") ?? "").replace(/[^\p{L}\p{N} .'_-]/gu, "").slice(0, 22) || "A friend";
  const code = (q.get("c") ?? "").replace(/[^A-Za-z0-9_.-]/g, "").slice(0, 30);
  const av = (q.get("av") ?? "").split("|")[0];
  const photo = PHOTO.test(av) ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${av}` : "";
  const pose = /^bee-[a-z]{2,12}$/.test(av) ? await data(`${origin}/og-mascot/av/${av.slice(4)}.png`) : "";
  const [bee, font] = await Promise.all([data(`${origin}/og-mascot/av/celebrate.png`), fetch(`${origin}/og-mascot/card.ttf`).then((r) => r.arrayBuffer())]);
  const face = { width: 120, height: 120, borderRadius: 60, border: "6px solid #FFC800", background: "#FFF6CC", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" } as const;
  return new ImageResponse((
    <div style={{ width: "100%", height: "100%", display: "flex", background: "#FFFFFF", color: "#111111", fontFamily: "Card" }}>
      <div style={{ display: "flex", flexDirection: "column", width: 790, padding: "48px 0 40px 60px" }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={face}>{photo ? <img src={photo} width={108} height={108} style={{ objectFit: "cover" }} /> : pose ? <img src={pose} height={100} /> : <div style={{ display: "flex", fontSize: 58 }}>{by.trim()[0]?.toUpperCase()}</div>}</div>
          <div style={{ display: "flex", flexDirection: "column", marginLeft: 24 }}>
            <div style={{ display: "flex", fontSize: 42 }}>{by}</div>
            <div style={{ display: "flex", fontSize: 26, color: "#6B6B73" }}>invites you</div>
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 58, marginTop: 40 }}>Join my Xenia Sprint</div>
        <div style={{ display: "flex", fontSize: 27, color: "#6B6B73", marginTop: 10 }}>Lessons, quizzes and games for your exams</div>
        <div style={{ display: "flex", alignItems: "center", marginTop: 40 }}>
          <div style={{ display: "flex", position: "relative", fontSize: 44, color: "#8A8A93" }}>₦1,600<div style={{ position: "absolute", left: -6, right: -6, top: 25, height: 6, borderRadius: 3, background: "#E5484D" }} /></div>
          <div style={{ display: "flex", fontSize: 72, marginLeft: 26 }}>₦1,280</div>
          <div style={{ display: "flex", fontSize: 28, marginLeft: 22, whiteSpace: "nowrap", flexShrink: 0, padding: "10px 18px", borderRadius: 999, background: "#FFC800" }}>20% OFF</div>
        </div>
        <div style={{ display: "flex", fontSize: 24, color: "#6B6B73", marginTop: 6 }}>your first month</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: 410, background: "#FFC800" }}>
        {bee ? <img src={bee} height={340} /> : null}
        {code ? <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 26, padding: "14px 30px", borderRadius: 26, background: "#111111", color: "#FFFFFF" }}>
          <div style={{ display: "flex", fontSize: 20, color: "#FFC800" }}>MY CODE</div><div style={{ display: "flex", fontSize: code.length > 14 ? 26 : 34 }}>{code}</div></div> : null}
      </div>
    </div>
  ), { width: 1200, height: 630, fonts: [{ name: "Card", data: font, weight: 700, style: "normal" }] });
}
