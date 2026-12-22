/** The Xenia Sprint mark: a honeycomb cell with three speed waves in it, the name beneath. Pure SVG, no image file. */
const hex = (cx: number, cy: number, r: number) => Array.from({ length: 6 }, (_, i) => { const a = (Math.PI / 3) * i - Math.PI / 2; return `${i ? "L" : "M"}${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(" ") + "Z";

export function SplashMark({ animate = true, text = true }: { animate?: boolean; text?: boolean }) {
  const pop = (d: number) => (animate ? { transformBox: "fill-box" as const, transformOrigin: "center", opacity: 0, animation: `xs-pop .55s ${d}s cubic-bezier(.2,1.3,.4,1) forwards` } : undefined);
  const wave = (y: number, d: number) => (
    <path d={`M118 ${y} q 15 -17 30 0 t 30 0 t 30 0 t 30 0`} fill="none" stroke="#FFC800" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round"
      style={animate ? { strokeDasharray: 200, strokeDashoffset: 200, animation: `xs-wave .6s ${d}s ease-out forwards` } : undefined} />
  );
  return (
    <svg viewBox="0 0 360 440" role="img" aria-label="Xenia Sprint" style={{ width: "min(78vw, 340px)", height: "auto", overflow: "visible" }}>
      <path d={hex(286, 70, 40)} fill="#fff" stroke="#111" strokeWidth="8" strokeLinejoin="round" style={pop(0.5)} />
      <path d={hex(66, 262, 34)} fill="none" stroke="#111" strokeWidth="8" strokeLinejoin="round" style={pop(0.6)} />
      <path d={hex(300, 270, 24)} fill="#111" stroke="#111" strokeWidth="8" strokeLinejoin="round" style={pop(0.7)} />
      <path d={hex(180, 160, 108)} fill="#111" stroke="#111" strokeWidth="10" strokeLinejoin="round" style={pop(0)} />
      <path d={hex(180, 160, 90)} fill="none" stroke="#FFC800" strokeWidth="4" strokeLinejoin="round" opacity=".55" style={pop(0.1)} />
      {wave(122, 0.45)}{wave(160, 0.6)}{wave(198, 0.75)}
      {text && (<g fontFamily="var(--font-nunito), system-ui, sans-serif" fontWeight="900" textAnchor="middle">
        <text x="180" y="372" fontSize="84" fill="#111" letterSpacing="-2" style={animate ? { opacity: 0, animation: "xs-rise .5s .8s ease-out forwards" } : undefined}>Xenia</text>
        <text x="180" y="425" fontSize="46" fill="#fff" stroke="#111" strokeWidth="6" paintOrder="stroke" strokeLinejoin="round" letterSpacing="9" style={animate ? { opacity: 0, animation: "xs-rise .5s .95s ease-out forwards" } : undefined}>SPRINT</text>
      </g>)}
    </svg>
  );
}
