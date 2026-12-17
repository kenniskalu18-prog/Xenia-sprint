/** XP leagues, based on lifetime XP. (Tiers only: there are no weekly promotion groups.) */
export const LEAGUES = [
  { key: "bronze", name: "Bronze", min: 0, c1: "#F0B27A", c2: "#B9692F", c3: "#7A3F14" },
  { key: "silver", name: "Silver", min: 250, c1: "#F4F6FA", c2: "#B8C0CC", c3: "#6F7A8A" },
  { key: "gold", name: "Gold", min: 600, c1: "#FFE68A", c2: "#F2B800", c3: "#A87400" },
  { key: "platinum", name: "Platinum", min: 1200, c1: "#E6FBFF", c2: "#7ED6E8", c3: "#2E8CA3" },
  { key: "diamond", name: "Diamond", min: 2000, c1: "#E2D4FF", c2: "#8B5CF6", c3: "#4A22B0" },
] as const;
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
