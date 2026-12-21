/** Picture for a clinical level on the map: the topic picture on a purple background, with a faint copy of the same picture behind it as a watermark. Same in every theme. */
export function ClinicalArt({ src, className = "" }: { src?: string; className?: string }) {
  return (
    <span className={className} aria-hidden style={{ position: "absolute", inset: 0, display: "block", overflow: "hidden", background: "linear-gradient(145deg,#B58BFF,#5B2FC0)" }}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <circle cx="50" cy="50" r="42" fill="none" stroke="#fff" strokeOpacity=".12" strokeWidth="3" />
        <path d="M40 10h20v28h28v24H60v28H40V62H12V38h28z" fill="#fff" fillOpacity=".14" />
      </svg>
      {src && (<>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" decoding="async" draggable={false} style={{ position: "absolute", left: "-18%", top: "-18%", width: "136%", height: "136%", objectFit: "cover", opacity: 0.16, filter: "grayscale(1) brightness(2)", mixBlendMode: "screen" }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" decoding="async" draggable={false} style={{ position: "absolute", inset: "12%", width: "76%", height: "76%", objectFit: "contain", filter: "drop-shadow(0 2px 3px rgba(40,10,100,.45))" }} />
      </>)}
    </span>);
}

/** Picture for the final boss: gold with white sunburst rays, the module picture in the middle and a faint copy behind it. The trophy floats above the node (see BossTrophy). Same in every theme. */
export function BossArt({ src }: { src?: string }) {
  const rays = Array.from({ length: 12 }, (_, k) => { const a = (k * 30 * Math.PI) / 180, b = ((k * 30 + 13) * Math.PI) / 180; return `M50 50 L${(50 + 70 * Math.cos(a)).toFixed(1)} ${(50 + 70 * Math.sin(a)).toFixed(1)} L${(50 + 70 * Math.cos(b)).toFixed(1)} ${(50 + 70 * Math.sin(b)).toFixed(1)}Z`; }).join("");
  return (
    <span aria-hidden style={{ position: "absolute", inset: 0, display: "block", overflow: "hidden", background: "radial-gradient(circle at 50% 35%,#FFF0A0,#FFC800 58%,#C98A00)" }}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <path d={rays} fill="#fff" fillOpacity=".34" />
        <circle cx="50" cy="50" r="44" fill="none" stroke="#8A5A00" strokeOpacity=".35" strokeWidth="2.500" />
      </svg>
      {src && (<>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" decoding="async" draggable={false} style={{ position: "absolute", left: "-18%", top: "-18%", width: "136%", height: "136%", objectFit: "cover", opacity: 0.14, filter: "grayscale(1) brightness(2)", mixBlendMode: "screen" }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" decoding="async" draggable={false} style={{ position: "absolute", inset: "14%", width: "72%", height: "72%", objectFit: "contain", filter: "drop-shadow(0 2px 3px rgba(90,50,0,.55))" }} />
      </>)}
    </span>);
}

/** Gold trophy that floats above the final boss of every module (the clinical levels have a shield in the same place). */
export function BossTrophy({ id, className = "boss-trophy", style }: { id: string; className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 64 64" aria-hidden>
      <defs>
        <linearGradient id={`tg-${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFF4B0" /><stop offset=".45" stopColor="#FFC800" /><stop offset="1" stopColor="#C98A00" /></linearGradient>
        <linearGradient id={`tb-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B5651D" /><stop offset="1" stopColor="#7A3E0E" /></linearGradient>
      </defs>
      <path d="M17 12H8c-1.600 0-2.400 1.500-2 3 1.200 7 5.500 12.500 12 14.500" fill="none" stroke="#C98A00" strokeWidth="4.500" strokeLinecap="round" />
      <path d="M47 12h9c1.600 0 2.400 1.500 2 3-1.200 7-5.500 12.500-12 14.500" fill="none" stroke="#C98A00" strokeWidth="4.500" strokeLinecap="round" />
      <path d="M16 6h32v14c0 11-6.500 19-16 19S16 31 16 20z" fill={`url(#tg-${id})`} stroke="#8A5A00" strokeWidth="2" strokeLinejoin="round" />
      <path d="m32 13 2.600 5.300 5.800.8-4.200 4.100 1 5.800L32 26.300 26.800 29l1-5.800-4.200-4.100 5.800-.8z" fill="#fff" fillOpacity=".92" />
      <path d="M21 10v10c0 6 2.400 10.500 6 13" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="2.500" strokeLinecap="round" />
      <path d="M28 39h8v7h-8z" fill="#E0A800" stroke="#8A5A00" strokeWidth="1.500" />
      <path d="M20 46h24l2 6H18z" fill={`url(#tb-${id})`} stroke="#5A2A06" strokeWidth="1.500" strokeLinejoin="round" />
      <rect x="22" y="52" width="20" height="6" rx="2" fill="#FFC800" stroke="#8A5A00" strokeWidth="1.500" />
    </svg>);
}
