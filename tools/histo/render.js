// node tools/histo/render.js [sheet]  -> private-assets/lessons/hd-*.webp (labeled "hl-", unlabeled "hu-") and tools/histo/diagrams.json
const fs = require("fs"), path = require("path"); const sharp = require("sharp"); const { svg, heading } = require("./lib.js");
const all = [...require("./fix.js"), ...(fs.existsSync(__dirname + "/more.js") ? require("./more.js") : [])];
const OUT = path.join(__dirname, "../../private-assets/lessons"); const meta = []; const sheetDir = process.env.SHEET;
(async () => {
  let pos = 0;
  for (const [lesson, slug, title, fn] of all) {
    const lab = svg(heading(title, true) + fn(true)), unl = svg(fn(false));
    await sharp(Buffer.from(lab)).webp({ quality: 88 }).toFile(`${OUT}/hl-${slug}.webp`);
    await sharp(Buffer.from(unl)).webp({ quality: 88 }).toFile(`${OUT}/hu-${slug}.webp`);
    if (sheetDir) { fs.mkdirSync(sheetDir, { recursive: true }); await sharp(Buffer.from(lab)).png().toFile(`${sheetDir}/${slug}.png`); }
    meta.push({ lesson, slug, title, labeled: `hl-${slug}`, unlabeled: `hu-${slug}`, position: ++pos });
  }
  fs.writeFileSync(__dirname + "/diagrams.json", JSON.stringify(meta, null, 1)); console.log(meta.length, "diagrams");
})();
