export type ChestTier = "common" | "rare" | "epic" | "mega";
const TIERS: Record<ChestTier, { body: string; stripe: string; frame: string; hi: string; foot: string; lock: string }> = {
  common: { body: "#C77F2A", stripe: "#A8661C", frame: "#E8B98A", hi: "#F8D4B0", foot: "#D49E6E", lock: "#E8B98A" },
  rare: { body: "#4A9BEA", stripe: "#3585D6", frame: "#FFC800", hi: "#FFE57A", foot: "#F2B300", lock: "#FFC800" },
  epic: { body: "#8B5CF6", stripe: "#7140DB", frame: "#FFC800", hi: "#FFE57A", foot: "#F2B300", lock: "#FFC800" },
  mega: { body: "#FF6A3D", stripe: "#E54E22", frame: "#FFC800", hi: "#FFE57A", foot: "#F2B300", lock: "#FFC800" },
};
const Spark = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 -7 C1 -2 2 -1 7 0 C2 1 1 2 0 7 C-1 2 -2 1 -7 0 C-2 -1 -1 -2 0 -7Z" fill="#fff" opacity=".95" />);

/** Flat, chunky treasure chest for the learning map. Full colour + sparkles once passed; muted until then. */
export function Chest({ tier = "rare", open = false, size = 84 }: { tier?: ChestTier; open?: boolean; size?: number }) {
  const c = TIERS[tier];
  return (
    <svg width={size} height={size * 0.88} viewBox="0 0 120 106" aria-hidden className="chest" style={open ? undefined : { filter: "grayscale(.85) brightness(1.02)", opacity: 0.8 }}>
      {/* soft base plate */}
      <rect x="20" y="62" width="84" height="38" rx="9" fill={c.body} opacity=".22" />
      {/* inside */}
      <path d="M30 18 Q60 34 90 18 V86 H30 Z" fill={c.body} />
      <rect x="30" y="38" width="60" height="5" fill={c.stripe} /><rect x="30" y="78" width="60" height="5" fill={c.stripe} />
      {/* pillars */}
      <rect x="14" y="12" width="22" height="76" rx="9" fill={c.frame} />
      <rect x="14" y="12" width="22" height="15" rx="8" fill={c.hi} />
      <rect x="84" y="12" width="22" height="76" rx="9" fill={c.frame} />
      <rect x="84" y="12" width="22" height="15" rx="8" fill={c.hi} />
      {/* feet */}
      <rect x="16" y="82" width="20" height="16" rx="6" fill={c.foot} /><rect x="84" y="82" width="20" height="16" rx="6" fill={c.foot} />
      {/* band */}
      <rect x="10" y="48" width="100" height="24" rx="8" fill={c.frame} />
      <rect x="10" y="48" width="100" height="8" rx="6" fill={c.hi} />
      <rect x="12" y="67" width="96" height="5" rx="2.500" fill="#000" opacity=".1" />
      {/* lock plate */}
      <rect x="45" y="41" width="30" height="32" rx="12" fill={c.lock} stroke="#00000022" strokeWidth="3" />
      <circle cx="60" cy="53" r="6" fill="#fff" /><path d="M56 56 H64 L66 67 H54 Z" fill="#fff" />
      {open && <><Spark x={12} y={10} s={1.1} /><Spark x={110} y={22} s={.9} /><Spark x={104} y={4} s={.6} /></>}
    </svg>);
}
