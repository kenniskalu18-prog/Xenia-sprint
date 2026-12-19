import { Bee, type BeePose } from "@/components/Bee";
import { Mascot, CHAR_NAMES, type CharName } from "@/components/Mascot";

export const AVATAR_POSES: BeePose[] = ["welcome", "study", "celebrate", "encourage", "congrats", "sprint"];
// Each bee pose gets its own colourful backdrop so avatars feel distinct.
const INITIAL_BG = ["#7C5CFC", "#1CB0F6", "#58CC02", "#FF9600", "#FF4B4B", "#CE82FF", "#00CD9C", "#FF86D0"];
const initialBg = (name: string) => INITIAL_BG[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % INITIAL_BG.length];
const BACKDROP: Record<string, string> = {
  welcome: "radial-gradient(circle at 30% 20%, #FFF2A8, #FFC800 70%)",
  study: "radial-gradient(circle at 30% 20%, #E3D4FF, #8B5CF6 80%)",
  celebrate: "radial-gradient(circle at 30% 20%, #FFD0D6, #EF4B5A 80%)",
  encourage: "radial-gradient(circle at 30% 20%, #CFE0FF, #2F6BFF 80%)",
  congrats: "radial-gradient(circle at 30% 20%, #C9F7D6, #1E9E5A 80%)",
  sprint: "radial-gradient(circle at 30% 20%, #FFE0B8, #FF8A1F 80%)",
};
const CHAR_BG: Record<string, string> = {
  blitz: "radial-gradient(circle at 30% 20%, #FFF2A8, #FFC800 75%)", heartley: "radial-gradient(circle at 30% 20%, #FFD0D6, #EF4B5A 80%)", neura: "radial-gradient(circle at 30% 20%, #FFD9EC, #E86AB0 80%)",
  femo: "radial-gradient(circle at 30% 20%, #D6F5C8, #58CC02 80%)", lungo: "radial-gradient(circle at 30% 20%, #FFE0D6, #F08A70 80%)", nephra: "radial-gradient(circle at 30% 20%, #FFD2C4, #B5432E 80%)",
  flexo: "radial-gradient(circle at 30% 20%, #FFE0B8, #FF8A1F 80%)", mito: "radial-gradient(circle at 30% 20%, #FFF0A8, #FFB020 80%)", helix: "radial-gradient(circle at 30% 20%, #CFE0FF, #2F6BFF 80%)",
  beaker: "radial-gradient(circle at 30% 20%, #D8F8B0, #7ACC1F 80%)", scopey: "radial-gradient(circle at 30% 20%, #C8F1F5, #1AA6B7 80%)", cranio: "radial-gradient(circle at 30% 20%, #E3D4FF, #8B5CF6 80%)",
  optic: "radial-gradient(circle at 30% 20%, #CFE6FF, #1CB0F6 80%)", capsule: "radial-gradient(circle at 30% 20%, #E3D4FF, #7A3CE0 80%)", germina: "radial-gradient(circle at 30% 20%, #E8FFB0, #86D420 80%)", stetho: "radial-gradient(circle at 30% 20%, #F0F3F8, #8FA0B8 80%)",
};
const URL_RE = /^[0-9a-f-]{36}\/[0-9]{10,16}\.jpg$/;
/** The avatar value may carry a bought frame after a "|", like "bee-neura|aurora". */
export const splitAv = (a: string | null | undefined) => { const [base = "", frame = ""] = (a ?? "").split("|"); return { base, frame }; };
export function avatarUrl(a0: string | null | undefined) {
  const a = splitAv(a0).base;
  return a && URL_RE.test(a) ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${a}` : null;
}
/** Round profile picture with a spinning gold ring: an uploaded photo, a Xenia Bee pose on a colourful backdrop, or the first letter. */
export function Avatar({ avatar, name, size = 40, live = false, crown = false, plain = false }: { avatar?: string | null; name: string; size?: number; live?: boolean; crown?: boolean; plain?: boolean }) {
  const url = avatarUrl(avatar);
  const { base, frame } = splitAv(avatar);
  const pose = base.startsWith("bee-") ? (base.slice(4) as BeePose) : null;
  const ring = plain ? 0 : Math.max(2, Math.round(size * 0.065));
  const isChar = !url && !!pose && (CHAR_NAMES as string[]).includes(pose as string);
  const isBee = !url && !!pose && AVATAR_POSES.includes(pose);
  return (
    <span className="avatar relative inline-block shrink-0" style={{ width: size, height: size }}>
      {crown && <span className="absolute left-1/2 -translate-x-1/2 -top-[38%] text-[0px]" aria-hidden><svg width={size * 0.5} height={size * 0.38} viewBox="0 0 24 18"><path d="M2 16 1 4l6 5 5-8 5 8 6-5-1 12z" fill="#FFC800" stroke="#D9A600" strokeWidth="1.4" strokeLinejoin="round" /></svg></span>}
      {!plain && <span className={`avatar-ring absolute inset-0 rounded-full ${live ? "is-live" : ""} ${frame ? "frame-" + frame : ""}`} />}
      <span className="absolute rounded-full overflow-hidden grid place-items-center bg-white" style={{ inset: ring, background: isChar ? CHAR_BG[pose as string] : isBee ? BACKDROP[pose as string] : initialBg(name) }}>
        {url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={url} alt="" width={size} height={size} className="size-full object-cover" />
          : isChar ? <span className="absolute left-1/2" style={{ top: size * 0.1, marginLeft: -(size * 0.85) / 2 }}><Mascot name={pose as CharName} size={size * 0.85} label="" still /></span>
          : isBee ? <span className="avatar-bee absolute left-1/2" style={{ top: size * 0.04, marginLeft: -(size * 1.1) / 2 }}><Bee pose={pose as BeePose} size={size * 1.1} label="" still /></span>
          : <span className="font-black" style={{ fontSize: size * 0.5, color: "#fff" }}>{name.trim().slice(0, 1).toUpperCase()}</span>}
      </span>
    </span>
  );
}

/** A profile picture that fills a whole square: the uploaded photo, or a character on its colour. */
export function AvatarFill({ avatar, name }: { avatar?: string | null; name: string }) {
  const url = avatarUrl(avatar);
  const pose = splitAv(avatar).base.startsWith("bee-") ? splitAv(avatar).base.slice(4) : "";
  const isChar = (CHAR_NAMES as string[]).includes(pose);
  const isBee = AVATAR_POSES.includes(pose as BeePose);
  if (url) return /* eslint-disable-next-line @next/next/no-img-element */ <img src={url} alt="" className="size-full object-cover" />;
  return (<div className="size-full relative overflow-hidden" style={{ background: isChar ? CHAR_BG[pose] : isBee ? BACKDROP[pose] : initialBg(name) }}>
    {isChar ? <div className="absolute inset-x-0 bottom-0 grid place-items-end justify-center" style={{ height: "108%", bottom: "-6%" }}><div className="fill-char"><Mascot name={pose as CharName} size={330} label="" /></div></div>
      : isBee ? <div className="absolute inset-x-0 bottom-0 grid place-items-end justify-center" style={{ height: "108%", bottom: "-6%" }}><div className="fill-char"><Bee pose={pose as BeePose} size={340} label="" /></div></div>
      : <span className="absolute inset-0 grid place-items-center font-black" style={{ fontSize: 140, color: "#fff" }}>{name.trim().slice(0, 1).toUpperCase()}</span>}
  </div>);
}
