// Cover pictures (real figures from class material) served via /media/<name>. Module covers fall back to the subject cover.
const MODULE: Record<string, string> = {
  "ana 201a": "module-hero", "ana 201b": "module-hero", "ana 201": "module-hero", "ana 203": "module-hero", "ana 205": "module-hero",
  "phs 203": "cover-phs-203", "bch 201": "cover-bch-201", "bch 205": "cover-bch-205", "bch 209": "cover-bch-209",
};
const SUBJECT: Record<string, string> = { anatomy: "planes-osmosis", physiology: "cover-physiology", biochemistry: "cover-biochemistry" };
export const subjectCover = (slug: string) => `/media/${SUBJECT[slug] ?? "planes-osmosis"}`;
export const moduleCover = (code: string, slug: string) => `/media/${MODULE[(code || "").toLowerCase().trim()] ?? SUBJECT[slug] ?? "planes-osmosis"}`;
