import { Bee, type BeePose } from "@/components/Bee";

export const AVATAR_POSES: BeePose[] = ["welcome", "study", "celebrate", "encourage", "congrats", "sprint"];
// Each bee pose gets its own colourful backdrop so avatars feel distinct.
const BACKDROP: Record<string, string> = {
  welcome: "radial-gradient(circle at 30% 20%, #FFF2A8, #FFC800 70%)",
  study: "radial-gradient(circle at 30% 20%, #E3D4FF, #8B5CF6 80%)",
  celebrate: "radial-gradient(circle at 30% 20%, #FFD0D6, #EF4B5A 80%)",
  encourage: "radial-gradient(circle at 30% 20%, #CFE0FF, #2F6BFF 80%)",
  congrats: "radial-gradient(circle at 30% 20%, #C9F7D6, #1E9E5A 80%)",
  sprint: "radial-gradient(circle at 30% 20%, #FFE0B8, #FF8A1F 80%)",
};
const URL_RE = /^[0-9a-f-]{36}\/[0-9]{10,16}\.jpg$/;
export function avatarUrl(a: string | null | undefined) {
  return a && URL_RE.test(a) ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${a}` : null;
}
/** Round profile picture with a spinning gold ring: an uploaded photo, a Xenia Bee pose on a colourful backdrop, or the first letter. */
export function Avatar({ avatar, name, size = 40, live = false, crown = false }: { avatar?: string | null; name: string; size?: number; live?: boolean; crown?: boolean }) {
  const url = avatarUrl(avatar);
  const pose = (avatar ?? "").startsWith("bee-") ? ((avatar as string).slice(4) as BeePose) : null;
  const ring = Math.max(2, Math.round(size * 0.065));
  const isBee = !url && pose && AVATAR_POSES.includes(pose);
  return (
    <span className="avatar relative inline-block shrink-0" style={{ width: size, height: size }}>
      {crown && <span className="absolute left-1/2 -translate-x-1/2 -top-[38%] text-[0px]" aria-hidden><svg width={size * 0.5} height={size * 0.38} viewBox="0 0 24 18"><path d="M2 16 1 4l6 5 5-8 5 8 6-5-1 12z" fill="#FFC800" stroke="#D9A600" strokeWidth="1.4" strokeLinejoin="round" /></svg></span>}
      <span className={`avatar-ring absolute inset-0 rounded-full ${live ? "is-live" : ""}`} />
      <span className="absolute rounded-full overflow-hidden grid place-items-center bg-white" style={{ inset: ring, background: isBee ? BACKDROP[pose as string] : "linear-gradient(135deg,#FFF6CF,#FFE680)" }}>
        {url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={url} alt="" width={size} height={size} className="size-full object-cover" />
          : isBee ? <span className="avatar-bee absolute left-1/2" style={{ top: size * 0.04, marginLeft: -(size * 1.1) / 2 }}><Bee pose={pose as BeePose} size={size * 1.1} label="" /></span>
          : <span className="font-black text-gold-deep" style={{ fontSize: size * 0.45 }}>{name.slice(0, 1).toUpperCase()}</span>}
      </span>
    </span>
  );
}
