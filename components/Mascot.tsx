import { Bee } from "@/components/Bee";

export type CharName = "beaker" | "blitz" | "capsule" | "cranio" | "femo" | "flexo" | "germina" | "heartley" | "helix" | "lungo" | "mito" | "nephra" | "neura" | "optic" | "scopey" | "stetho";
const SIZES: Record<CharName, [number, number]> = {"beaker": [196, 256], "blitz": [241, 317], "capsule": [196, 283], "cranio": [205, 273], "femo": [185, 296], "flexo": [245, 259], "germina": [237, 270], "heartley": [214, 237], "helix": [215, 262], "lungo": [237, 251], "mito": [228, 261], "nephra": [219, 253], "neura": [229, 247], "optic": [219, 230], "scopey": [218, 292], "stetho": [223, 311]};
export const CHAR_NAMES = Object.keys(SIZES) as CharName[];
const LABEL: Record<CharName, string> = { blitz: "Blitz", heartley: "Heartley", neura: "Neura", femo: "Femo", lungo: "Lungo", nephra: "Nephra", flexo: "Flexo", mito: "Mito", helix: "Helix", beaker: "Beaker", scopey: "Scopey", cranio: "Cranio", optic: "Optic", capsule: "Capsule", germina: "Germina", stetho: "Professor Stetho" };
const MOTION = ["mx-bob", "mx-sway", "mx-hop"];
/** One of the 3D Xenia characters. `size` is the rendered height in px. Motion picks a gentle idle loop. */
export function Mascot({ name, size = 96, motion, label, still = false }: { name: CharName; size?: number; motion?: "bob" | "sway" | "hop"; label?: string; still?: boolean }) {
  const [w, h] = SIZES[name] ?? SIZES.blitz;
  const m = motion ? `mx-${motion}` : MOTION[name.length % 3];
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/mascot/chars/${name}.webp`} alt={label ?? LABEL[name]} width={Math.round((size * w) / h)} height={size} className={`shrink-0 object-contain ${still ? "" : `mx ${m}`}`} style={{ height: size, width: "auto" }} draggable={false} />;
}
export { Bee };
/** A character picked from a stable key, so the same question or achievement always shows the same face. */
export function pickChar(key: string | number, skip: CharName[] = []): CharName {
  const pool = CHAR_NAMES.filter((c) => !skip.includes(c));
  let h = 0; for (const ch of String(key)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return pool[h % pool.length];
}

/** A character that pops over the top edge of the answer sheet on roughly one question in three. */
export function FbMascot({ id, ok }: { id: string; ok: boolean }) {
  let h = 0; for (const ch of id) h = (h * 17 + ch.charCodeAt(0)) >>> 0;
  if (h % 3 !== 0) return null;
  return (<span className="fb-mascot" aria-hidden>{ok ? <Mascot name={pickChar(id, ["germina"])} size={84} motion="hop" label="" /> : <Bee pose="encourage" size={84} label="" />}</span>);
}
