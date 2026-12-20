// ANA 205 handwritten-style decks, built from the lesson notes in tools/embryo/lessons205.json (AI-written notes, not lecturer-verified).
const L = require("../embryo/lessons205.json");
const B = (tone, t, x) => ({ tone, t, x });
const TONES = ["purple", "teal", "orange", "blue", "green", "red"];
// [slug, lesson title, thumb, [source lesson pos, section indexes], sub]
const PLAN = [
 ["intro", "Introduction: periods, trimesters and the timeline", "e-intro", [5, [0, 1, 2]], "Periods, trimesters and the first eight weeks"],
 ["spermatogenesis", "Spermatogenesis", "e-sperm", [10, [0, 1]], "From germ cell to spermatid"],
 ["sertoli-sperm", "Sertoli cells and the mature sperm", "e-mature", [10, [2]], "The nurse cell and the finished sperm"],
 ["oogenesis", "Gametogenesis: oogenesis and chromosome errors", "e-oogenesis", [20, [0, 1, 2]], "Egg formation and non-disjunction"],
 ["ovarian-cycle", "The ovarian cycle", "e-ovarian", [30, [0, 1, 2]], "Follicle, ovulation and corpus luteum"],
 ["uterine-phases", "Phases of the uterine cycle", "e-uterine", [40, [0]], "Menstrual, proliferative and secretory phases"],
 ["cycle-hormones", "Hormonal control, menarche and menopause", "e-hormone", [40, [1, 2]], "Who tells the ovary and uterus what to do"],
 ["fertilization", "Fertilization", "e-fertil", [50, [0, 1, 2]], "Sperm transport to the zygote"],
 ["cleavage", "Cleavage and the morula", "e-cleave", [60, [0]], "The first divisions of the zygote"],
 ["blastocyst", "The blastocyst and week 1 clinical points", "e-blasto", [60, [1, 2]], "Inner cell mass, trophoblast and week one problems"],
 ["implantation", "Implantation", "e-implant", [70, [0]], "How the blastocyst settles into the uterine wall"],
 ["bilaminar-disc", "The bilaminar disc and chorionic villi", "e-bilam", [70, [1, 2]], "Epiblast, hypoblast and the first villi"],
 ["implantation-clinical", "Clinical embryology of implantation", "e-clinimp", [80, [0, 1, 2]], "hCG, ectopic pregnancy and assisted reproduction"],
 ["gastrulation", "Gastrulation and the primitive streak", "e-gastr", [90, [0]], "How the three germ layers appear"],
 ["germ-layers", "Germ layers and their derivatives", "e-layers", [90, [1, 2]], "What ectoderm, mesoderm and endoderm become"],
 ["neurulation", "Notochord and neurulation", "e-neural", [100, [0, 1]], "Notochord, neural tube and neural crest"],
 ["neural-tube-defects", "Neural tube defects", "e-ntd", [100, [2]], "When the neural tube fails to close"],
 ["mesoderm", "Divisions of the mesoderm", "e-meso", [110, [0]], "Paraxial, intermediate and lateral plate"],
 ["somites", "Somites and their derivatives", "e-somite", [110, [1, 2]], "Sclerotome, myotome and dermatome"],
 ["folding", "Folding of the embryo", "e-folding", [120, [0, 1]], "How a flat disc becomes a tube"],
 ["weeks-3-4", "Timeline of weeks 3 and 4", "e-timeline", [120, [2]], "Day by day through weeks 3 and 4"],
 ["fetal-period", "The fetal period by trimester", "e-fetal", [128, [0, 1, 2]], "Weeks 9 to birth"],
 ["fetal-membranes", "Fetal membranes", "e-membranes", [130, [0, 1, 2]], "Amnion, yolk sac, allantois and chorion"],
 ["placenta", "The placenta: structure and function", "e-placenta", [140, [0, 1]], "Villi, barrier and exchange"],
 ["placental-abnormalities", "Placental abnormalities", "e-praevia", [140, [2]], "Praevia, abruption and accreta"],
 ["cord-circulation", "Umbilical cord and fetal circulation", "e-cord", [150, [0, 1]], "The cord and the fetal shunts"],
 ["twinning", "Twinning", "e-twins", [150, [2]], "Monozygotic and dizygotic twins"],
 ["limbs", "Development of the limbs", "e-limb", [160, [0, 1, 2]], "Buds, rays and rotation"],
 ["teratology", "Teratology: principles and drugs", "e-terato", [170, [0, 1]], "Critical periods and teratogenic drugs"],
 ["torch", "Teratogenic infections and TORCH", "e-torch", [170, [2]], "Infections that harm the fetus"],
 ["anomalies", "Developmental anomalies and clinical syndromes", "e-syndrome", [180, [0, 1, 2]], "Chromosomal syndromes and prenatal diagnosis"],
];
const SHORTT = { "Introduction: periods, trimesters and the timeline": "Introduction to embryology", "Gametogenesis: oogenesis and chromosome errors": "Oogenesis", "Sertoli cells and the mature sperm": "Sertoli cells and sperm", "Hormonal control, menarche and menopause": "Hormonal control", "The blastocyst and week 1 clinical points": "The blastocyst", "The bilaminar disc and chorionic villi": "The bilaminar disc", "Clinical embryology of implantation": "Implantation clinical", "Gastrulation and the primitive streak": "Gastrulation", "Germ layers and their derivatives": "Germ layers", "The placenta: structure and function": "The placenta", "Umbilical cord and fetal circulation": "Cord and circulation", "Teratology: principles and drugs": "Teratology", "Teratogenic infections and TORCH": "TORCH infections", "Developmental anomalies and clinical syndromes": "Anomalies and syndromes", "The fetal period by trimester": "The fetal period", "Timeline of weeks 3 and 4": "Weeks 3 and 4" };
const clean = (s) => s.replace(/\*\*/g, "").replace(/^[-*]\s+/, "").trim();
const chunk = (a, n) => { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); if (o.length > 1 && o[o.length - 1].length === 1) { const x = o.pop(); o[o.length - 1].push(...x); } return o; };
const short = (s, n = 150) => (s.length > n ? s.slice(0, n - 1).replace(/[ ,;]+\S*$/, "") + "..." : s);
module.exports = PLAN.map(([slug, title, thumb, [pos, idx], sub], k) => {
  const secs = idx.map((i) => L[pos].secs[i]); const tone = TONES[k % 6]; const slides = [];
  slides.push({ title: "What this deck covers", bullets: secs.map((s) => s.title), boxes: [B("yellow", "Remember", secs[0].summary)] });
  for (const s of secs) {
    const blocks = s.body.split(/\n(?=##\s)/).map((b) => b.trim()).filter(Boolean);
    blocks.forEach((b, bi) => {
      const lines = b.split("\n").filter(Boolean); const head = lines[0].startsWith("##") ? clean(lines[0].replace(/^#+\s*/, "")) : s.title;
      const bl = lines.filter((x) => !x.startsWith("##")).map(clean).filter(Boolean);
      if (!bl.length) return;
      const last = bi === blocks.length - 1;
      slides.push({ title: head === s.title || blocks.length === 1 ? s.title : `${s.title}: ${head}`, bullets: bl.slice(0, 7), boxes: last ? [B("mint", "In one line", s.summary)] : undefined });
    });
  }
  const facts = secs.flatMap((s) => s.facts);
  chunk(facts, 4).forEach((c, ci, all) => slides.push({ title: all.length > 1 ? `Key terms ${ci + 1} of ${all.length}` : "Key terms", table: { head: ["Term", "What it is"], rows: c.map(([t, d]) => [t, short(d)]) } }));
  if (slides.length + 1 < 14) slides.push({ title: "At a glance", bullets: facts.slice(0, 7).map(([t, d]) => `${t}: ${short(d, 90)}`) });
  slides.push({ title: "Picture it", bullets: ["Sketch this from memory, then compare.", ...facts.slice(0, 3).map(([t]) => `Label: ${t}`)], img: thumb, caption: title, boxes: [B("yellow", "Draw it", "Cover the notes, draw the stage, name every part, then check.")] });
  chunk(facts, 4).forEach((c, ci, all) => slides.push({ title: all.length > 1 ? `Test yourself ${ci + 1} of ${all.length}` : "Test yourself", table: { head: ["Describe this", "Answer"], rows: c.map(([t, d]) => [short(d, 110), t]) } }));
  slides.push({ title: "Recall", bullets: secs.flatMap((s) => s.checks).map((c) => c.replace(/\?$/, "") + "?") });
  return { slug: `e205-${String(k + 1).padStart(2, "0")}-${slug}`, module: "ANA 205", topic: SHORTT[title] ?? title, full: title, title: SHORTT[title] ?? title, sub, img: thumb, tone, slides };
});
module.exports.PLAN = PLAN;
