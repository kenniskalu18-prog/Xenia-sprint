/** Z-Anatomy 3D models hosted on Sketchfab. Licence: CC BY-SA 4.0 (credit required). */
export type Model3DInfo = { uid: string; name: string; thumb: string };
const T = (uid: string, t: string, f: string) => `https://media.sketchfab.com/models/${uid}/thumbnails/${t}/${f}.jpeg`;
export const MODELS3D: Record<string, Model3DInfo> = {
  skeleton: { uid: "5f2a69f2b0cc47c2ab9853cabdea881f", name: "Muscular insertions", thumb: T("5f2a69f2b0cc47c2ab9853cabdea881f", "377487b878104b1cbda7b3bbeed8a44c", "211529400fba4c6cafaa580e4ad6f83e") },
  joints: { uid: "a890d801336047d683d56d8bc676e894", name: "Arthrology", thumb: T("a890d801336047d683d56d8bc676e894", "aaafa62023544b02866021a8dc351232", "19caec22e52d470396968d9a81c4ad09") },
  muscles: { uid: "31b40fd809b14665b93773936d67c52c", name: "Myology", thumb: T("31b40fd809b14665b93773936d67c52c", "fbb4125562254a58b1759f056efbda3c", "4b74679964fa406e9979d2e86624d230") },
  nerves: { uid: "3bfe9ac6efd84555a311f8ea50dd174d", name: "Neurology", thumb: T("3bfe9ac6efd84555a311f8ea50dd174d", "597c84a3ebc94bb2ba71998e37ea2534", "9bc0f18744b04f06acd7b22309031a0a") },
  vessels: { uid: "0caae8f894cc40b69f3f78adf14b9665", name: "Angiology", thumb: T("0caae8f894cc40b69f3f78adf14b9665", "06f022426ea54133a074399e07acfed9", "9591919348614f18b676cc48388b7ba1") },
  organs: { uid: "5cfafb312f504815aa3fec55735607a6", name: "Splanchnology", thumb: T("5cfafb312f504815aa3fec55735607a6", "e8ce3cb09a4c493fb159a903a28e8ff0", "59b71dda4f5e43c3b28a3da92e4c48bb") },
};
