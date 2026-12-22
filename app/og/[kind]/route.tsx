import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

export const runtime = "edge";

const KINDS: Record<string, { a: string; b: string; tag: string; sub: string; mascot: string }> = {
  blitz: { a: "#1CB0F6", b: "#6A3FD0", tag: "BLITZ", sub: "Quick practice questions", mascot: "blitz" },
  flashcards: { a: "#58CC02", b: "#0E8F6A", tag: "FLASHCARDS", sub: "Flip, learn and remember", mascot: "neura" },
  game: { a: "#FF8A3D", b: "#E5484D", tag: "LIVE GAME", sub: "Answer together, right now", mascot: "flexo" },
  follow: { a: "#FF4B9A", b: "#8B5CF6", tag: "STUDY WITH ME", sub: "Join me and keep each other going", mascot: "optic" },
  notes: { a: "#FFC800", b: "#FF9F1C", tag: "NOTES", sub: "Notes shared with you", mascot: "stetho" },
  timetable: { a: "#8B5CF6", b: "#2563EB", tag: "STUDY PLAN", sub: "A timetable to copy and make your own", mascot: "helix" },
};
const PHOTO = /^[0-9a-f-]{36}\/[0-9]{10,16}\.jpg$/;

/** Link preview picture: one design per kind of invite, a mascot, and who sent it. */
export async function GET(req: NextRequest, ctx: { params: Promise<{ kind: string }> }) {
  const { kind } = await ctx.params;
  const k = KINDS[kind] ?? KINDS.blitz;
  const q = req.nextUrl.searchParams;
  const clean = (v: string | null, n: number) => (v ?? "").replace(/[^\w .,'&:()/-]/g, "").slice(0, n);
  const t = clean(q.get("t"), 70); const by = clean(q.get("by"), 30);
  const av = (q.get("av") ?? "").split("|")[0]; const photo = PHOTO.test(av) ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${av}` : null;
  let mascot = "";
  try { const r = await fetch(`${req.nextUrl.origin}/og-mascot/${k.mascot}.png`); const b = new Uint8Array(await r.arrayBuffer()); let bin = ""; for (let i = 0; i < b.length; i += 8192) bin += String.fromCharCode(...b.subarray(i, i + 8192)); mascot = `data:image/png;base64,${btoa(bin)}`; } catch { /* card still renders without the mascot */ }
  const g = (q.get("g") ?? "").replace(/[^a-z_]/g, "").slice(0, 30);
  let gameArt = "";
  if (g && kind === "game") { try { const r = await fetch(`${req.nextUrl.origin}/og-game/${g}.png`); if (r.ok) { const b = new Uint8Array(await r.arrayBuffer()); let bin = ""; for (let i = 0; i < b.length; i += 8192) bin += String.fromCharCode(...b.subarray(i, i + 8192)); gameArt = `data:image/png;base64,${btoa(bin)}`; } } catch { gameArt = ""; } }
  const initial = (by.trim()[0] ?? "X").toUpperCase();
  return new ImageResponse((
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", padding: "60px 70px", background: `linear-gradient(135deg, ${k.a}, ${k.b})`, color: "#fff", fontFamily: "sans-serif", position: "relative" }}>
      <div style={{ position: "absolute", right: -120, top: -120, width: 520, height: 520, borderRadius: 260, background: "rgba(255,255,255,.12)", display: "flex" }} />
      <div style={{ position: "absolute", right: 330, bottom: -160, width: 320, height: 320, borderRadius: 160, background: "rgba(255,255,255,.08)", display: "flex" }} />
      <div style={{ display: "flex", flexDirection: "column", flex: 1, paddingRight: 30, position: "relative" }}>
        {by ? <div style={{ display: "flex", alignItems: "center", marginBottom: 30 }}>
          {photo ? <img src={photo} width={96} height={96} style={{ width: 96, height: 96, borderRadius: 48, border: "5px solid #fff", objectFit: "cover" }} /> :
            <div style={{ width: 96, height: 96, borderRadius: 48, border: "5px solid #fff", background: "rgba(255,255,255,.25)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 48, fontWeight: 800 }}>{initial}</div>}
          <div style={{ display: "flex", flexDirection: "column", marginLeft: 22 }}><div style={{ display: "flex", fontSize: 30, opacity: 0.9 }}>From</div><div style={{ display: "flex", fontSize: 44, fontWeight: 800 }}>{by}</div></div>
        </div> : null}
        <div style={{ display: "flex", fontSize: 30, fontWeight: 800, letterSpacing: 6, opacity: 0.9 }}>{k.tag}</div>
        <div style={{ display: "flex", fontSize: t.length > 36 ? 56 : 70, fontWeight: 800, lineHeight: 1.08, marginTop: 14 }}>{t || "Xenia Sprint"}</div>
        <div style={{ display: "flex", fontSize: 32, marginTop: 18, opacity: 0.92 }}>{k.sub}</div>
        <div style={{ display: "flex", marginTop: 34, fontSize: 28, fontWeight: 800, padding: "12px 26px", borderRadius: 999, background: "rgba(255,255,255,.22)", alignSelf: "flex-start" }}>Xenia Sprint</div>
      </div>
      {gameArt ? <img src={gameArt} width={520} height={325} style={{ width: 520, height: 325, borderRadius: 28, border: "6px solid #fff", position: "relative" }} /> : mascot ? <img src={mascot} height={470} style={{ height: 470, position: "relative" }} /> : null}
    </div>
  ), { width: 1200, height: 630 });
}
