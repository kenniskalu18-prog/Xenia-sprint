// Cover pictures (real figures from class material) served via /media/<name>. Module covers fall back to the subject cover.
const MODULE: Record<string, string> = {
  "ana 201a": "mod-ana201a", "ana 201b": "mod-ana201b", "ana 201": "mod-ana201a", "ana 203": "mod-ana203", "ana 205": "mod-ana205",
  "phs 201": "module-phys", "phs 203": "module-phys", "phs 205": "module-phys", "bch 201": "module-bch", "bch 205": "module-bch", "bch 209": "module-bch",
};
const SUBJECT: Record<string, string> = { anatomy: "planes-osmosis", physiology: "module-phys", biochemistry: "module-bch" };
export const subjectCover = (slug: string) => `/media/${SUBJECT[slug] ?? "planes-osmosis"}`;
export const moduleCover = (code: string, slug: string) => `/media/${MODULE[(code || "").toLowerCase().trim()] ?? SUBJECT[slug] ?? "planes-osmosis"}`;
