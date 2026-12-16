// Xenia Bee: the official Xenia Sprint mascot artwork (a bee, not a bird). Poses are cut from the supplied mascot sheet.
export type BeePose = "welcome" | "study" | "celebrate" | "encourage" | "congrats" | "sprint" | "hero";
const SIZES: Record<BeePose, [number, number]> = {
  welcome: [262, 320], study: [234, 320], celebrate: [232, 320], encourage: [236, 320], congrats: [257, 320], sprint: [261, 320], hero: [397, 560],
};
const ALT: Record<BeePose, string> = {
  welcome: "Xenia Bee waving hello", study: "Xenia Bee reading a book", celebrate: "Xenia Bee cheering with arms up",
  encourage: "Xenia Bee thinking, encouraging you to try again", congrats: "Xenia Bee holding a trophy", sprint: "Xenia Bee sprinting", hero: "Xenia Bee, the Xenia Sprint mascot",
};

/** `size` is the rendered height in px. */
export function Bee({ pose = "welcome", size = 96, label }: { pose?: BeePose; size?: number; label?: string }) {
  const [w, h] = SIZES[pose];
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/mascot/${pose}.webp`} alt={label ?? ALT[pose]} width={Math.round((size * w) / h)} height={size} className="shrink-0 object-contain" style={{ height: size, width: "auto" }} />;
}
