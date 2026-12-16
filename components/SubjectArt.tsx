/** Original vector illustrations for the public landing page (no third-party images). */
const W = { fill: "none", stroke: "#fff", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
export function SubjectArt({ slug }: { slug: "anatomy" | "physiology" | "biochemistry" }) {
  if (slug === "anatomy") {
    const Bone = ({ r }: { r: number }) => (
      <g transform={`translate(120 88) rotate(${r})`}>
        <rect x="-64" y="-8" width="128" height="16" rx="8" fill="#fff" />
        {[-64, 64].map((x) => (<g key={x}><circle cx={x} cy="-9" r="13" fill="#fff" /><circle cx={x} cy="9" r="13" fill="#fff" /></g>))}
        <rect x="-60" y="2" width="120" height="6" rx="3" fill="#6A3FD6" opacity=".14" />
      </g>);
    return (
      <svg viewBox="0 0 240 170" className="w-full h-full" aria-hidden>
        <circle cx="120" cy="88" r="62" fill="#fff" opacity=".12" />
        <g style={{ filter: "drop-shadow(0 6px 0 rgba(60,20,140,.25))" }}><Bone r={34} /><Bone r={-34} /></g>
        <g fill="#fff" opacity=".85"><path d="M36 38l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" /><path d="M204 128l2.500 5.500 5.500 2.500-5.500 2.500-2.500 5.500-2.500-5.500-5.500-2.500 5.500-2.500z" /><circle cx="198" cy="36" r="4" /></g>
      </svg>);
  }
  if (slug === "physiology") return (
    <svg viewBox="0 0 240 170" className="w-full h-full" aria-hidden>
      <path d="M120 140C60 100 40 70 56 46c14-20 46-14 64 10 18-24 50-30 64-10 16 24-4 54-64 94z" fill="#fff" fillOpacity=".92" />
      <path d="M12 98h58l12-26 20 52 18-40 10 14h98" {...W} stroke="#C7303F" strokeWidth="5" />
      <path d="M12 98h58l12-26 20 52 18-40 10 14h98" {...W} strokeWidth="2" opacity=".85" transform="translate(0 -1)" />
    </svg>);
  return (
    <svg viewBox="0 0 240 170" className="w-full h-full" aria-hidden>
      <g {...W} strokeWidth="5" opacity=".95">
        <path d="M120 28l36 21v42l-36 21-36-21V49z" /><path d="M156 49l36-21M156 91l36 21M84 49L48 28M84 91l-36 21M120 133v24" />
      </g>
      <g fill="#fff"><circle cx="120" cy="28" r="9" /><circle cx="192" cy="28" r="9" opacity=".8" /><circle cx="192" cy="112" r="9" /><circle cx="48" cy="28" r="9" opacity=".8" /><circle cx="48" cy="112" r="9" /><circle cx="120" cy="157" r="9" opacity=".8" /></g>
      <path d="M96 70h48" {...W} strokeWidth="4" opacity=".6" /><path d="M96 90h48" {...W} strokeWidth="4" opacity=".6" />
    </svg>);
}
