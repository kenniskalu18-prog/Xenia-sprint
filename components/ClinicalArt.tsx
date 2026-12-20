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

/** Picture for the final boss: red and gold with the module picture as a watermark and a crown. */
export function BossArt({ src }: { src?: string }) {
  return (
    <span aria-hidden style={{ position: "absolute", inset: 0, display: "block", overflow: "hidden", background: "radial-gradient(circle at 50% 35%,#FF6B6B,#B5202F 70%,#6E0F1B)" }}>
      {src && (/* eslint-disable-next-line @next/next/no-img-element */ <img src={src} alt="" decoding="async" draggable={false} style={{ position: "absolute", inset: "-8%", width: "116%", height: "116%", objectFit: "cover", opacity: 0.2, filter: "grayscale(1) brightness(1.8)", mixBlendMode: "screen" }} />)}
      <svg viewBox="0 0 100 100" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <path d="M22 66 16 34l18 14 16-22 16 22 18-14-6 32z" fill="#FFC800" stroke="#D9A600" strokeWidth="3" strokeLinejoin="round" />
        <rect x="22" y="68" width="56" height="9" rx="3" fill="#FFC800" stroke="#D9A600" strokeWidth="3" />
        <circle cx="50" cy="22" r="4" fill="#fff" /><circle cx="16" cy="32" r="3.500" fill="#fff" /><circle cx="84" cy="32" r="3.500" fill="#fff" />
      </svg>
    </span>);
}
