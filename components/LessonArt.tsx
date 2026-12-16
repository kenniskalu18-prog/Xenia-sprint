const SEC_COLORS = ["#1CB0F6", "#CE82FF", "#FF9600", "#FF4B4B", "#00B894", "#FF6FB5", "#4C6EF5", "#8E5BD9", "#F2B100", "#0FA3A3"];

type Kind = "nerve" | "vessel" | "heart" | "joint" | "bone" | "muscle" | "foot" | "molecule" | "cell" | "book";

function kindOf(title: string): Kind {
  const t = title.toLowerCase();
  if (/nerve|plexus|dermatome|sensory|neuro|reflex|autonomic|synap/.test(t)) return "nerve";
  if (/heart|cardiac|ecg|pressure/.test(t)) return "heart";
  if (/vein|vessel|arter|lymph|blood|circulat|haem|hem|plasma|clot|coagul/.test(t)) return "vessel";
  if (/joint|knee|menisc|ligament|elbow|shoulder|ankle/.test(t)) return "joint";
  if (/bone|femur|tibia|pelvi|skull|skelet|vertebr|clavicle|scapula|humerus|radius|ulna/.test(t)) return "bone";
  if (/muscle|compartment|hamstring|quadricep|gluteal|thigh|contraction/.test(t)) return "muscle";
  if (/foot|sole|arch/.test(t)) return "foot";
  if (/cell|membrane|organelle|osmosis|transport|nucle/.test(t)) return "cell";
  if (/acid|lipid|carbohydrate|glucose|protein|amino|enzyme|ph |buffer|vitamin|molecul|metabol/.test(t)) return "molecule";
  return "book";
}

const S = { fill: "none", stroke: "#fff", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function Glyph({ k }: { k: Kind }) {
  switch (k) {
    case "bone": return (<g {...S}><path d="M7.5 16.5 16.5 7.5" /><circle cx="6" cy="18" r="2" /><circle cx="4.6" cy="14.6" r="1.6" /><circle cx="18" cy="6" r="2" /><circle cx="19.4" cy="9.4" r="1.6" /></g>);
    case "joint": return (<g {...S}><path d="M4 5 10 11" /><path d="M14 13 20 19" /><circle cx="12" cy="12" r="3" /></g>);
    case "muscle": return (<g {...S}><path d="M3 12h3" /><path d="M18 12h3" /><path d="M6 12c2-5 10-5 12 0-2 5-10 5-12 0Z" /><path d="M9.5 12c1-1.6 4-1.6 5 0" /></g>);
    case "nerve": return (<g {...S}><path d="M12 21V11" /><path d="M12 11 6 5" /><path d="M12 11l6-6" /><path d="M12 15l-5-1" /><circle cx="6" cy="5" r="1.2" /><circle cx="18" cy="5" r="1.2" /><circle cx="7" cy="14" r="1.2" /></g>);
    case "vessel": return (<g {...S}><path d="M12 3C8 8.5 6 11 6 14.5a6 6 0 0 0 12 0C18 11 16 8.5 12 3Z" /></g>);
    case "heart": return (<g {...S}><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.4A4 4 0 0 1 19 10c0 5.600-7 10-7 10Z" /></g>);
    case "foot": return (<g {...S}><path d="M8 19c-1-3-1-7 1.500-10 2-2.300 5-1.500 5.500 1.500.4 2.500-.5 4 1 6 .8 1.200.3 2.500-1.500 2.500Z" /><circle cx="17" cy="5.500" r=".9" /><circle cx="14.500" cy="4.200" r=".9" /><circle cx="12" cy="4.200" r=".9" /></g>);
    case "cell": return (<g {...S}><circle cx="12" cy="12" r="8" /><circle cx="10" cy="11" r="2.500" /></g>);
    case "molecule": return (<g {...S}><path d="M12 3l7 4v8l-7 4-7-4V7z" /><circle cx="12" cy="11" r="2" /></g>);
    default: return (<g {...S}><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3Z" /><path d="M5 17a3 3 0 0 1 3-3h11" /></g>);
  }
}

/** A clean, distinct tile for a lesson that has no figure of its own, so no two nodes repeat the same picture. */
export default function LessonArt({ title, index }: { title: string; index: number }) {
  const c = SEC_COLORS[index % SEC_COLORS.length];
  const k = kindOf(title);
  return (
    <svg className="np-img np-art" viewBox="0 0 48 48" role="img" aria-hidden style={{ background: `radial-gradient(circle at 35% 25%, ${c}, ${c}cc 60%, ${c})` }}>
      <circle cx="24" cy="24" r="21" fill="rgba(255,255,255,.14)" />
      <g transform="translate(8 8) scale(1.333)"><Glyph k={k} /></g>
    </svg>
  );
}
