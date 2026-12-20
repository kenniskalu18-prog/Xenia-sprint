/** Picture for a clinical level on the map: purple background with a faint medical-cross watermark and a heartbeat line. Drawn in code, same in every theme. */
export function ClinicalArt({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden style={{ display: "block", width: "100%", height: "100%" }}>
      <defs><linearGradient id="ca-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#B58BFF" /><stop offset="1" stopColor="#5B2FC0" /></linearGradient></defs>
      <rect width="100" height="100" fill="url(#ca-bg)" />
      <circle cx="50" cy="50" r="40" fill="none" stroke="#fff" strokeOpacity=".10" strokeWidth="3" />
      <path d="M40 14h20v26h26v20H60v26H40V60H14V40h26z" fill="#fff" fillOpacity=".16" />
      <path d="M10 54h22l7-16 10 30 8-22 5 8h28" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>);
}
