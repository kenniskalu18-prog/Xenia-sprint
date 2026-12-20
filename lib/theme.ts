import type { CSSProperties } from "react";
// Per-subject colour themes. Applied as CSS variables so any component can use var(--t), var(--t-d), var(--t-s), var(--t-deep).
export const THEMES: Record<string, { t: string; d: string; s: string; deep: string; hi: string }> = {
  anatomy: { t: "#8B5CF6", d: "#6A3FD6", s: "#F3ECFF", deep: "#4A2394", hi: "#C4A8FF" },
  biochemistry: { t: "#2F6BFF", d: "#1D4FD6", s: "#E8EFFF", deep: "#14307F", hi: "#9DBBFF" },
  physiology: { t: "#F7A072", d: "#E0814F", s: "#FFF1E8", deep: "#8F4A1E", hi: "#FFCDAF" },
  default: { t: "#FFC800", d: "#D9A600", s: "#FFF6CF", deep: "#8A6500", hi: "#FFE680" },
};
export function themeFor(slug?: string | null): CSSProperties {
  const x = THEMES[slug ?? ""] ?? THEMES.default;
  return { "--t": x.t, "--t-d": x.d, "--t-s": x.s, "--t-deep": x.deep, "--t-hi": x.hi } as CSSProperties;
}
/** Subject of a module code such as "ANA 201a", "PHS 201b" or "BCH 203". */
export const subjectOfCode = (code?: string | null) => { const c = (code ?? "").trim().toUpperCase().slice(0, 3); return c === "ANA" ? "anatomy" : c === "PHS" ? "physiology" : c === "BCH" ? "biochemistry" : ""; };
