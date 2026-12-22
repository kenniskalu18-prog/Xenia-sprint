/** The ten leagues, Bronze to Diamond. `min` is lifetime XP, used only as a fallback before the weekly league loads. */
export const LEAGUES = [
  { key: "bronze", name: "Bronze", min: 0, c1: "#F0B27A", c2: "#B9692F", c3: "#7A3F14" },
  { key: "silver", name: "Silver", min: 250, c1: "#F4F6FA", c2: "#B8C0CC", c3: "#6F7A8A" },
  { key: "gold", name: "Gold", min: 600, c1: "#FFE68A", c2: "#F2B800", c3: "#A87400" },
  { key: "sapphire", name: "Sapphire", min: 1200, c1: "#BFD9FF", c2: "#3B82F6", c3: "#1B3FA0" },
  { key: "ruby", name: "Ruby", min: 2000, c1: "#FFC2CB", c2: "#E5304F", c3: "#8E1230" },
  { key: "emerald", name: "Emerald", min: 3200, c1: "#B6F0CF", c2: "#22B573", c3: "#0C6A42" },
  { key: "amethyst", name: "Amethyst", min: 4800, c1: "#E6CCFF", c2: "#A15CF0", c3: "#5B22A8" },
  { key: "pearl", name: "Pearl", min: 7000, c1: "#FFFFFF", c2: "#EBDDF0", c3: "#A98BB4" },
  { key: "obsidian", name: "Obsidian", min: 10000, c1: "#7C7C96", c2: "#34344A", c3: "#12121E" },
  { key: "diamond", name: "Diamond", min: 15000, c1: "#E2F9FF", c2: "#5ED3F3", c3: "#1383A8" },
] as const;
/** Weekly XP needed to stay in (and be able to leave) a league. Matches league_target() in the database. */
const TARGETS = [500, 1100, 2300, 3500, 4700, 6000, 7300, 8600, 9400, 10000];
export const leagueTarget = (tier: number) => TARGETS[Math.max(0, Math.min(9, tier))];
export type League = (typeof LEAGUES)[number];
export function leagueFor(xp: number) {
  let i = 0;
  LEAGUES.forEach((l, k) => { if (xp >= l.min) i = k; });
  const cur = LEAGUES[i], next = LEAGUES[i + 1] ?? null;
  const pct = next ? Math.min(100, Math.round(((xp - cur.min) / (next.min - cur.min)) * 100)) : 100;
  return { index: i, cur, next, pct, toNext: next ? Math.max(0, next.min - xp) : 0 };
}

/** Inactivity: after 3 idle days league points fall 5% a day (max 50%). Practising again restores them. */
export const IDLE_GRACE = 3;
export function leaguePoints(xp: number, idleDays: number) {
  const over = Math.max(0, idleDays - IDLE_GRACE);
  return Math.round(xp * (1 - Math.min(0.5, over * 0.05)));
}
