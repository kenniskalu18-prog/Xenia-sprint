// Server-side only. The app sends a pack id; the price is decided here, never by the client.
export type Pack = { id: string; name: string; gems: number; naira: number };
export const PACKS: Pack[] = [
  { id: "gems3", name: "3 diamonds", gems: 3, naira: 100 },   // the owner's small test payment; remove when done
  { id: "gems500", name: "500 diamonds", gems: 500, naira: 700 },
  { id: "gems1200", name: "1200 diamonds", gems: 1200, naira: 2050 },
  { id: "gems3000", name: "3000 diamonds", gems: 3000, naira: 4110 },
  { id: "gems6500", name: "6500 diamonds", gems: 6500, naira: 8220 },
];
export const packById = (id: unknown): Pack | undefined => PACKS.find((p) => p.id === id);
export const toKobo = (naira: number) => Math.round(naira * 100);
