import Image from "next/image";
import { BRAND } from "@/lib/brand";

/** Supplied emblem, shown unmodified on a light surface. */
export function Emblem({ size = 64, flat = false }: { size?: number; flat?: boolean }) {
  return (
    <span className={`inline-flex overflow-hidden ${flat ? "" : "rounded-2xl bg-white border border-line"}`} style={{ width: size, height: size }}>
      <Image src={BRAND.emblem} alt="Xenia emblem" width={size * 2} height={size * 2} className="object-cover scale-[1.6]" priority />
    </span>
  );
}
export function Wordmark() {
  return <span className="font-black tracking-wider text-lg">XENIA <span className="text-gold-dark">SPRINT</span></span>;
}
