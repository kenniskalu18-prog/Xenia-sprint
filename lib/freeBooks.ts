/** Free, openly readable textbooks (OpenStax). The app only links to their chapters; nothing from them is copied, because their licence is non-commercial. */
const BOOK = { ap: { slug: "anatomy-and-physiology-2e", name: "OpenStax Anatomy and Physiology" }, bio: { slug: "biology-2e", name: "OpenStax Biology" } } as const;
type Ref = [keyof typeof BOOK, number, string];

// First match wins. Titles are lesson or section titles.
const ANATOMY: [RegExp, Ref][] = [
  [/blood and blood|blood cells/i, ["ap", 18, "Blood"]],
  [/trimester|germ layer|notochord|mesoderm|cleavage|morula|chorion|umbilic|membranes and placenta|embryo|gamet|spermat|oogen|fertili|implant|blastocyst|gastrul|neurul|somite|fetal|foetal|placenta|teratolog|twin|week|prenatal/i, ["ap", 28, "Development and inheritance"]],
  [/ovarian|uterine|menstrua|menopause|sertoli|sperm|contracepti/i, ["ap", 27, "The reproductive system"]],
  [/muscle tissue|skeletal muscle|cardiac muscle|smooth muscle|muscle spindle|satellite/i, ["ap", 10, "Muscle tissue"]],
  [/nervous tissue|neuron|neuroglia|myelin|synapse|ganglia/i, ["ap", 12, "Nervous tissue"]],
  [/\bbone(s)? (formation|remodel)|^bone$/i, ["ap", 6, "Bone tissue"]],
  [/epitheli|connective|cartilage|adipose|basement|junction|tissue/i, ["ap", 4, "The tissue level of organization"]],
  [/\bcell|cytoplasm|cytoskeleton|ribosome|golgi|mitochondri|lysosome|nucleus|membrane/i, ["ap", 3, "The cellular level of organization"]],
  [/anatomical position|planes|directional/i, ["ap", 1, "An introduction to the human body"]],
  [/skin|fascia/i, ["ap", 5, "The integumentary system"]],
  [/joint/i, ["ap", 9, "Joints"]],
  [/lymph/i, ["ap", 21, "The lymphatic and immune system"]],
  [/arter|vein|vessel|anastomos/i, ["ap", 20, "Blood vessels and circulation"]],
  [/nerve|plexus|dermatome|myotome/i, ["ap", 13, "Anatomy of the nervous system"]],
  [/clavicle|scapula|humerus|femur|tibia|fibula|patella|hip bone|pelvis|ilium|ischium|pubis|bones|fracture|arches/i, ["ap", 8, "The appendicular skeleton"]],
  [/muscle|axilla|fossa|compartment|region|shoulder|arm|hand|wrist|thigh|leg|foot|sole|limb|triangle|canal|tunnel|space|gait/i, ["ap", 11, "The muscular system"]],
];
const PHYSIOLOGY: [RegExp, Ref][] = [
  [/autonomic|sympathetic/i, ["ap", 15, "The autonomic nervous system"]],
  [/reflex|spindle/i, ["ap", 14, "The somatic nervous system"]],
  [/neuromuscular|muscle|EMG/i, ["ap", 10, "Muscle tissue"]],
  [/neuro|nerve|synap|action potential|ion channel|excitab|receptors and transduction/i, ["ap", 12, "Nervous tissue"]],
  [/heart|cardiac|ECG|electrocardio|arrhythm|valv|murmur|ventric/i, ["ap", 19, "The heart"]],
  [/vessel|haemodynam|blood pressure|venous|capillar|circulation|shock|baroreceptor|renin|oedema|flow/i, ["ap", 20, "Blood vessels and circulation"]],
  [/immun|lymph|spleen|inflamm|phagocyt|hypersensi/i, ["ap", 21, "The lymphatic and immune system"]],
  [/blood|haem|plasma|red cell|white|platelet|coagul|anaemi|thalass|iron|bilirubin|transfusion|rhesus|leuk|fibrin/i, ["ap", 18, "Blood"]],
  [/genetic|DNA|mendel|chromosom|genome|biotech/i, ["bio", 14, "DNA structure and function"]],
  [/cell cycle|mitosis|apoptosis/i, ["bio", 10, "Cell reproduction"]],
  [/fluid|electrolyte|acid-base|buffer|osmol/i, ["ap", 26, "Fluid, electrolyte and acid-base balance"]],
  [/membrane|transport|organelle|cell|mitochondri|gene/i, ["ap", 3, "The cellular level of organization"]],
  [/homeostasis|physiology/i, ["ap", 1, "An introduction to the human body"]],
];
const BIOCHEMISTRY: [RegExp, Ref][] = [
  [/signal|messenger/i, ["bio", 9, "Cell communication"]],
  [/cell cycle|cancer|cell death/i, ["bio", 10, "Cell reproduction"]],
  [/gene to protein|chromatin/i, ["bio", 15, "Genes and proteins"]],
  [/nucleic|nucleotide/i, ["bio", 14, "DNA structure and function"]],
  [/membrane|transport|absorption/i, ["bio", 5, "Structure and function of plasma membranes"]],
  [/glycoly|citric|\bTCA\b|electron transport|oxidative phos|pyruvate|respiration|gluconeo|shuttle|beta-oxidation|fatty acid oxidation|ketone|pentose|fermentation/i, ["bio", 7, "Cellular respiration"]],
  [/metabolism: catabolism|bioenerget|free energy|enzyme|coenzyme/i, ["bio", 6, "Metabolism"]],
  [/cell theory|organelle|reticulum|golgi|lysosome|mitochondri|cytoskeleton|matrix|nucleus/i, ["bio", 4, "Cell structure"]],
  [/water|chemical bond|\bpH\b|\bpKa\b|acids, bases|acid-base|buffer|titration|bicarbonate|elements/i, ["bio", 2, "The chemical foundation of life"]],
  [/./, ["bio", 3, "Biological macromolecules"]],
];
const table = (code: string) => (code.startsWith("ANA") ? ANATOMY : code.startsWith("PHS") ? PHYSIOLOGY : code.startsWith("BCH") ? BIOCHEMISTRY : []);

export type FreeChapter = { id: string; title: string; note: string };
export function freeChapter(code: string, ...titles: string[]): FreeChapter | null {
  for (const t of titles) {
    // General Embryology is one chapter of the anatomy book, apart from the reproductive topics.
    const hit: [RegExp, Ref] | undefined = code === "ANA 205" ? [/./, /sperm|sertoli|oogen|ovarian|uterine|menstrua|menopause|contracept/i.test(t) ? ["ap", 27, "The reproductive system"] : ["ap", 28, "Development and inheritance"]] : table(code).find(([re]) => re.test(t));
    if (hit) { const [b, n, name] = hit[1]; return { id: `https://openstax.org/books/${BOOK[b].slug}/pages/${n}-introduction`, title: name, note: `${BOOK[b].name}, chapter ${n}. Free to read` }; }
  }
  return null;
}
/** The free books for a module's library shelf. */
export const freeShelf = (code: string) => {
  const keys: (keyof typeof BOOK)[] = code.startsWith("BCH") ? ["bio"] : code === "PHS 201a" ? ["ap", "bio"] : code.startsWith("ANA") || code.startsWith("PHS") ? ["ap"] : [];
  return keys.map((b) => ({ id: `https://openstax.org/books/${BOOK[b].slug}/pages/1-introduction`, title: BOOK[b].name }));
};
