// node tools/embryo/render.js  -> private-assets/lessons/el-*.webp (labelled) and eu-*.webp (unlabelled), tools/embryo/diagrams205.json
const fs = require("fs"), path = require("path"); const sharp = require("sharp"); const { svg } = require("../histo/lib.js"); const { heading } = require("../histo/lib.js");
const all = require("./diag.js"); const OUT = path.join(__dirname, "../../private-assets/lessons"); const meta = []; const sheet = process.env.SHEET;
(async () => {
  const pos = {};
  for (const [lesson, slug, title, fn] of all) {
    const lab = svg(heading(title, true) + fn(true)), unl = svg(heading(title, true) + fn(false));
    await sharp(Buffer.from(lab)).webp({ quality: 88 }).toFile(`${OUT}/el-${slug}.webp`); await sharp(Buffer.from(unl)).webp({ quality: 88 }).toFile(`${OUT}/eu-${slug}.webp`);
    if (sheet) { fs.mkdirSync(sheet, { recursive: true }); await sharp(Buffer.from(lab)).resize(600).png().toFile(`${sheet}/${slug}.png`); }
    pos[lesson] = (pos[lesson] ?? 0) + 1; meta.push({ lesson, slug, title, labeled: `el-${slug}`, unlabeled: `eu-${slug}`, position: pos[lesson] });
  }
  fs.writeFileSync(__dirname + "/diagrams205.json", JSON.stringify(meta, null, 1)); console.log(meta.length, "diagrams");
})();
