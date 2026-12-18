const L = require("./lib.js"); const { C, rect, ell, path, line, nuc, connective, bmLine, cellShape, stripOf, microvilli, callouts, caption } = L;
const base = require("./epithelium.js");
const T = (on, x, y, t) => (on ? caption(x, y, t) : "");
const tx = (on, x, y, t, sz = 20) => (on ? `<text x="${x}" y="${y}" font-family="Helvetica,Arial,sans-serif" font-size="${sz}" font-weight="700" fill="${C.ink}" text-anchor="middle">${t}</text>` : "");
const X0 = 100, W = 50;
const keratinised = (on) => {
  let s = connective(X0, 470, 9 * W, 90) + bmLine(X0, 462, 9 * W);
  for (let i = 0; i < 9; i++) s += cellShape("cuboidal", X0 + i * W, 462, W, 42) + cellShape("cuboidal", X0 + i * W, 420, W, 42);
  for (let i = 0; i < 9; i++) s += rect(X0 + i * W, 378, W, 42, "#e9b6c6", C.line, 8) + nuc(X0 + i * W + W / 2, 399, 12, 7);
  for (let i = 0; i < 9; i++) s += rect(X0 + i * W, 340, W, 38, "#f0cf95", C.line, 6, 1.5) + ell(X0 + i * W + W / 2, 359, 4, 4, "#8b3b5e", "none", 0) + ell(X0 + i * W + W / 2 - 12, 354, 3, 3, "#8b3b5e", "none", 0) + ell(X0 + i * W + W / 2 + 12, 364, 3, 3, "#8b3b5e", "none", 0);
  s += rect(X0, 270, 9 * W, 70, "#d8a64c", "#8a6414", 0, 2); for (let i = 0; i < 7; i++) s += line(X0 + 14 + i * 62, 284, X0 + 44 + i * 62, 326, "#b88428", 1.5);
  return s + callouts([["Stratum corneum", 300, 300, 600, 250, "start"], ["Stratum granulosum", 320, 358, 600, 340, "start"], ["Stratum spinosum", 380, 399, 600, 405, "start"], ["Stratum basale", 400, 441, 600, 470, "start"], ["Basement membrane", 450, 464, 600, 535, "start"]], on);
};
const nonKer = (on) => {
  let s = connective(X0, 470, 9 * W, 90) + bmLine(X0, 462, 9 * W);
  for (let i = 0; i < 9; i++) s += cellShape("cuboidal", X0 + i * W, 462, W, 48) + cellShape("cuboidal", X0 + i * W, 414, W, 44);
  for (let i = 0; i < 9; i++) s += rect(X0 + i * W, 370, W, 44, "#f6d8e3", C.line, 4) + nuc(X0 + i * W + W / 2, 392, 12, 10);
  for (let i = 0; i < 9; i++) s += rect(X0 + i * W, 336, W, 34, "#fbe9f0", C.line, 8) + nuc(X0 + i * W + W / 2, 353, 15, 5);
  return s + callouts([["Flat surface cells with nuclei", 300, 353, 600, 330, "start"], ["Polygonal middle cells", 360, 392, 600, 395, "start"], ["Cuboidal basal cells", 400, 440, 600, 455, "start"], ["Basement membrane", 450, 464, 600, 535, "start"]], on);
};
const brush = (on) => {
  let s = connective(120, 400, 660, 100) + bmLine(120, 395, 660) + stripOf("cuboidal", 120, 395, 11, 60, 60);
  for (let i = 0; i < 11; i++) s += microvilli(120 + i * 60, 335, 60, 5, 12);
  return s + callouts([["Brush border", 250, 326, 120, 250, "start"], ["Cuboidal cell", 330, 365, 120, 545, "start"], ["Round central nucleus", 450, 365, 400, 545, "start"], ["Basement membrane", 700, 397, 640, 300, "start"]], on);
};
const thyroid = (on) => {
  let s = ell(450, 290, 150, 105, "#f7efe0", "#c9a85c", 2.5);
  const n = 14; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, cx = 450 + 190 * Math.cos(a), cy = 290 + 140 * Math.sin(a); s += `<g transform="rotate(${Math.round((a * 180) / Math.PI + 90)} ${Math.round(cx)} ${Math.round(cy)})">${rect(cx - 24, cy - 24, 48, 48, C.cell, C.line, 3)}${nuc(cx, cy, 10, 10)}</g>`; }
  s += ell(450, 290, 130, 90, "#fbe9a8", "#c9a85c", 1.5) + tx(on, 450, 296, "Colloid", 24);
  return s + callouts([["Cuboidal cell", 640, 290, 700, 230, "start"], ["Nucleus", 260, 290, 60, 200, "start"], ["Follicle", 450, 150, 450, 110, "middle"]], on);
};
const duct = (on) => {
  let s = ell(450, 300, 215, 175, "#f7f3ea", "#cbb98e", 2) + ell(450, 300, 120, 80, "#fff", "#cbb98e", 2);
  const n = 18, ring = (rx, ry, fill, off) => { let t = ""; for (let i = 0; i < n; i++) { const a = ((i + off) / n) * Math.PI * 2, cx = 450 + rx * Math.cos(a), cy = 300 + ry * Math.sin(a); t += `<g transform="rotate(${Math.round((a * 180) / Math.PI + 90)} ${Math.round(cx)} ${Math.round(cy)})">${rect(cx - 17, cy - 17, 34, 34, fill, C.line, 3)}${nuc(cx, cy, 7, 7)}</g>`; } return t; };
  s += ring(135, 95, C.cell, 0) + ring(172, 132, C.cell2, 0.5) + tx(on, 450, 306, "Duct lumen", 22);
  return s + callouts([["Outer layer", 450 + 172, 300, 700, 250, "start"], ["Inner layer", 450 + 135, 300, 700, 340, "start"], ["Connective tissue", 450, 130, 450, 580, "middle"]].slice(0, 2), on) + callouts([["Wall of two cell layers", 278, 300, 40, 555, "start"]], on);
};
const exoendo = (on) => {
  let s = rect(60, 100, 780, 16, C.cell, C.line, 3) + connective(60, 116, 780, 360);
  s += rect(188, 116, 22, 120, "#fff", C.line, 2) + ell(199, 275, 55, 40, C.cell2, C.line, 2) + ell(199, 275, 14, 12, "#fff", C.line, 1.5);
  s += ell(620, 290, 80, 48, C.cell2, C.line, 2) + path("M540 340 q80 80 160 0", "none", "#c0392b", 10) + `<circle cx="590" cy="352" r="8" fill="#c0392b"/><circle cx="650" cy="356" r="8" fill="#c0392b"/>`;
  return s + tx(on, 199, 520, "Exocrine gland", 22) + tx(on, 620, 520, "Endocrine gland", 22) + callouts([["Duct to the surface", 199, 170, 290, 170, "start"], ["Secretory cells", 245, 275, 290, 235, "start"], ["No duct", 620, 240, 700, 200, "start"], ["Hormone into the capillary", 650, 356, 520, 410, "start"]], on);
};
const tight = (on) => {
  let s = rect(120, 120, 298, 380, C.cell, C.line, 6) + rect(482, 120, 298, 380, C.cell, C.line, 6);
  s += rect(418, 120, 64, 380, "#fafafc", "none", 0, 0) + line(418, 120, 418, 500, C.line, 2) + line(482, 120, 482, 500, C.line, 2);
  for (let i = 0; i < 4; i++) { const y = 150 + i * 36; s += path(`M418 ${y - 8} Q450 ${y - 2} 482 ${y - 8} L482 ${y + 8} Q450 ${y + 2} 418 ${y + 8} Z`, "#d33c3c", "#8a2020", 1.5); }
  s += nuc(270, 380, 55, 40) + nuc(630, 380, 55, 40) + microvilli(120, 120, 298, 8, 14) + microvilli(482, 120, 298, 8, 14);
  return s + callouts([["Claudin and occludin strands", 450, 186, 520, 80, "start"], ["Gap between the cells", 450, 360, 520, 470, "start"], ["Apical surface", 250, 112, 40, 80, "start"], ["Basal side", 250, 480, 40, 560, "start"]], on);
};
const gapj = (on) => {
  let s = rect(60, 100, 360, 400, C.cell, C.line, 6) + rect(480, 100, 360, 400, C.cell, C.line, 6) + rect(420, 100, 60, 400, "#fafafc", "none", 0, 0);
  for (let i = 0; i < 3; i++) { const y = 170 + i * 110; s += rect(404, y, 18, 70, "#8cc99a", "#3d7d4d", 2) + rect(478, y, 18, 70, "#8cc99a", "#3d7d4d", 2) + rect(422, y + 22, 56, 26, "#e7f6ec", "#3d7d4d", 0, 1); }
  return s + callouts([["Connexon (six connexins)", 413, 205, 90, 140, "start"], ["Channel joining the cytoplasm", 450, 316, 520, 120, "start"], ["Cell 1", 240, 450, 160, 520, "start"], ["Cell 2", 660, 450, 600, 520, "start"]], on);
};
const cilium = (on) => {
  let s = ell(450, 310, 190, 190, "#fdf3f7", C.line, 3);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 - Math.PI / 2, cx = 450 + 135 * Math.cos(a), cy = 310 + 135 * Math.sin(a), ox = cx + 22 * Math.cos(a), oy = cy + 22 * Math.sin(a);
    s += ell(cx, cy, 19, 19, "#e8d9f6", "#5a4a8f", 2) + ell(cx, cy, 9, 9, "#fff", "#5a4a8f", 1.5) + ell(ox, oy, 15, 15, "#e8d9f6", "#5a4a8f", 2) + ell(ox, oy, 7, 7, "#fff", "#5a4a8f", 1.5) + line(cx, cy, cx + 24 * Math.cos(a + 1.5), cy + 24 * Math.sin(a + 1.5), "#c0392b", 3); }
  s += ell(437, 310, 15, 15, "#e8d9f6", "#5a4a8f", 2) + ell(437, 310, 7, 7, "#fff", "#5a4a8f", 1.5) + ell(467, 310, 15, 15, "#e8d9f6", "#5a4a8f", 2) + ell(467, 310, 7, 7, "#fff", "#5a4a8f", 1.5);
  const a0 = -Math.PI / 2 + (2 * Math.PI) / 9;
  return s + callouts([["Outer doublet (nine)", 450 + 135 * Math.cos(a0), 310 + 135 * Math.sin(a0), 660, 120, "start"], ["Central pair (two)", 467, 310, 660, 320, "start"], ["Dynein arm", 450 + 135 * Math.cos(-Math.PI / 2 + 1.5) + 0, 310 - 135 + 0, 60, 100, "start"], ["Ciliary membrane", 450, 120, 450, 60, "middle"]].slice(0, 3), on).replace(/(Dynein arm<\/text>)/, "$1");
};
const microv = (on) => {
  let s = rect(150, 430, 600, 110, C.cell2, C.line, 6) + rect(150, 392, 600, 38, "#fff", "none", 0, 0);
  for (let i = 0; i < 4; i++) { const x = 190 + i * 140; s += rect(x, 180, 70, 250, "#fdeaf1", C.line, 22) + line(x + 24, 200, x + 24, 430, "#2f8a52", 3) + line(x + 35, 200, x + 35, 430, "#2f8a52", 3) + line(x + 46, 200, x + 46, 430, "#2f8a52", 3) + path(`M${x - 6} 180 q41 -22 82 0`, "none", "#c9a85c", 3); }
  s += line(150, 440, 750, 440, "#2f8a52", 3, "6 6");
  return s + callouts([["Actin bundle", 214, 300, 60, 130, "start"], ["Plasma membrane", 190, 250, 60, 600].slice ? ["Glycocalyx", 262, 176, 500, 120, "start"] : [], ["Terminal web", 450, 440, 120, 580, "start"], ["Apical cell cytoplasm", 600, 500, 560, 580, "start"]].filter((x) => x.length), on);
};
const swap = { "tight-junction": tight, "gap-junction": gapj, "cilium-microvillus": cilium, keratinised, "non-keratinised": nonKer, "brush-border": brush, "thyroid-follicle": thyroid, "stratified-cuboidal-duct": duct, "exo-endo": exoendo };
const out = base.map((r) => (swap[r[1]] ? [r[0], r[1] === "cilium-microvillus" ? "cilium-cross-section" : r[1], r[1] === "cilium-microvillus" ? "Cross-section of a motile cilium" : r[2], swap[r[1]]] : r));
out.push([120, "microvillus", "A microvillus", microv]);
module.exports = out;
