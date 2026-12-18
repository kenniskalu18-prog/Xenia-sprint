// Builds the ANA 203 handwritten decks for lessons that have diagram cards: content slides from the lesson notes, one slide per diagram.
const fs = require("fs");
const DG = require("../histo/diagrams.json");
const labelsOf = (slug) => { const all = [...require("../histo/fix.js"), ...require("../histo/more.js")]; const e = all.find((x) => x[1] === slug); if (!e) return []; const out = []; const re = /<text [^>]*>([^<]+)<\/text>/g; let m; const svg = e[3](true); while ((m = re.exec(svg))) { const t = m[1].trim(); if (t && !out.includes(t) && t.length < 48) out.push(t); } return out; };
const B = (tone, t, x) => ({ tone, t, x });
const M = (title, bullets, boxes, img, caption) => ({ title, bullets, boxes, img, caption });
const SHORT = { "ana203-intro-histology": "Introduction to histology", "ana203-cytoskeleton-cilia": "Cytoskeleton and cilia", "ana203-inclusions-membrane": "Inclusions and membrane", "ana203-ct-cells-fibres": "Connective tissue basics", "ana203-ct-proper-adipose": "Connective tissue proper", "ana203-skeletal-muscle-em": "Muscle ultrastructure", "ana203-spindles-tendon-organs": "Spindles and muscle disease" };
module.exports = (lesson, slug, title, sub, tone, content, tip) => {
  const diags = DG.filter((d) => d.lesson === lesson);
  const slides = content.map(([t, bl, box]) => M(t, bl, box ? [B(box[0], box[1], box[2])] : undefined));
  for (const d of diags) { const ls = labelsOf(d.slug).filter((l) => l !== d.title).slice(0, 6); slides.push(M(d.title, ls.length ? ls : [d.title], [B("yellow", "Draw it", "Cover the labels, name every part, then check yourself against the card.")], d.labeled, d.title)); }
  slides.push(M("Recall", tip));
  return { slug, module: "ANA 203", topic: title, title: SHORT[slug] ?? title, sub, img: diags[0]?.labeled, tone, slides };
};
