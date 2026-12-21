// Cover pictures (real figures from class material) served via /media/<name>. Module covers fall back to the subject cover.
const MODULE: Record<string, string> = {
  "ana 201a": "mod-ana201a", "ana 201b": "mod-ana201b", "ana 201": "mod-ana201a", "ana 203": "mod-ana203", "ana 205": "mod-ana205",
  "phs 201": "mod-phs201a-head", "phs 201a": "mod-phs201a-head", "phs 201b": "mod-phs201b", "phs 203": "mod-phs203", "phs 205": "mod-phs205", "bch 201": "mod-bch201", "bch 203": "mod-bch203", "bch 205": "mod-bch205", "bch 209": "mod-bch209",
};
const SUBJECT: Record<string, string> = { anatomy: "mod-ana201a", physiology: "mod-phs201a-head", biochemistry: "mod-bch201" };
export const subjectCover = (slug: string) => `/media/${SUBJECT[slug] ?? "planes-osmosis"}`;
export const moduleCover = (code: string, slug: string) => `/media/${MODULE[(code || "").toLowerCase().trim()] ?? SUBJECT[slug] ?? "planes-osmosis"}`;
