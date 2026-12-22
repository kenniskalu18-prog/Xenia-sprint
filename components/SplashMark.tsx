/** The Xenia Sprint mark: three speed waves trailing the running bee, the name in front. Black on golden yellow. */
export function SplashMark({ animate = true }: { animate?: boolean }) {
  const wave = (y: number, w: number, d: number) => (
    <path d={`M${14 - w} ${y} q 12 -14 24 0 t 24 0 t 24 0`} fill="none" stroke="#111" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round"
      style={animate ? { strokeDasharray: 400, animation: `xs-wave .7s ${d}s ease-out both` } : undefined} />
  );
  return (
    <svg viewBox="0 0 490 230" role="img" aria-label="Xenia Sprint" style={{ width: "min(94vw, 420px)", height: "auto", overflow: "visible" }}>
      <g transform="translate(6 56)">{wave(0, 6, 0.05)}{wave(46, -14, 0.2)}{wave(92, 6, 0.35)}</g>
      <image href="/mascot/sprint.webp" x="96" y="8" width="170" height="190" style={animate ? { animation: "xs-pop .5s .1s cubic-bezier(.2,1.3,.4,1) both", transformBox: "fill-box", transformOrigin: "center" } : undefined} />
      <g transform="skewX(-9)" fontFamily="var(--font-nunito), system-ui, sans-serif" fontWeight="900">
        <text x="290" y="108" fontSize="84" fill="#111" letterSpacing="-2" style={animate ? { animation: "xs-rise .5s .35s ease-out both" } : undefined}>Xenia</text>
        <text x="298" y="184" fontSize="72" fill="#fff" stroke="#111" strokeWidth="5" paintOrder="stroke" strokeLinejoin="round" letterSpacing="-1" style={animate ? { animation: "xs-rise .5s .5s ease-out both" } : undefined}>Sprint</text>
      </g>
    </svg>
  );
}
