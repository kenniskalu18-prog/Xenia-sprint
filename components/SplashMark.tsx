/** The Xenia Sprint mark: three speed waves, like the bee running, beside the name. Black on golden yellow. Pure SVG, no image file. */
export function SplashMark({ animate = true }: { animate?: boolean }) {
  const wave = (y: number, w: number, d: number) => (
    <path d={`M${60 - w} ${y} q 14 -16 28 0 t 28 0 t 28 0 t 28 0`} fill="none" stroke="#111" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round"
      style={animate ? { strokeDasharray: 400, strokeDashoffset: 400, animation: `xs-wave .7s ${d}s ease-out forwards` } : undefined} />
  );
  return (
    <svg viewBox="10 0 430 220" role="img" aria-label="Xenia Sprint" style={{ width: "min(84vw, 380px)", height: "auto", overflow: "visible" }}>
      <g transform="translate(0 46)">{wave(0, 36, 0.05)}{wave(46, 14, 0.2)}{wave(92, 36, 0.35)}</g>
      <g transform="skewX(-9)" fontFamily="var(--font-nunito), system-ui, sans-serif" fontWeight="900">
        <text x="196" y="108" fontSize="96" fill="#111" letterSpacing="-2" style={animate ? { opacity: 0, animation: "xs-rise .5s .35s ease-out forwards" } : undefined}>Xenia</text>
        <text x="206" y="188" fontSize="82" fill="#fff" stroke="#111" strokeWidth="5" paintOrder="stroke" strokeLinejoin="round" letterSpacing="-1" style={animate ? { opacity: 0, animation: "xs-rise .5s .5s ease-out forwards" } : undefined}>Sprint</text>
      </g>
    </svg>
  );
}
