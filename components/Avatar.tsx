import { Bee, type BeePose } from "@/components/Bee";

export const AVATAR_POSES: BeePose[] = ["welcome", "study", "celebrate", "encourage", "congrats", "sprint"];
const URL_RE = /^[0-9a-f-]{36}\/[0-9]{10,16}\.jpg$/;
export function avatarUrl(a: string | null | undefined) {
  return a && URL_RE.test(a) ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${a}` : null;
}
/** Round profile picture: an uploaded photo, a Xenia Bee pose, or the first letter as a fallback. */
export function Avatar({ avatar, name, size = 40 }: { avatar?: string | null; name: string; size?: number }) {
  const url = avatarUrl(avatar);
  const pose = (avatar ?? "").startsWith("bee-") ? ((avatar as string).slice(4) as BeePose) : null;
  return (
    <span className="relative inline-grid place-items-center shrink-0 rounded-full overflow-hidden bg-gold-soft border-2 border-gold" style={{ width: size, height: size }}>
      {url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={url} alt="" width={size} height={size} className="size-full object-cover" />
        : pose && AVATAR_POSES.includes(pose) ? <span className="absolute left-1/2 -translate-x-1/2" style={{ top: size * 0.08 }}><Bee pose={pose} size={size * 1.05} label="" /></span>
        : <span className="font-black" style={{ fontSize: size * 0.45 }}>{name.slice(0, 1).toUpperCase()}</span>}
    </span>
  );
}
