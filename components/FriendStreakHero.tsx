import { Mascot } from "@/components/Mascot";

/** Orange banner: two of our own characters side by side holding hands, with a flame behind them. */
export function FriendStreakHero({ bare }: { bare?: boolean } = {}) {
  return (<div className={`relative overflow-hidden ${bare ? "" : "-mx-4 -mt-1"}`} style={{ background: bare ? undefined : "linear-gradient(180deg,#FF7A2F,#F0552B)", height: 190 }} aria-hidden>
    <svg className="absolute left-1/2 top-3 -translate-x-1/2" width="230" height="190" viewBox="0 0 230 190">
      <path d="M115 6c8 30 52 48 52 96a52 52 0 0 1-104 0c0-22 10-34 20-44 4 10 12 18 22 18-2-30-8-52 10-70z" fill="#FFB020" stroke="#FFE066" strokeWidth="6" strokeLinejoin="round" opacity=".95" />
      <path d="M115 78c14 12 24 22 24 38a24 24 0 0 1-48 0c0-16 14-26 24-38z" fill="#FFE9A8" />
    </svg>
    <div className="absolute inset-x-0 bottom-0 flex items-end justify-center" style={{ gap: 6 }}>
      <div style={{ transform: "translateY(8px) rotate(-3deg)" }}><Mascot name="stetho" size={124} label="" still /></div>
      <span className="relative z-10 mb-6 block h-4 w-9 rounded-full" style={{ background: "#FFD9B0", marginInline: -16, boxShadow: "0 2px 0 rgba(0,0,0,.15)" }} />
      <div style={{ transform: "translateY(8px) rotate(3deg)" }}><Mascot name="flexo" size={124} label="" still /></div>
    </div>
  </div>);
}
