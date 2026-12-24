// Cover pictures (real figures from class material) served via /media/<name>. Module covers fall back to the subject cover.
const MODULE: Record<string, string> = {
  "ana 201a": "mod-ana201a", "ana 201b": "mod-ana201b", "ana 201": "mod-ana201a", "ana 203": "mod-ana203", "ana 205": "mod-ana205",
  "phs 201": "mod-phs201a-head", "phs 201a": "mod-phs201a-head", "phs 201b": "mod-phs201b", "phs 203": "mod-phs203", "phs 205": "mod-phs205", "bch 201": "mod-bch201", "bch 203": "mod-bch203", "bch 205": "mod-bch205", "bch 209": "mod-bch209",
  "bio 001": "mod-jupeb-bio001", "bio 002": "mod-jupeb-bio002", "bio 003": "mod-jupeb-bio003", "bio 004": "mod-jupeb-bio004", "chm 001": "mod-jupeb-chm001", "chm 002": "mod-jupeb-chm002", "chm 003": "mod-jupeb-chm003", "chm 004": "mod-jupeb-chm004", "phy 001": "mod-jupeb-phy001", "phy 002": "mod-jupeb-phy002", "phy 003": "mod-jupeb-phy003", "phy 004": "mod-jupeb-phy004", "mat 001": "mod-jupeb-mat001", "mat 002": "mod-jupeb-mat002", "mat 003": "mod-jupeb-mat003", "mat 004a": "mod-jupeb-mat004a", "mat 004b": "mod-jupeb-mat004b",
};
const SUBJECT: Record<string, string> = { anatomy: "mod-ana201a", physiology: "mod-phs201a-head", biochemistry: "mod-bch201", "jupeb-biology": "mod-jupeb-bio001", "jupeb-chemistry": "mod-jupeb-chm001", "jupeb-physics": "mod-jupeb-phy001", "jupeb-mathematics": "mod-jupeb-mat001" };
export const subjectCover = (slug: string) => `/media/${SUBJECT[slug] ?? "planes-osmosis"}`;
export const moduleCover = (code: string, slug: string) => `/media/${MODULE[(code || "").toLowerCase().trim()] ?? SUBJECT[slug] ?? "planes-osmosis"}`;
