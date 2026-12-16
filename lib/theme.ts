import type { CSSProperties } from "react";
// Per-subject colour themes. Applied as CSS variables so any component can use var(--t), var(--t-d), var(--t-s), var(--t-deep).
export const THEMES: Record<string, { t: string; d: string; s: string; deep: string; hi: string }> = {
  anatomy: { t: "#8B5CF6", d: "#6A3FD6", s: "#F3ECFF", deep: "#4A2394", hi: "#C4A8FF" },
  biochemistry: { t: "#2F6BFF", d: "#1D4FD6", s: "#E8EFFF", deep: "#14307F", hi: "#9DBBFF" },
  physiology: { t: "#EF4B5A", d: "#C7303F", s: "#FFEAEC", deep: "#8C1B27", hi: "#FFA3AC" },
  default: { t: "#FFC800", d: "#D9A600", s: "#FFF6CF", deep: "#8A6500", hi: "#FFE680" },
};
export function themeFor(slug?: string | null): CSSProperties {
  const x = THEMES[slug ?? ""] ?? THEMES.default;
  return { "--t": x.t, "--t-d": x.d, "--t-s": x.s, "--t-deep": x.deep, "--t-hi": x.hi } as CSSProperties;
}
