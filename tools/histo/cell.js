const { C, rect, ell, path, line, nuc, callouts: callouts0, P, T } = require("./parts.js");
// A label placed to the left of its dot is right-aligned, so the leader line never runs through the text.
const callouts = (labels, on) => callouts0(labels.map(([t, tx, ty, lx, ly, a]) => (a === "start" && lx < tx - 40 ? [t, tx, ty, lx + t.length * 10.6, ly, "end"] : [t, tx, ty, lx, ly, a])), on);
const cellBody = () => path("M150 330 C150 150 330 90 470 100 C650 110 760 190 750 340 C740 480 600 550 440 545 C260 540 150 470 150 330 Z", "#fbe9f0", "#a9456f", 3.5);
const ids = [];
const D = (lesson, slug, title, fn) => ids.push([lesson, slug, title, fn]);

// ---------- Lesson 10: introduction ----------
D(10, "four-tissues", "The four basic tissues", (on) => {
  let s = ""; const x0 = [60, 245, 430, 615];
  // epithelium
  for (let i = 0; i < 4; i++) s += rect(x0[0] + i * 40, 200, 40, 70, C.cell, C.line, 3) + nuc(x0[0] + i * 40 + 20, 238, 9, 14);
  s += rect(x0[0], 270, 160, 5, C.bm, "none", 2, 0);
  // connective
  s += rect(x0[1], 190, 160, 110, C.ct, C.ctline, 6, 1.5); for (let i = 0; i < 5; i++) s += P.fibre(x0[1] + 10, 210 + i * 18, 140); for (let i = 0; i < 4; i++) s += nuc(x0[1] + 28 + i * 38, 215 + (i % 2) * 40, 9, 5);
  // muscle
  s += rect(x0[2], 200, 160, 90, "#f0b3b3", "#a83232", 6, 1.5); for (let i = 0; i < 6; i++) s += line(x0[2] + 6, 212 + i * 13, x0[2] + 154, 212 + i * 13, "#c25a5a", 2) + nuc(x0[2] + 30 + (i * 23) % 100, 216 + i * 13, 6, 3);
  // nervous
  s += ell(x0[3] + 80, 245, 22, 20, "#cfe3f5", "#2f6f8f", 2.5) + nuc(x0[3] + 80, 245, 9, 8); [[-50, -50], [60, -40], [-60, 40], [58, 52]].forEach(([a, b]) => { s += path(`M${x0[3] + 80 + a * 0.35} ${245 + b * 0.35} L${x0[3] + 80 + a} ${245 + b}`, "none", "#2f6f8f", 3); });
  s += path(`M${x0[3] + 102} 250 q40 20 54 60`, "none", "#2f6f8f", 3);
  s += T(on, x0[0] + 80, 340, "Epithelial") + T(on, x0[1] + 80, 340, "Connective") + T(on, x0[2] + 80, 340, "Muscle") + T(on, x0[3] + 80, 340, "Nervous");
  s += T(on, 450, 440, "Covers and lines", 17) + T(on, 450, 465, "Supports and connects", 17) + T(on, 450, 490, "Contracts", 17) + T(on, 450, 515, "Conducts impulses", 17);
  return s;
});
D(10, "hierarchy", "From cell to organism", (on) => {
  let s = ""; const lv = [["Cell", 120], ["Tissue", 270], ["Organ", 420], ["System", 570], ["Organism", 720]];
  lv.forEach(([t, x], i) => { const y = 300 - i * 4; s += rect(x - 55, y - 55, 110, 110, ["#f6cfdc", "#f0dcc0", "#d8e8f8", "#d8f0d8", "#e8d8f0"][i], "#555", 14, 2); s += T(on, x, y + 90, t); if (i < 4) s += path(`M${x + 60} 300 l30 0 m-10 -10 l10 10 l-10 10`, "none", C.ink, 3); });
  s += ell(120, 296, 32, 30, "#f9dfe8", C.line, 2) + nuc(120, 296, 12, 11);
  for (let i = 0; i < 6; i++) s += rect(235 + i * 11, 270, 10, 56, C.cell, C.line, 2);
  s += ell(420, 296, 34, 38, "#c98a8a", "#7a3a3a", 3);
  s += path("M570 250 q20 30 0 50 q-20 20 0 50 M590 250 q20 30 0 50 q-20 20 0 50", "none", "#4a8a4a", 4);
  s += ell(720, 270, 14, 14, "#e8c8a0", "#7a5a2a", 2) + line(720, 284, 720, 330, "#7a5a2a", 4) + line(700, 300, 740, 300, "#7a5a2a", 4) + line(720, 330, 705, 360, "#7a5a2a", 4) + line(720, 330, 735, 360, "#7a5a2a", 4);
  return s;
});
D(10, "section-planes", "How a tube looks when cut in different planes", (on) => {
  let s = rect(90, 240, 260, 90, "#ead6e8", "#8a4fa8", 45, 3) + rect(90, 240, 260, 90, "none", "none", 45, 0);
  s += ell(100, 285, 22, 45, "#fff", "#8a4fa8", 3);
  s += line(220, 220, 220, 350, "#d33", 2.5, "6 4") + line(160, 240, 300, 330, "#2a6", 2.5, "6 4") + line(120, 285, 340, 285, "#36c", 2.5, "6 4");
  s += T(on, 220, 205, "Cross", 18) + T(on, 320, 360, "Oblique", 18) + T(on, 230, 375, "Longitudinal", 18);
  // results
  s += ell(520, 190, 55, 55, "#ead6e8", "#8a4fa8", 3) + ell(520, 190, 25, 25, "#fff", "#8a4fa8", 2.5);
  s += ell(520, 300, 70, 40, "#ead6e8", "#8a4fa8", 3) + ell(520, 300, 36, 16, "#fff", "#8a4fa8", 2.5);
  s += rect(430, 400, 180, 70, "#ead6e8", "#8a4fa8", 6, 3) + rect(430, 421, 180, 28, "#fff", "#8a4fa8", 0, 2.5);
  s += T(on, 650, 200, "Circle: cross section", 17, "start") + T(on, 650, 305, "Oval: oblique section", 17, "start") + T(on, 650, 440, "Two bands: longitudinal", 17, "start");
  return s;
});
D(10, "stains", "H and E staining", (on) => {
  let s = rect(120, 150, 300, 300, "#f4d6e4", "#a9456f", 12, 2.5);
  for (let i = 0; i < 12; i++) s += nuc(160 + (i % 4) * 70, 190 + Math.floor(i / 4) * 85, 16, 12);
  s += rect(560, 150, 220, 90, "#6a4a9f", "#4a2f7d", 10, 2) + rect(560, 300, 220, 90, "#f1a8c6", "#a9456f", 10, 2);
  s += T(on, 670, 275, "Hematoxylin", 20) + T(on, 670, 425, "Eosin", 20);
  s += T(on, 670, 192, "Blue-purple", 20).replace(C.ink, "#fff") + T(on, 670, 352, "Pink-red", 20);
  s += callouts([["Nuclei: basophilic", 176, 190, 560, 480, "start"], ["Cytoplasm and fibres: acidophilic", 330, 360, 120, 500, "start"]], on);
  return s;
});
D(10, "germ-layers", "Origin of the basic tissues", (on) => {
  let s = ""; const cols = [["Ectoderm", 150, "#cfe3f5"], ["Mesoderm", 450, "#f5d4c0"], ["Endoderm", 750, "#d8f0d8"]];
  cols.forEach(([t, x, f]) => { s += ell(x, 180, 85, 55, f, "#555", 2.5); s += T(on, x, 190, t, 20); s += path(`M${x} 235 l0 60 m-8 -10 l8 10 l8 -10`, "none", C.ink, 3); });
  const rows = [["Epidermis, neural tissue", 150], ["Muscle, bone, blood", 450], ["Gut and gland lining", 750]];
  rows.forEach(([t, x]) => { s += rect(x - 120, 310, 240, 90, "#f7f7f7", "#888", 10, 2); s += T(on, x, 362, t, 17); });
  return s;
});

// ---------- Lesson 20: cell theory and cytoplasm ----------
D(20, "generalised-cell", "A generalised animal cell", (on) => {
  let s = cellBody() + P.nucleus(400, 290, 85, 75) + P.rer(470, 235, 170, 4) + P.golgi(540, 395, 110) + P.mito(260, 440, 0.8, 20) + P.mito(640, 190, 0.7, -25) + P.lyso(250, 215) + P.lyso(300, 170, 16) + P.centriole(300, 330, 12);
  for (let i = 0; i < 9; i++) s += P.ribo(190 + (i * 53) % 300, 470 + (i % 2) * 18, 0.45);
  return s + callouts([["Plasma membrane", 152, 340, 20, 400, "start"], ["Nucleus", 400, 290, 20, 110, "start"], ["Rough ER", 560, 255, 700, 120, "start"], ["Golgi apparatus", 590, 400, 690, 460, "start"], ["Mitochondrion", 260, 440, 20, 520, "start"], ["Lysosome", 250, 215, 20, 190, "start"], ["Centrioles", 300, 330, 20, 290, "start"]], on);
});
D(20, "cytoplasm-parts", "Parts of the cytoplasm", (on) => {
  let s = ell(450, 320, 330, 220, "#fbe9f0", "#a9456f", 3.5) + ell(450, 320, 330, 220, "none", "none", 0);
  s += rect(160, 150, 580, 340, "none", "none", 0, 0);
  s += P.mito(280, 250, 0.7) + P.golgi(470, 210, 90) + P.lyso(600, 260, 18) + P.rer(330, 360, 140, 3);
  s += ell(560, 400, 38, 30, "#fff", "#c9a64a", 2) + ell(560, 400, 22, 18, "#f5e6a8", "#c9a64a", 1.5);
  for (let i = 0; i < 6; i++) s += ell(180 + i * 20, 430 + (i % 2) * 12, 5, 5, "#8a5a2a", "none", 0);
  return s + callouts([["Cytosol", 420, 310, 20, 80, "start"], ["Organelles", 280, 250, 20, 180, "start"], ["Inclusion: lipid droplet", 560, 400, 640, 500, "start"], ["Inclusion: glycogen", 190, 440, 20, 520, "start"]], on);
});
D(20, "cell-cycle", "The cell cycle", (on) => {
  let s = ""; const seg = [["G1", 0, 140, "#cfe3f5"], ["S", 140, 250, "#d8f0d8"], ["G2", 250, 320, "#f5e6a8"], ["M", 320, 360, "#f1a8c6"]];
  const arc = (a0, a1, r0, r1, f) => { const p = (a, r) => [450 + Math.cos((a - 90) * Math.PI / 180) * r, 320 + Math.sin((a - 90) * Math.PI / 180) * r]; const [x1, y1] = p(a0, r1), [x2, y2] = p(a1, r1), [x3, y3] = p(a1, r0), [x4, y4] = p(a0, r0); return path(`M${x1} ${y1} A${r1} ${r1} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x2} ${y2} L${x3} ${y3} A${r0} ${r0} 0 ${a1 - a0 > 180 ? 1 : 0} 0 ${x4} ${y4} Z`, f, "#555", 2); };
  seg.forEach(([t, a0, a1, f]) => { s += arc(a0, a1, 90, 200, f); const m = (a0 + a1) / 2; s += T(on, 450 + Math.cos((m - 90) * Math.PI / 180) * 145, 328 + Math.sin((m - 90) * Math.PI / 180) * 145, t, 24); });
  s += T(on, 450, 315, "Interphase", 18) + T(on, 450, 340, "G1 + S + G2", 16);
  s += callouts([["Cell grows", 330, 170, 20, 120, "start"], ["DNA copied", 590, 380, 650, 480, "start"], ["Prepares to divide", 330, 450, 20, 520, "start"], ["Mitosis", 470, 130, 560, 70, "start"]], on);
  return s;
});
D(20, "membranous-vs-not", "Membrane-bound and non-membranous organelles", (on) => {
  let s = rect(60, 140, 360, 380, "#f6f0fa", "#8a4fa8", 14, 2.5) + rect(480, 140, 360, 380, "#fdf4e2", "#c9a64a", 14, 2.5);
  s += P.mito(160, 250, 0.7) + P.golgi(240, 320, 100) + P.lyso(120, 440, 20) + P.lyso(190, 460, 14) + P.rer(260, 220, 120, 2);
  s += P.ribo(560, 260, 1) + P.ribo(640, 300, 1) + P.centriole(700, 260, 24) + P.centriole(720, 400, 24);
  for (let i = 0; i < 4; i++) s += line(540, 400 + i * 14, 660, 410 + i * 14, "#c9a64a", 3);
  s += T(on, 240, 175, "Membrane-bound", 22) + T(on, 660, 175, "Non-membranous", 22);
  s += callouts([["Mitochondrion", 160, 250, 70, 100, "start"], ["Ribosomes", 560, 260, 520, 110, "start"], ["Centrioles", 700, 260, 760, 110, "end"]], on);
  return s;
});
D(20, "cell-size", "Relative sizes in histology", (on) => {
  const items = [["Red blood cell", 7, "#e46a6a"], ["Nucleus", 6, "#8a6ac0"], ["Mitochondrion", 1.5, "#d89a66"], ["Ribosome", 0.025, "#888"], ["Ovum", 120, "#f1c3d4"]];
  let s = line(80, 450, 820, 450, C.ink, 2); const sc = (v) => 80 + (Math.log10(v) + 2) * 140;
  [0.01, 0.1, 1, 10, 100].forEach((v) => { s += line(sc(v), 445, sc(v), 460, C.ink, 2) + T(on, sc(v), 485, v + " um", 16); });
  items.forEach(([t, v, f], i) => { const x = sc(v); s += ell(x, 330 - i * 40, 11, 11, f, "#555", 1.5) + (on ? `<text x="${x + 18}" y="${335 - i * 40}" font-family="Helvetica,Arial,sans-serif" font-size="18" font-weight="700" fill="${C.ink}">${t}</text>` : ""); });
  return s;
});

// ---------- Lesson 30: cytoskeleton, centrioles, cilia, microvilli ----------
D(30, "three-filaments", "The three cytoskeletal filaments", (on) => {
  let s = ""; const y = 250;
  s += path("M80 250 q20 -30 40 0 t40 0 t40 0 t40 0", "none", "#c9803c", 6) + path("M80 262 q20 -30 40 0 t40 0 t40 0 t40 0", "none", "#c9803c", 6);
  for (let i = 0; i < 8; i++) s += ell(380 + i * 30, 250, 14, 14, i % 2 ? "#6a9fd8" : "#9fc4ec", "#2f5f9f", 2); s += rect(366, 236, 240, 28, "none", "#2f5f9f", 14, 2);
  for (let i = 0; i < 7; i++) s += path(`M690 ${200 + i * 16} l180 ${(i % 2) * 6 - 3}`, "none", "#6aa84f", 3);
  s += path("M690 300 l180 0", "none", "#6aa84f", 3);
  s += T(on, 160, 330, "Actin") + T(on, 160, 355, "7 nm", 17) + T(on, 490, 330, "Microtubule") + T(on, 490, 355, "25 nm", 17) + T(on, 780, 330, "Intermediate") + T(on, 780, 355, "10 nm", 17);
  s += T(on, 160, 420, "Shape, movement", 16) + T(on, 490, 420, "Transport, spindle", 16) + T(on, 780, 420, "Strength", 16);
  return s;
});
D(30, "microtubule", "Structure of a microtubule", (on) => {
  let s = ""; for (let r = 0; r < 8; r++) for (let c = 0; c < 6; c++) { const x = 330 + c * 40 + (r % 2) * 10, y = 150 + r * 48; s += ell(x, y, 15, 20, (r + c) % 2 ? "#6a9fd8" : "#9fc4ec", "#2f5f9f", 2); }
  s += ell(700, 240, 62, 62, "#fff", "#2f5f9f", 3); for (let i = 0; i < 13; i++) { const a = i / 13 * Math.PI * 2; s += ell(700 + Math.cos(a) * 52, 240 + Math.sin(a) * 52, 9, 9, "#9fc4ec", "#2f5f9f", 1.5); }
  s += callouts([["Alpha tubulin", 340, 150, 20, 130, "start"], ["Beta tubulin", 380, 198, 20, 230, "start"], ["Protofilament", 450, 300, 20, 330, "start"], ["Hollow centre", 700, 240, 640, 360, "start"], ["13 protofilaments", 740, 215, 600, 140, "start"], ["Plus end", 450, 520, 520, 560, "start"]], on);
  return s;
});
D(30, "centrosome", "Centrosome and centrioles", (on) => {
  let s = ell(450, 300, 190, 150, "#f6f0fa", "#8a4fa8", 2, ) + P.centriole(380, 300, 40) + rect(470, 260, 120, 80, "none", "none", 0, 0);
  s += `<g transform="translate(530 300) rotate(90)">${P.centriole(0, 0, 40)}</g>`;
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; s += line(450 + Math.cos(a) * 190, 300 + Math.sin(a) * 150, 450 + Math.cos(a) * 130, 300 + Math.sin(a) * 100, "#2f5f9f", 2, "3 3"); }
  return s + callouts([["Centriole", 380, 255, 140, 120, "start"], ["Centriole at right angles", 530, 345, 560, 520, "start"], ["Pericentriolar material", 300, 360, 40, 520, "start"], ["Microtubules grow outward", 600, 220, 640, 120, "start"]], on);
});
D(30, "cilium-section", "Cilium: 9 + 2 pattern", (on) => {
  let s = ell(450, 290, 190, 190, "#fdf2f6", "#a9456f", 4);
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 - Math.PI / 2, cx = 450 + Math.cos(a) * 125, cy = 290 + Math.sin(a) * 125; s += `<g transform="translate(${cx} ${cy}) rotate(${a * 180 / Math.PI + 90})">` + ell(-9, 0, 12, 12, "#9fc4ec", "#2f5f9f", 2) + ell(10, 0, 9, 9, "#6a9fd8", "#2f5f9f", 2) + "</g>" + line(450 + Math.cos(a) * 125, 290 + Math.sin(a) * 125, 450, 290, "#2f5f9f", 1, "2 3"); }
  s += ell(432, 290, 14, 14, "#9fc4ec", "#2f5f9f", 2) + ell(468, 290, 14, 14, "#9fc4ec", "#2f5f9f", 2);
  return s + callouts([["Plasma membrane", 450, 100, 560, 70, "start"], ["Outer doublet", 575, 290, 660, 280, "start"], ["Central pair", 468, 290, 660, 400, "start"], ["Radial spoke", 520, 330, 660, 500, "start"]], on);
});
D(30, "microvillus-core", "Microvillus with its actin core", (on) => {
  let s = ""; for (let i = 0; i < 3; i++) { const x = 250 + i * 140; s += rect(x, 150, 70, 190, "#fbe9f0", "#a9456f", 28, 3); for (let k = 0; k < 4; k++) s += line(x + 20 + k * 10, 185, x + 20 + k * 10, 345, "#c9803c", 3); }
  s += rect(200, 340, 460, 160, "#fbe9f0", "#a9456f", 6, 3) + nuc(430, 440, 70, 36) + rect(200, 336, 460, 8, "#e6c0d0", "none", 0, 0);
  s += callouts([["Microvillus", 285, 170, 20, 120, "start"], ["Actin core", 315, 270, 20, 240, "start"], ["Terminal web", 520, 340, 700, 330, "start"], ["Apical cytoplasm", 600, 430, 700, 470, "start"]], on);
  return s;
});

// ---------- Lesson 40: ribosomes, ER, Golgi ----------
D(40, "ribosome-subunits", "A ribosome and its subunits", (on) => {
  let s = ell(250, 260, 90, 62, "#8e8e9a", "#4d4d57", 3) + ell(250, 190, 66, 54, "#b6b6c2", "#4d4d57", 3);
  s += path("M120 400 q80 -60 160 -20 t200 0", "none", "#c9803c", 4) + P.ribo(250, 320, 0.01);
  s += callouts([["Large subunit", 270, 280, 20, 530, "start"], ["Small subunit", 260, 175, 20, 120, "start"], ["mRNA strand", 400, 380, 470, 520, "start"]], on);
  return s;
});
D(40, "rer", "Rough endoplasmic reticulum", (on) => {
  let s = P.nucleus(250, 300, 100, 95, true) + P.rer(430, 190, 360, 6) + P.rer(430, 340, 360, 3);
  s += `<path d="M350 300 q30 -40 70 -90" fill="none" stroke="#2f6f8f" stroke-width="3" stroke-dasharray="4 4"/>`;
  return s + callouts([["Nuclear envelope", 250, 205, 40, 110, "start"], ["Ribosomes", 520, 175, 600, 80, "start"], ["Cisternae", 650, 300, 660, 450, "start"], ["Continuous with envelope", 350, 300, 330, 540, "start"]], on);
});
D(40, "ser", "Smooth endoplasmic reticulum", (on) => {
  let s = P.ser(180, 200, 420) + P.ser(180, 330, 420) + P.mito(720, 250, 0.6);
  s += ell(300, 440, 14, 14, "#f6e7a8", "#c9a64a", 2) + ell(340, 450, 10, 10, "#f6e7a8", "#c9a64a", 2);
  return s + callouts([["Tubular network", 330, 210, 20, 100, "start"], ["No ribosomes", 480, 300, 600, 100, "start"], ["Mitochondrion", 720, 250, 700, 340, "start"], ["Vesicles", 300, 440, 20, 530, "start"]], on);
});
D(40, "golgi-faces", "Golgi apparatus: two faces", (on) => {
  let s = P.golgi(300, 250, 300) + P.rer(70, 130, 120, 2) + P.lyso(780, 460, 16);
  return s + callouts([["Cis face: receives", 330, 265, 20, 520, "start"], ["Trans face: ships", 570, 380, 640, 200, "start"], ["Transport vesicles", 290, 256, 20, 400, "start"], ["Secretory vesicle", 640, 360, 660, 110, "start"], ["Lysosome", 780, 460, 740, 550, "start"]].map((x) => x), on);
});
D(40, "secretory-pathway", "The secretory pathway", (on) => {
  let s = ""; const steps = [["Ribosome on RER", 110], ["Transport vesicle", 300], ["Golgi", 490], ["Secretory vesicle", 680]];
  steps.forEach(([t, x], i) => { s += rect(x - 70, 200, 140, 120, ["#e8e8f0", "#f6f0fa", "#efe6f6", "#f6e7a8"][i], "#666", 14, 2); s += T(on, x, 360, t, 17); });
  [0,1,2].forEach((i) => { const x = steps[i][1]; s += path(`M${x + 72} 260 l56 0 m-10 -10 l10 10 l-10 10`, "none", C.ink, 3); });
  s += P.ribo(110, 250, 1) + P.vesicle(300, 260, 18) + P.golgi(436, 240, 110).replace(/stroke-width="[0-9.]+"/g, 'stroke-width="3"') + P.vesicle(680, 260, 24, "#f6e7a8", "#c9a64a");
  s += T(on, 450, 440, "Protein made, packaged, modified, then exported", 18);
  return s;
});

// ---------- Lesson 50: mitochondria and lysosomes ----------
D(50, "mitochondrion", "Structure of a mitochondrion", (on) => {
  let s = ell(450, 300, 300, 150, "#f4c9a8", "#b0562a", 4) + ell(450, 300, 276, 126, "#f9dcc4", "#b0562a", 2);
  for (let i = -4; i <= 4; i++) s += path(`M${450 + i * 55} ${i % 2 ? 176 : 424} q${i % 2 ? 12 : -12} ${i % 2 ? 80 : -80} 0 ${i % 2 ? 130 : -130}`, "none", "#b0562a", 3.5);
  for (let i = 0; i < 5; i++) s += ell(380 + i * 30, 300, 6, 6, "#8a5a2a", "none", 0);
  return s + callouts([["Outer membrane", 160, 300, 20, 140, "start"], ["Inner membrane", 250, 200, 20, 80, "start"], ["Cristae", 395, 215, 400, 90, "start"], ["Matrix", 450, 300, 20, 520, "start"], ["Intermembrane space", 190, 340, 660, 530, "start"], ["Mitochondrial DNA", 500, 300, 640, 90, "start"]], on);
});
D(50, "atp-flow", "Mitochondria make ATP", (on) => {
  let s = P.mito(450, 300, 2.2).replace(/stroke-width="2.5"/, 'stroke-width="2.5"');
  s += path("M80 300 l120 0 m-12 -10 l12 10 l-12 10", "none", C.ink, 4) + path("M700 300 l120 0 m-12 -10 l12 10 l-12 10", "none", C.ink, 4);
  s += T(on, 130, 270, "Glucose,") + T(on, 130, 296, "O2", 20) .replace("text-anchor", "text-anchor") + T(on, 770, 265, "ATP") + T(on, 770, 340, "CO2, H2O", 18);
  s += T(on, 450, 500, "Inner membrane and cristae carry the electron chain", 18);
  return s;
});
D(50, "lysosome-fusion", "How a lysosome digests", (on) => {
  let s = ell(140, 280, 70, 60, "#f6cfdc", "#a9456f", 3) + ell(130, 280, 22, 22, "#8a6a30", "none", 0);
  s += P.lyso(380, 170, 28) + ell(450, 300, 52, 48, "#f6cfdc", "#a9456f", 3) + ell(450, 300, 24, 24, "#8a6a30", "none", 0) + P.lyso(440, 300, 0.01);
  s += ell(700, 300, 84, 76, "#f6e2a0", "#a07a10", 3.5);
  for (let i = 0; i < 7; i++) s += ell(660 + (i * 17) % 80, 280 + (i * 23) % 60, 4, 4, "#7a5a08", "none", 0);
  s += ell(700, 300, 26, 22, "#8a6a30", "none", 0);
  return s + callouts([["Engulfed particle", 130, 280, 20, 440, "start"], ["Primary lysosome", 380, 170, 330, 90, "start"], ["Phagosome", 450, 300, 360, 440, "start"], ["Phagolysosome", 700, 300, 640, 450, "start"], ["Digestive enzymes", 660, 280, 600, 160, "start"]], on);
});
D(50, "autophagy-peroxisome", "Autophagy and peroxisomes", (on) => {
  let s = rect(60, 110, 360, 390, "#f6f0fa", "#8a4fa8", 14, 2.5) + rect(480, 110, 360, 390, "#fdf4e2", "#c9a64a", 14, 2.5);
  s += ell(240, 290, 100, 90, "#f6e2a0", "#a07a10", 3) + P.mito(240, 290, 0.7, 25) + P.lyso(380, 170, 14);
  s += ell(660, 290, 80, 80, "#fbe9a8", "#c9a64a", 3) + rect(630, 260, 60, 60, "#6a4a2a", "#3a2a1a", 4, 2);
  s += T(on, 240, 150, "Autophagy", 22) + T(on, 660, 150, "Peroxisome", 22) + T(on, 240, 450, "Old organelle digested", 17) + T(on, 660, 450, "Breaks down H2O2, fatty acids", 16);
  return s;
});
D(50, "organelle-roles", "Organelles and what they do", (on) => {
  let s = ""; const L2 = [["Nucleus", "Stores DNA"], ["Rough ER", "Makes secreted proteins"], ["Smooth ER", "Lipids, detox"], ["Golgi", "Modifies and packs"], ["Mitochondrion", "ATP"], ["Lysosome", "Digestion"]];
  L2.forEach(([a, b], i) => { const x = 60 + (i % 2) * 420, y = 100 + Math.floor(i / 2) * 140; s += rect(x, y, 380, 110, "#f7f7fa", "#888", 14, 2); s += T(on, x + 190, y + 46, a, 24) + T(on, x + 190, y + 82, b, 18); });
  return s;
});

// ---------- Lesson 60: nucleus ----------
D(60, "nuclear-envelope", "The nuclear envelope and pores", (on) => {
  let s = P.nucleus(450, 300, 220, 190, true);
  s += P.rer(60, 90, 150, 1) ;
  return s + callouts([["Nuclear pore", 662, 230, 700, 110, "start"], ["Nuclear envelope", 235, 300, 20, 120, "start"], ["Nucleolus", 400, 305, 20, 520, "start"], ["Chromatin", 480, 400, 560, 560, "start"]], on);
});
D(60, "chromatin-types", "Euchromatin and heterochromatin", (on) => {
  let s = ell(450, 300, 240, 200, "#e4d9f4", "#4a2f7d", 4);
  for (let i = 0; i < 40; i++) { const a = i * 2.39, r = 90 + (i % 5) * 28; if (r < 215) s += ell(450 + Math.cos(a) * r * 0.95, 300 + Math.sin(a) * r * 0.8, 8 + (i % 4) * 3, 6 + (i % 3) * 3, "#3b2466", "none", 0); }
  s += ell(450, 300, 70, 55, "#b8a2dc", "none", 0) + ell(430, 290, 24, 20, "#22123f", "none", 0);
  return s + callouts([["Heterochromatin: dark, inactive", 600, 160, 20, 90, "start"], ["Euchromatin: pale, active", 450, 345, 500, 560, "start"], ["Nucleolus", 430, 290, 20, 280, "start"]], on);
});
D(60, "chromosome", "A chromosome", (on) => {
  let s = ""; const arm = (x, dir) => path(`M450 300 C${450 + dir * 40} 220 ${450 + dir * 30} 150 ${450 + dir * 20} 110`, "none", "#6a4a9f", 28);
  s += `<g stroke-linecap="round">` + path("M420 300 C395 230 400 160 408 115", "none", "#8e6fc4", 30) + path("M480 300 C505 230 500 160 492 115", "none", "#8e6fc4", 30) + path("M420 300 C395 370 400 440 408 485", "none", "#8e6fc4", 30) + path("M480 300 C505 370 500 440 492 485", "none", "#8e6fc4", 30) + "</g>" + ell(450, 300, 36, 22, "#3b2466", "none", 0);
  return s + callouts([["Sister chromatids", 405, 190, 60, 120, "start"], ["Centromere", 450, 300, 20, 330, "start"], ["Short arm (p)", 495, 170, 560, 120, "start"], ["Long arm (q)", 495, 430, 560, 470, "start"], ["Telomere", 492, 117, 560, 70, "start"]], on);
});
D(60, "mitosis", "Stages of mitosis", (on) => {
  let s = ""; const names = ["Prophase", "Metaphase", "Anaphase", "Telophase"];
  names.forEach((t, i) => { const cx = 120 + i * 220, cy = 270; s += ell(cx, cy, 90, 90, "#fbe9f0", "#a9456f", 3);
    if (i === 0) for (let k = 0; k < 6; k++) s += path(`M${cx - 40 + k * 14} ${cy - 30} q6 30 0 60`, "none", "#6a4a9f", 5);
    if (i === 1) { s += line(cx - 60, cy, cx + 60, cy, "#2f5f9f", 2, "3 3"); for (let k = 0; k < 5; k++) s += ell(cx - 40 + k * 20, cy, 7, 12, "#6a4a9f", "none", 0); }
    if (i === 2) for (let k = 0; k < 4; k++) s += path(`M${cx - 40 + k * 26} ${cy - 55} l0 24 M${cx - 40 + k * 26} ${cy + 55} l0 -24`, "none", "#6a4a9f", 6);
    if (i === 3) { s += ell(cx - 30, cy, 25, 25, "#8e6fc4", "none", 0) + ell(cx + 30, cy, 25, 25, "#8e6fc4", "none", 0); s += path(`M${cx} ${cy - 90} l0 40 M${cx} ${cy + 90} l0 -40`, "none", "#a9456f", 4); }
    s += T(on, cx, 410, t, 20); });
  return s + T(on, 450, 500, "Chromosomes condense, line up, separate, then two nuclei re-form", 17);
});
D(60, "dna-packing", "How DNA is packed", (on) => {
  let s = ""; const x = [90, 270, 450, 630, 810];
  s += path("M50 300 q20 -30 40 0 t40 0", "none", "#c9803c", 4) ;
  s += path("M50 305 q20 30 40 0 t40 0", "none", "#6a9fd8", 4);
  for (let i = 0; i < 4; i++) s += ell(250 + i * 28, 300, 12, 18, "#c9a64a", "#8a6414", 2) + line(238 + i * 28, 300, 238 + i * 28 - 16, 300, "#555", 2);
  for (let i = 0; i < 12; i++) s += ell(400 + (i % 6) * 18, 280 + Math.floor(i / 6) * 40, 9, 14, "#c9a64a", "#8a6414", 1.5);
  s += rect(600, 200, 90, 200, "#8e6fc4", "#4a2f7d", 40, 2) + ell(780, 300, 60, 100, "#6a4a9f", "#22123f", 3);
  s += T(on, 90, 440, "DNA", 18) + T(on, 290, 440, "Nucleosomes", 18) + T(on, 450, 440, "Chromatin fibre", 18) + T(on, 645, 440, "Loops", 18) + T(on, 780, 440, "Chromosome", 18);
  return s;
});

// ---------- Lesson 70: inclusions and plasma membrane ----------
D(70, "fluid-mosaic", "The plasma membrane: fluid mosaic", (on) => {
  let s = P.membrane(80, 220, 740);
  s += rect(250, 190, 40, 142, "#9fc4ec", "#2f5f9f", 12, 2.5) + rect(520, 200, 50, 120, "#a8d8a0", "#3d7d4d", 14, 2.5) + ell(700, 190, 18, 12, "#f1a8c6", "#a9456f", 2);
  s += ell(180, 200, 5, 5, "#8a5a2a", "none", 0);
  for (let i = 0; i < 5; i++) s += path(`M${330 + i * 6} 190 q-4 -20 4 -34`, "none", "#c9803c", 3);
  return s + callouts([["Phospholipid head", 120, 220, 20, 130, "start"], ["Fatty acid tails", 150, 270, 20, 420, "start"], ["Integral protein", 270, 265, 220, 470, "start"], ["Channel protein", 545, 260, 560, 470, "start"], ["Glycocalyx", 335, 160, 330, 90, "start"], ["Cholesterol", 700, 270, 680, 420, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
});
D(70, "membrane-transport", "Ways across the membrane", (on) => {
  let s = ""; const names = [["Simple diffusion", 110], ["Channel", 330], ["Carrier", 550], ["Pump", 760]];
  s += rect(30, 280, 840, 40, "#f1c3d4", "#a9456f", 0, 2);
  names.forEach(([t, x], i) => { s += T(on, x, 520, t, 18); if (i === 0) s += ell(x, 220, 8, 8, "#2f5f9f", "none", 0) + path(`M${x} 235 l0 120 m-8 -10 l8 10 l8 -10`, "none", C.ink, 3); if (i === 1) s += rect(x - 14, 270, 28, 60, "#a8d8a0", "#3d7d4d", 6, 2) + ell(x, 215, 8, 8, "#2f5f9f", "none", 0) + path(`M${x} 232 l0 130 m-8 -10 l8 10 l8 -10`, "none", C.ink, 3); if (i === 2) s += ell(x, 300, 30, 36, "#9fc4ec", "#2f5f9f", 2) + ell(x - 8, 215, 8, 8, "#2f5f9f", "none", 0) + path(`M${x} 232 l0 130 m-8 -10 l8 10 l8 -10`, "none", C.ink, 3); if (i === 3) s += ell(x, 300, 34, 36, "#f6e2a0", "#a07a10", 2) + T(on, x, 306, "ATP", 14) + path(`M${x} 360 l0 -120 m-8 10 l8 -10 l8 10`, "none", "#b33", 3) + ell(x, 215, 8, 8, "#2f5f9f", "none", 0); });
  return s + T(on, 450, 170, "Outside", 17) + T(on, 450, 460, "Inside", 17);
});
D(70, "endo-exocytosis", "Endocytosis and exocytosis", (on) => {
  let s = rect(40, 300, 820, 30, "#f1c3d4", "#a9456f", 0, 2);
  s += path("M200 300 q40 -90 80 0", "#f1c3d4", "#a9456f", 2.5) + ell(240, 262, 18, 18, "#8a6a30", "none", 0);
  s += ell(240, 400, 30, 30, "#f6cfdc", "#a9456f", 2.5) + ell(240, 400, 12, 12, "#8a6a30", "none", 0);
  s += ell(620, 400, 30, 30, "#f6e7a8", "#c9a64a", 2.5) + path("M600 330 q20 -40 40 0", "#f6e7a8", "#c9a64a", 2.5) + ell(620, 280, 14, 14, "#8a6a30", "none", 0);
  s += path("M240 330 l0 30 m-8 -8 l8 8 l8 -8", "none", C.ink, 3) + path("M620 360 l0 -30 m-8 8 l8 -8 l8 8", "none", C.ink, 3);
  s += T(on, 240, 500, "Endocytosis: takes in", 20) + T(on, 620, 500, "Exocytosis: releases", 20);
  return s;
});
D(70, "inclusions", "Cell inclusions", (on) => {
  let s = ""; const x = [150, 360, 570, 770];
  s += ell(x[0], 280, 60, 55, "#fff", "#c9a64a", 3) + ell(x[0], 280, 40, 35, "#f5e6a8", "none", 0);
  for (let i = 0; i < 14; i++) s += ell(x[1] - 40 + (i * 29) % 80, 250 + (i * 17) % 60, 4, 4, "#8a5a2a", "none", 0); s += ell(x[1], 280, 60, 55, "none", "#a9456f", 2);
  for (let i = 0; i < 10; i++) s += ell(x[2] - 40 + (i * 19) % 80, 250 + (i * 23) % 60, 5, 5, "#7a4a1a", "none", 0); s += ell(x[2], 280, 60, 55, "none", "#a9456f", 2);
  s += path(`M${x[3] - 40} 250 l30 -10 l20 30 l-20 40 l-30 -10 Z`, "#e4d9f4", "#4a2f7d", 2);
  s += T(on, x[0], 400, "Lipid droplet", 18) + T(on, x[1], 400, "Glycogen granules", 18) + T(on, x[2], 400, "Lipofuscin pigment", 18) + T(on, x[3], 400, "Crystal", 18);
  return s;
});

D(70, "membrane-proteins", "Jobs of membrane proteins", (on) => {
  let s = rect(40, 250, 820, 36, "#f1c3d4", "#a9456f", 0, 2); const jobs = [["Channel", "#a8d8a0"], ["Receptor", "#f1a8c6"], ["Enzyme", "#f6e2a0"], ["Anchor", "#9fc4ec"], ["Marker", "#d8c9ee"]];
  jobs.forEach(([t, f], i) => { const x = 110 + i * 170; s += rect(x - 18, 232, 36, 72, f, "#555", 10, 2); s += T(on, x, 360, t, 20); if (i === 1) s += ell(x, 200, 9, 9, "#2f5f9f", "none", 0); if (i === 4) s += path(`M${x} 232 l0 -34 l-14 -12 m14 12 l14 -12`, "none", "#c9803c", 3); if (i === 3) s += line(x, 304, x, 335, "#2f6f8f", 3); });
  return s + T(on, 450, 470, "Each protein type does one job at the cell surface", 18);
});

module.exports = ids;
