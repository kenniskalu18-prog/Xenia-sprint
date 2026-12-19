import { BRAND } from "@/lib/brand";

/** The Xenia Sprint badge: the sprinting bee inside a honeycomb hexagon. `flat` is kept for older call sites. */
export function Emblem({ size = 64 }: { size?: number; flat?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={BRAND.emblem} alt="Xenia Sprint badge" width={size} height={size} className="shrink-0 object-contain" style={{ width: size, height: size }} />;
}
export function Wordmark({ height = 28 }: { height?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/brand/wordmark.svg" alt="xenia sprint" style={{ height, width: "auto" }} draggable={false} />;
}
