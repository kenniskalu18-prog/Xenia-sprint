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
  const month = q.get("m") === "800" ? 800 : 1600, naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;
  const load = (f: string) => fetch(`${origin}/og-mascot/${f}`).then((r) => r.arrayBuffer());
  const [bg, latin, ext] = await Promise.all([data(`${origin}/og-mascot/invite-bg.png`), load("latin.woff"), load("latin-ext.woff")]);
  const face = { width: 112, height: 112, borderRadius: 56, border: "6px solid #FFFFFF", background: "#FFF6CC", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" } as const;
  return new ImageResponse((
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", color: "#111111", fontFamily: "Card" }}>
      {bg ? <img src={bg} width={1200} height={630} style={{ position: "absolute", left: 0, top: 0 }} /> : null}
      <div style={{ position: "absolute", left: 60, top: 24, width: 590, display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={face}>{photo ? <img src={photo} width={100} height={100} style={{ objectFit: "cover" }} /> : pose ? <img src={pose} height={92} /> : <div style={{ display: "flex", fontSize: 54 }}>{by.trim()[0]?.toUpperCase()}</div>}</div>
          <div style={{ display: "flex", flexDirection: "column", marginLeft: 20 }}>
            <div style={{ display: "flex", fontSize: 40 }}>{by}</div>
            <div style={{ display: "flex", fontSize: 26 }}>invites you to join</div>
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 100, lineHeight: 1, marginTop: 16, letterSpacing: -2 }}>xenia</div>
        <div style={{ display: "flex", fontSize: 100, lineHeight: 0.96, color: "#FFFFFF", letterSpacing: -2, textShadow: "0 7px 0 #C99A00" }}>sprint</div>
        <div style={{ display: "flex", alignItems: "center", marginTop: 20 }}>
          <div style={{ display: "flex", position: "relative", fontSize: 40, color: "#6E5600" }}>{naira(month)}<div style={{ position: "absolute", left: -4, right: -4, top: 26, height: 6, borderRadius: 3, background: "#111111" }} /></div>
          <div style={{ display: "flex", fontSize: 70, marginLeft: 22 }}>{naira(month * 0.8)}</div>
          <div style={{ display: "flex", fontSize: 28, marginLeft: 22, whiteSpace: "nowrap", flexShrink: 0, padding: "8px 20px", borderRadius: 999, background: "#111111", color: "#FFC800" }}>20% OFF</div>
        </div>
        <div style={{ display: "flex", fontSize: 24, marginTop: 2 }}>your first month</div>
        {code ? <div style={{ display: "flex", alignSelf: "flex-start", marginTop: 14, padding: "10px 28px", borderRadius: 999, background: "#FFFFFF", fontSize: code.length > 16 ? 24 : 30, boxShadow: "0 7px 0 #C99A00" }}>my code: {code}</div> : null}
      </div>
    </div>
  ), { width: 1200, height: 630, fonts: [{ name: "Card", data: latin, weight: 900, style: "normal" }, { name: "CardExt", data: ext, weight: 900, style: "normal" }] });
}
