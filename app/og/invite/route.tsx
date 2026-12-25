import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { readPublic } from "@/lib/assets";

const PHOTO = /^[0-9a-f-]{36}\/[0-9]{10,16}\.jpg$/;
const data = async (file: string, origin: string) => {
  const f = await readPublic(file, origin).catch(() => null); if (!f) return "";
  const b = new Uint8Array(f); let bin = "";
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
  const pose = /^bee-[a-z]{2,12}$/.test(av) ? await data(`og-mascot/av/${av.slice(4)}.png`, origin) : "";
  const month = 1600, naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;
  const load = (f: string) => readPublic(`og-mascot/${f}`, origin);
  const [bg, latin, ext] = await Promise.all([data("og-mascot/invite-bg.png", origin), load("latin.woff"), load("latin-ext.woff")]);
  const face = { width: 250, height: 250, borderRadius: 125, border: "9px solid #FFFFFF", background: "#FFF6CC", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" } as const;
  return new ImageResponse((
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", color: "#111111", fontFamily: "Card" }}>
      {bg ? <img src={bg} width={1200} height={630} style={{ position: "absolute", left: 0, top: 0 }} /> : null}
      <div style={{ position: "absolute", left: 36, top: 190, ...face }}>{photo ? <img src={photo} width={232} height={232} style={{ objectFit: "cover" }} /> : pose ? <img src={pose} height={212} /> : <div style={{ display: "flex", fontSize: 120 }}>{by.trim()[0]?.toUpperCase()}</div>}</div>
      <div style={{ position: "absolute", left: 308, top: 0, width: 350, height: 630, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-start" }}>
        <div style={{ display: "flex", fontSize: by.length > 12 ? 30 : 44 }}>{by}</div>
        <div style={{ display: "flex", fontSize: 28 }}>invites you to join</div>
        <div style={{ display: "flex", fontSize: 100, lineHeight: 1, marginTop: 10, letterSpacing: -2 }}>xenia</div>
        <div style={{ display: "flex", fontSize: 100, lineHeight: 0.96, color: "#FFFFFF", letterSpacing: -2, textShadow: "0 7px 0 #C99A00" }}>sprint</div>
        <div style={{ display: "flex", alignItems: "center", marginTop: 18 }}>
          <div style={{ display: "flex", position: "relative", fontSize: 32, color: "#6E5600" }}>{naira(month)}<div style={{ position: "absolute", left: -4, right: -4, top: 21, height: 5, borderRadius: 3, background: "#111111" }} /></div>
          <div style={{ display: "flex", fontSize: 60, marginLeft: 14 }}>{naira(month * 0.8)}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{ display: "flex", fontSize: 26, whiteSpace: "nowrap", padding: "6px 16px", borderRadius: 999, background: "#111111", color: "#FFC800" }}>20% OFF</div>
          <div style={{ display: "flex", fontSize: 24, marginLeft: 12 }}>first month</div>
        </div>
        {code ? <div style={{ display: "flex", marginTop: 16, padding: "10px 24px", borderRadius: 999, background: "#FFFFFF", fontSize: code.length > 22 ? 18 : code.length > 14 ? 23 : 30, boxShadow: "0 7px 0 #C99A00" }}>my code: {code}</div> : null}
      </div>
    </div>
  ), { width: 1200, height: 630, fonts: [{ name: "Card", data: latin, weight: 900, style: "normal" }, { name: "CardExt", data: ext, weight: 900, style: "normal" }] });
}
