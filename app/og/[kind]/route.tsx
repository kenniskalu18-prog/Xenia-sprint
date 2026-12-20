import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

export const runtime = "edge";

const KINDS: Record<string, { a: string; b: string; tag: string; sub: string; shape: "bolt" | "cards" | "game" | "heart" | "note" | "cal" }> = {
  blitz: { a: "#1CB0F6", b: "#6A3FD0", tag: "BLITZ", sub: "Quick practice questions", shape: "bolt" },
  flashcards: { a: "#58CC02", b: "#0E8F6A", tag: "FLASHCARDS", sub: "Flip, learn and remember", shape: "cards" },
  game: { a: "#FF8A3D", b: "#E5484D", tag: "LIVE GAME", sub: "Answer together, right now", shape: "game" },
  follow: { a: "#FF4B9A", b: "#8B5CF6", tag: "FOLLOW ME", sub: "Study together and keep each other going", shape: "heart" },
  notes: { a: "#FFC800", b: "#FF9F1C", tag: "NOTES", sub: "Notes shared with you", shape: "note" },
  timetable: { a: "#8B5CF6", b: "#2563EB", tag: "STUDY PLAN", sub: "A timetable to copy and make your own", shape: "cal" },
};

/** Link preview picture, one design for each kind of invite. */
export async function GET(req: NextRequest, ctx: { params: Promise<{ kind: string }> }) {
  const { kind } = await ctx.params;
  const k = KINDS[kind] ?? KINDS.blitz;
  const t = (req.nextUrl.searchParams.get("t") ?? "").replace(/[^\w .,'&:()/-]/g, "").slice(0, 70);
  const icon = (() => {
    const s = { width: 220, height: 220, display: "flex", alignItems: "center", justifyContent: "center" } as const;
    const w = "rgba(255,255,255,.95)";
    if (k.shape === "bolt") return <div style={s}><svg width="190" height="190" viewBox="0 0 24 24"><path d="M13 2 4 14h6l-1 8 9-12h-6z" fill={w} /></svg></div>;
    if (k.shape === "cards") return <div style={{ ...s, position: "relative" }}><div style={{ position: "absolute", width: 130, height: 170, borderRadius: 22, background: "rgba(255,255,255,.45)", transform: "rotate(-14deg)", left: 20 }} /><div style={{ position: "absolute", width: 130, height: 170, borderRadius: 22, background: w, transform: "rotate(8deg)", left: 70 }} /></div>;
    if (k.shape === "game") return <div style={s}><svg width="190" height="190" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.4" fill={w} /><circle cx="17" cy="9" r="2.6" fill="rgba(255,255,255,.7)" /><path d="M2.5 20c.4-3.6 3-5.6 6.5-5.6s6.100 2 6.500 5.600z" fill={w} /><path d="M15.500 14.800c3 0 5.300 1.600 5.800 4.700h-4" fill="rgba(255,255,255,.7)" /></svg></div>;
    if (k.shape === "heart") return <div style={s}><svg width="190" height="190" viewBox="0 0 24 24"><path d="M12 21s-8-5.400-8-11a4.700 4.700 0 0 1 8-3.300A4.700 4.700 0 0 1 20 10c0 5.600-8 11-8 11z" fill={w} /></svg></div>;
    if (k.shape === "note") return <div style={s}><div style={{ width: 150, height: 180, borderRadius: 18, background: w, display: "flex", flexDirection: "column", padding: 26, gap: 16 }}><div style={{ height: 12, borderRadius: 6, background: k.b, opacity: 0.8 }} /><div style={{ height: 12, borderRadius: 6, background: k.b, opacity: 0.5 }} /><div style={{ height: 12, borderRadius: 6, background: k.b, opacity: 0.3 }} /></div></div>;
    return <div style={s}><div style={{ width: 190, height: 170, borderRadius: 24, background: w, display: "flex", flexDirection: "column" }}><div style={{ height: 46, borderRadius: "24px 24px 0 0", background: "rgba(0,0,0,.2)" }} /><div style={{ display: "flex", flexWrap: "wrap", gap: 12, padding: 16 }}>{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ width: 38, height: 30, borderRadius: 8, background: i === 2 ? k.a : "rgba(0,0,0,.12)" }} />)}</div></div></div>;
  })();
  return new ImageResponse((
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", padding: 70, background: `linear-gradient(135deg, ${k.a}, ${k.b})`, color: "#fff", fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, paddingRight: 40 }}>
        <div style={{ display: "flex", fontSize: 34, fontWeight: 800, letterSpacing: 6, opacity: 0.9 }}>{k.tag}</div>
        <div style={{ display: "flex", fontSize: t.length > 36 ? 58 : 76, fontWeight: 800, lineHeight: 1.08, marginTop: 20 }}>{t || "Xenia Sprint"}</div>
        <div style={{ display: "flex", fontSize: 34, marginTop: 24, opacity: 0.92 }}>{k.sub}</div>
        <div style={{ display: "flex", marginTop: 44, fontSize: 28, fontWeight: 800, padding: "12px 26px", borderRadius: 999, background: "rgba(255,255,255,.2)", alignSelf: "flex-start" }}>Xenia Sprint</div>
      </div>
      <div style={{ display: "flex", width: 300, height: 300, borderRadius: 150, background: "rgba(255,255,255,.18)", alignItems: "center", justifyContent: "center" }}>{icon}</div>
    </div>
  ), { width: 1200, height: 630 });
}
