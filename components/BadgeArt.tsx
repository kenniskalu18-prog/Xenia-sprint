import { useId } from "react";

type Pal = { rl: string; rd: string; fl: string; fd: string; glow: string };
const PAL: Record<string, Pal> = {
  bronze: { rl: "#F6C79A", rd: "#A8631F", fl: "#E39A55", fd: "#8A4A12", glow: "#E39A55" },
  silver: { rl: "#F4F7FB", rd: "#8D99AB", fl: "#C9D3E0", fd: "#6B7889", glow: "#AEBBCE" },
  gold: { rl: "#FFF0A0", rd: "#D18A00", fl: "#FFD23A", fd: "#E09A00", glow: "#FFC800" },
  ember: { rl: "#FFD08A", rd: "#D4540A", fl: "#FF9A2E", fd: "#E2400C", glow: "#FF7A1A" },
  ruby: { rl: "#FFC2C9", rd: "#A81B2B", fl: "#F2566A", fd: "#B8182C", glow: "#EF4B5A" },
  sapphire: { rl: "#C4D7FF", rd: "#1A3FAE", fl: "#4B83FF", fd: "#1D4FD6", glow: "#2F6BFF" },
  amethyst: { rl: "#E0D0FF", rd: "#55269E", fl: "#9B6BFF", fd: "#6A3FD6", glow: "#8B5CF6" },
  emerald: { rl: "#BDF5CF", rd: "#117A42", fl: "#3BCB7A", fd: "#16874A", glow: "#2FBF71" },
  obsidian: { rl: "#FFE680", rd: "#8A6500", fl: "#3A3A46", fd: "#14141B", glow: "#FFC800" },
};
type Shape = "circle" | "hex" | "shield" | "star";
type Glyph = string; // "t:25" text, or a named glyph
const SPEC: Record<string, [keyof typeof PAL, Shape, Glyph]> = {
  first_follower: ["emerald", "circle", "star"], ten_followers: ["amethyst", "circle", "t:10"], slides_10: ["sapphire", "shield", "book"], videos_10: ["ember", "hex", "bolt"], comeback: ["ruby", "shield", "fire"],
  first_steps: ["bronze", "circle", "c:flask"], high_five: ["bronze", "hex", "t:5"], double_digits: ["silver", "hex", "t:10"],
  quarter_century: ["gold", "hex", "t:25"], half_century: ["amethyst", "hex", "t:50"], century_club: ["ruby", "hex", "t:100"],
  streak_3: ["ember", "circle", "fire"], streak_7: ["gold", "shield", "fire"], streak_14: ["ruby", "shield", "fire"], streak_30: ["amethyst", "shield", "fire"],
  brain_power: ["sapphire", "circle", "c:brain"], perfectionist: ["gold", "star", "check"], hat_trick: ["emerald", "circle", "t:3x"], flawless_ten: ["sapphire", "star", "t:10"],
  early_start: ["gold", "circle", "sun"], night_owl: ["obsidian", "circle", "moon"], weekend_warrior: ["emerald", "shield", "bolt"],
  xp_500: ["silver", "shield", "bolt"], xp_2000: ["gold", "shield", "bolt"], sharpshooter: ["ruby", "circle", "target"], module_conqueror: ["amethyst", "shield", "c:bone"],
  master_anatomy: ["amethyst", "star", "c:bone"], master_physiology: ["ruby", "star", "c:heart"], master_biochemistry: ["sapphire", "star", "c:flask"], triple_threat: ["obsidian", "star", "star"], marathon: ["ember", "star", "bolt"],
};
const SHAPE_D: Record<Shape, string> = {
  circle: "M50 5a45 45 0 1 0 .01 0z",
  hex: "M50 4 90 27v46L50 96 10 73V27z",
  shield: "M50 4 88 15v35c0 24-18 40-38 47C30 90 12 74 12 50V15z",
  star: (() => { const p: string[] = []; for (let i = 0; i < 16; i++) { const r = i % 2 ? 38 : 47, a = (Math.PI * 2 * i) / 16 - Math.PI / 2; p.push(`${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`); } return `M${p.join("L")}z`; })(),
};
function glyph(g: Glyph) {
  if (g.startsWith("c:")) { const m: Record<string, string> = { flask: "beaker", brain: "neura", bone: "femo", heart: "heartley" }; return <image href={`/mascot/chars/${m[g.slice(2)] ?? "blitz"}.webp`} x="22" y="17" width="56" height="64" preserveAspectRatio="xMidYMid meet" />; }
  if (g.startsWith("t:")) { const t = g.slice(2); return <text x="50" y={t.length > 2 ? 60 : 63} textAnchor="middle" fontSize={t.length > 2 ? 26 : t.length === 2 ? 34 : 40} fontWeight="900" fill="#fff" stroke="rgba(0,0,0,.25)" strokeWidth="1.2" paintOrder="stroke" fontFamily="var(--font-nunito), ui-rounded, system-ui, sans-serif">{t}</text>; }
  const f = { fill: "#fff", stroke: "rgba(0,0,0,.22)", strokeWidth: 1.4, strokeLinejoin: "round" as const, paintOrder: "stroke" as const };
  switch (g) {
    case "fire": return <path {...f} transform="translate(26 25) scale(2)" d="M12.6 2.2c.5 3-1.2 4.6-2.7 6.3C8.5 10.1 7 11.8 7 14.4A5.2 5.2 0 0 0 12.2 20a5.4 5.4 0 0 0 5.4-5.5c0-2.2-1-3.7-2-4.9.1 1.4-.4 2.4-1.2 2.9.3-3.3-.3-7.4-1.8-10.3z" />;
    case "bolt": return <path {...f} transform="translate(25 24) scale(2.05)" d="M13.4 2 4.6 13.4h6.1L9.6 22l9.8-12.2h-6.3z" />;
    case "star": return <path {...f} transform="translate(24 24) scale(2.1)" d="m12 2.4 2.95 6.05 6.65.95-4.8 4.7 1.12 6.6L12 17.55 6.08 20.7l1.12-6.6L2.4 9.4l6.65-.95z" />;
    case "book": return <g><path {...f} d="M50 33C41 26 29 25 20 29V68C29 64 41 65 50 71C59 65 71 64 80 68V29C71 25 59 26 50 33Z" /><path d="M50 34V70" stroke="rgba(0,0,0,.25)" strokeWidth="2.4" /></g>;
    case "check": return <path d="m31 52 13 13 26-28" fill="none" stroke="rgba(0,0,0,.25)" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />;
    case "sun": return <g><circle cx="50" cy="50" r="12" fill="#fff" stroke="rgba(0,0,0,.2)" strokeWidth="1.4" />{Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return <path key={i} d={`M${50 + 19 * Math.cos(a)} ${50 + 19 * Math.sin(a)}L${50 + 26 * Math.cos(a)} ${50 + 26 * Math.sin(a)}`} stroke="#fff" strokeWidth="5" strokeLinecap="round" />; })}</g>;
    case "moon": return <path d="M60 28a24 24 0 1 0 12 40 20 20 0 0 1-12-40z" {...f} />;
    case "target": return <g fill="none" stroke="#fff" strokeLinecap="round"><circle cx="50" cy="50" r="24" strokeWidth="6" /><circle cx="50" cy="50" r="12" strokeWidth="6" /><circle cx="50" cy="50" r="2.5" fill="#fff" strokeWidth="3" /></g>;
    default: return null;
  }
}
// Mini sparkle used on earned badges.
const Spark = ({ x, y, s, d }: { x: number; y: number; s: number; d: number }) => <path className="badge-spark" style={{ animationDelay: `${d}s`, transformOrigin: `${x}px ${y}px` }} transform={`translate(${x} ${y}) scale(${s})`} d="M0-6 1.6-1.6 6 0 1.6 1.6 0 6-1.6 1.6-6 0-1.6-1.6z" fill="#fff" />;

/** Rich layered badge medal (rim, face, inner ring, gloss, glyph). Locked = desaturated silhouette with a padlock. */
export function BadgeArt({ code, earned, size = 88 }: { code: string; earned: boolean; size?: number }) {
  const id = useId().replace(/:/g, "");
  const [pal, shape, g] = SPEC[code] ?? ["gold", "circle", "star"];
  const p = PAL[pal];
  const d = SHAPE_D[shape];
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={`badge-art ${earned ? "is-earned" : "is-locked"}`} role="img" aria-label={earned ? "Earned badge" : "Locked badge"} style={{ ["--glow" as string]: p.glow }}>
      <defs>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={p.rl} /><stop offset="1" stopColor={p.rd} /></linearGradient>
        <linearGradient id={`${id}f`} x1=".2" y1="0" x2=".8" y2="1"><stop offset="0" stopColor={p.fl} /><stop offset="1" stopColor={p.fd} /></linearGradient>
        <clipPath id={`${id}c`}><path d={d} transform="translate(50 50) scale(.8) translate(-50 -50)" /></clipPath>
      </defs>
      <g opacity={earned ? 1 : 0.35} style={earned ? undefined : { filter: "grayscale(1)" }}>
        <path d={d} fill={`url(#${id}r)`} stroke={p.rd} strokeWidth="1.2" strokeLinejoin="round" />
        <path d={d} transform="translate(50 50) scale(.8) translate(-50 -50)" fill={`url(#${id}f)`} stroke="rgba(255,255,255,.55)" strokeWidth="1.6" strokeLinejoin="round" />
        <g clipPath={`url(#${id}c)`}>
          <ellipse cx="38" cy="26" rx="36" ry="22" fill="#fff" opacity=".28" transform="rotate(-18 38 26)" />
          <path d="M-10 78C20 62 70 96 120 70V120H-10z" fill="#000" opacity=".1" />
          {earned && <rect className="badge-sweep" x="-60" y="-10" width="26" height="130" fill="#fff" opacity=".35" transform="skewX(-20)" />}
        </g>
        {glyph(g)}
      </g>
      {!earned && <g transform="translate(36 34)"><rect x="4" y="14" width="24" height="18" rx="5" fill="#8D8D97" /><path d="M9 14v-4a7 7 0 0 1 14 0v4" fill="none" stroke="#8D8D97" strokeWidth="4" strokeLinecap="round" /><circle cx="16" cy="23" r="2.6" fill="#fff" /></g>}
      {earned && <><Spark x={88} y={20} s={1.1} d={0} /><Spark x={12} y={34} s={0.8} d={0.8} /><Spark x={82} y={82} s={0.7} d={1.5} /></>}
    </svg>
  );
}
export const badgeTier = (code: string) => SPEC[code]?.[0] ?? "gold";
