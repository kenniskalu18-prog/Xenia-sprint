// Blitz, the Xenia Sprint bee mascot, as 3D artwork. Every pose is a transparent cut-out; the bee gently bobs.
export type BeePose = "hero" | "welcome" | "celebrate" | "congrats" | "study" | "encourage" | "sleep" | "laptop" | "heart" | "doctor" | "grad" | "sprint" | "jog" | "cool" | "back" | "pack" | "shield" | "cheer" | "point";
const SIZES: Record<BeePose, [number, number]> = {"hero": [236, 289], "welcome": [266, 287], "celebrate": [248, 286], "congrats": [245, 289], "study": [236, 289], "encourage": [227, 250], "sleep": [282, 209], "laptop": [245, 235], "heart": [213, 250], "doctor": [230, 250], "grad": [225, 250], "sprint": [239, 250], "jog": [221, 250], "cool": [213, 250], "back": [227, 235], "pack": [209, 235], "shield": [227, 235], "cheer": [224, 235], "point": [214, 235]};
const ALT: Record<BeePose, string> = {
  hero: "Blitz the Xenia bee giving a thumbs up", welcome: "Blitz the Xenia bee pointing the way", celebrate: "Blitz cheering with arms up", congrats: "Blitz holding a trophy",
  study: "Blitz reading a book", encourage: "Blitz thinking, encouraging you to try again", sleep: "Blitz asleep", laptop: "Blitz studying on a laptop", heart: "Blitz holding a heart",
  doctor: "Blitz dressed as a doctor", grad: "Blitz graduating", sprint: "Blitz sprinting", jog: "Blitz running", cool: "Blitz in sunglasses", back: "Blitz from behind", pack: "Blitz with a backpack",
  shield: "Blitz with a shield", cheer: "Blitz jumping with joy", point: "Blitz pointing",
};
/** Poses that jump or run get a livelier motion than the calm bob. */
const LIVE: Partial<Record<BeePose, string>> = { celebrate: "mx-jump", cheer: "mx-jump", sprint: "mx-run", jog: "mx-run", sleep: "mx-sleep", congrats: "mx-pride" };

/** `size` is the rendered height in px. */
export function Bee({ pose = "welcome", size = 96, label, still = false }: { pose?: BeePose; size?: number; label?: string; still?: boolean }) {
  const [w, h] = SIZES[pose] ?? SIZES.welcome;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/mascot/${pose}.webp`} alt={label ?? ALT[pose]} width={Math.round((size * w) / h)} height={size} className={`shrink-0 object-contain ${still ? "" : `mx ${LIVE[pose] ?? "mx-bob"}`}`} style={{ height: size, width: "auto" }} draggable={false} />;
}
