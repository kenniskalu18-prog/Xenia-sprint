/** Treasure chest checkpoint decoration for the learning map. Closed until you pass it, then open with a golden glow. */
export function Chest({ open = false, size = 72 }: { open?: boolean; size?: number }) {
  const id = open ? "chso" : "chsc";
  return (
    <svg width={size} height={size * 0.9} viewBox="0 0 80 72" aria-hidden className="chest">
      <defs>
        <linearGradient id={id + "w"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C98235" /><stop offset="1" stopColor="#8A4C1B" /></linearGradient>
        <linearGradient id={id + "l"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E09A4A" /><stop offset="1" stopColor="#A9611F" /></linearGradient>
        <linearGradient id={id + "g"} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFF0A8" /><stop offset=".5" stopColor="#FFC933" /><stop offset="1" stopColor="#D18F00" /></linearGradient>
        <radialGradient id={id + "x"} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#FFF3B0" /><stop offset="1" stopColor="#FFC933" stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse cx="40" cy="66" rx="30" ry="4.5" fill="#000" opacity=".22" />
      {open ? (<>
        {/* open lid, tipped back */}
        <path d="M14 32 L18 8 Q40 0 62 8 L66 32 Z" fill={`url(#${id}l)`} stroke="#5E3210" strokeWidth="3" strokeLinejoin="round" />
        <path d="M22 28 L24 13 Q40 8 56 13 L58 28 Z" fill="#6B3A12" opacity=".55" />
        <path d="M14 32 L18 8" stroke={`url(#${id}g)`} strokeWidth="5" strokeLinecap="round" />
        <path d="M66 32 L62 8" stroke={`url(#${id}g)`} strokeWidth="5" strokeLinecap="round" />
        <circle cx="40" cy="30" r="22" fill={`url(#${id}x)`} />
        <path d="M33 34 l3 -6 3 6 -3 2z M45 33 l2.5 -5 2.5 5 -2.5 2z" fill="#fff" opacity=".9" />
      </>) : (<>
        <path d="M10 34 V24 Q10 8 40 8 Q70 8 70 24 V34 Z" fill={`url(#${id}l)`} stroke="#5E3210" strokeWidth="3" strokeLinejoin="round" />
        <path d="M18 22 Q22 14 40 13" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="3" strokeLinecap="round" />
        <path d="M22 9.500 V34 M58 9.500 V34" stroke={`url(#${id}g)`} strokeWidth="6" />
      </>)}
      {/* body */}
      <rect x="8" y="32" width="64" height="30" rx="5" fill={`url(#${id}w)`} stroke="#5E3210" strokeWidth="3" />
      <path d="M9 44 H71" stroke="#5E3210" strokeOpacity=".35" strokeWidth="2" />
      <rect x="8" y="32" width="64" height="6" rx="3" fill={`url(#${id}g)`} stroke="#5E3210" strokeWidth="2" />
      <rect x="20" y="33" width="7" height="29" fill={`url(#${id}g)`} stroke="#5E3210" strokeWidth="2" />
      <rect x="53" y="33" width="7" height="29" fill={`url(#${id}g)`} stroke="#5E3210" strokeWidth="2" />
      {/* lock */}
      <rect x="33" y="31" width="14" height="16" rx="4" fill={`url(#${id}g)`} stroke="#5E3210" strokeWidth="2.5" />
      <circle cx="40" cy="38" r="2.4" fill="#5E3210" /><rect x="39" y="38" width="2" height="5" rx="1" fill="#5E3210" />
    </svg>);
}
