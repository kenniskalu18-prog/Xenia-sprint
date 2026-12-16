// Xenia Bee: original vector mascot (a bee, not a bird). Poses: welcome, study, celebrate, encourage, congrats.
export type BeePose = "welcome" | "study" | "celebrate" | "encourage" | "congrats";

export function Bee({ pose = "welcome", size = 96, label }: { pose?: BeePose; size?: number; label?: string }) {
  const happy = pose === "celebrate" || pose === "congrats" || pose === "welcome";
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={label ?? `Xenia Bee, ${pose}`} className="shrink-0">
      {/* wings */}
      <ellipse cx="42" cy="38" rx="20" ry="13" transform="rotate(-25 42 38)" fill="#fff" stroke="#111" strokeWidth="3" />
      <ellipse cx="78" cy="38" rx="20" ry="13" transform="rotate(25 78 38)" fill="#fff" stroke="#111" strokeWidth="3" />
      {/* antennae */}
      <path d="M50 30 Q44 14 36 12" stroke="#111" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M70 30 Q76 14 84 12" stroke="#111" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <circle cx="36" cy="12" r="4" fill="#D6AD18" stroke="#111" strokeWidth="2.5" />
      <circle cx="84" cy="12" r="4" fill="#D6AD18" stroke="#111" strokeWidth="2.5" />
      {/* body */}
      <ellipse cx="60" cy="72" rx="34" ry="32" fill="#D6AD18" stroke="#111" strokeWidth="4" />
      <path d="M30 64 Q60 76 90 64" stroke="#111" strokeWidth="7" fill="none" />
      <path d="M32 84 Q60 96 88 84" stroke="#111" strokeWidth="7" fill="none" />
      {/* face */}
      <circle cx="48" cy="52" r="6" fill="#fff" stroke="#111" strokeWidth="2.5" />
      <circle cx="72" cy="52" r="6" fill="#fff" stroke="#111" strokeWidth="2.5" />
      <circle cx={pose === "study" ? 48 : 49} cy={pose === "study" ? 55 : 53} r="2.6" fill="#111" />
      <circle cx={pose === "study" ? 72 : 73} cy={pose === "study" ? 55 : 53} r="2.6" fill="#111" />
      {pose === "encourage" && <path d="M42 44 Q48 41 54 44 M66 44 Q72 41 78 44" stroke="#111" strokeWidth="2.5" fill="none" strokeLinecap="round" />}
      {happy ? (
        <path d="M50 62 Q60 72 70 62" stroke="#111" strokeWidth="3" fill="none" strokeLinecap="round" />
      ) : (
        <path d="M52 66 Q60 63 68 66" stroke="#111" strokeWidth="3" fill="none" strokeLinecap="round" />
      )}
      {/* props */}
      {pose === "study" && (
        <g>
          <rect x="34" y="88" width="52" height="22" rx="3" fill="#fff" stroke="#111" strokeWidth="3" />
          <path d="M60 88 V110" stroke="#111" strokeWidth="3" />
          <path d="M40 96 H54 M66 96 H80 M40 102 H54 M66 102 H80" stroke="#D6AD18" strokeWidth="2.5" />
        </g>
      )}
      {pose === "celebrate" && (
        <g stroke="#111" strokeWidth="3" strokeLinecap="round">
          <path d="M28 76 L14 58" /><path d="M92 76 L106 58" />
          <path d="M10 30 l4 4 M20 20 v6 M104 24 l-4 4 M112 40 h-6" stroke="#D6AD18" strokeWidth="3.5" />
        </g>
      )}
      {pose === "congrats" && (
        <g>
          <path d="M60 100 L52 118 L60 112 L68 118 Z" fill="#111" />
          <circle cx="60" cy="98" r="9" fill="#fff" stroke="#111" strokeWidth="3" />
          <path d="M60 92 l2 4 4 .6 -3 3 .8 4 -3.8 -2 -3.8 2 .8 -4 -3 -3 4 -.6z" fill="#D6AD18" />
        </g>
      )}
      {pose === "encourage" && (
        <g stroke="#111" strokeWidth="3" strokeLinecap="round" fill="none"><path d="M92 82 q12 -2 14 -12" /><path d="M104 66 l4 -4 4 5" /></g>
      )}
    </svg>
  );
}
