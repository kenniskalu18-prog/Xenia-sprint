const { C, rect, ell, path, line, nuc, connective, callouts: callouts0, P, T } = require("./parts.js");
const callouts = (labels, on) => callouts0(labels.map(([t, tx, ty, lx, ly, a]) => (a === "start" && lx < tx - 40 ? [t, tx, ty, lx + t.length * 10.6, ly, "end"] : [t, tx, ty, lx, ly, a])), on);
const ids = []; const D = (lesson, slug, title, fn) => ids.push([lesson, slug, title, fn]);
const ctBg = (x, y, w, h) => rect(x, y, w, h, C.ct, C.ctline, 8, 2);
const col = (x, y, w, n = 5, c = "#d9b05a") => { let o = ""; for (let i = 0; i < n; i++) o += path(`M${x} ${y + i * 9} q${w / 4} ${-10 + (i % 3) * 6} ${w / 2} 0 t${w / 2} ${(i % 2) * 4 - 2}`, "none", c, 3); return o; };
const fibro = (x, y, r = 1) => `<g transform="translate(${x} ${y}) scale(${r})">` + path("M-46 0 q22 -22 46 -4 t46 4 q-22 18 -46 4 t-46 -4 Z", "#f0d9e2", "#a9456f", 2) + ell(0, -1, 18, 8, C.nuc, "#4a2f7d", 1.5) + "</g>";
const mast = (x, y, r = 1) => `<g transform="translate(${x} ${y}) scale(${r})">` + ell(0, 0, 36, 32, "#e6d2f0", "#8a4fa8", 2.5) + [[-14, -8], [10, -14], [14, 8], [-8, 14], [0, 2], [-18, 8]].map(([a, b]) => ell(a, b, 4, 4, "#6a3a8a", "none", 0)).join("") + ell(2, 0, 11, 9, "#4a2f7d", "none", 0) + "</g>";
const macro = (x, y, r = 1) => `<g transform="translate(${x} ${y}) scale(${r})">` + path("M-44 6 q-6 -34 28 -40 q40 -12 56 22 q10 34 -30 40 q-40 8 -54 -22 Z", "#e8d8f0", "#8a4fa8", 2.5) + ell(-4, -2, 16, 14, "#7b55b5", "#4a2f7d", 1.5) + ell(24, 10, 5, 5, "#8a5a2a", "none", 0) + "</g>";
const plasma = (x, y, r = 1) => `<g transform="translate(${x} ${y}) scale(${r})">` + ell(0, 0, 30, 26, "#cfe3f5", "#2f6f8f", 2.5) + ell(-4, 0, 14, 12, "#4a2f7d", "none", 0) + [0, 1, 2, 3, 4, 5].map((i) => line(-4 + Math.cos(i * 1.05) * 6, Math.sin(i * 1.05) * 6, -4 + Math.cos(i * 1.05) * 13, Math.sin(i * 1.05) * 12, "#e6e6f6", 2)).join("") + "</g>";
const adip = (x, y, r = 40) => ell(x, y, r, r, "#fffbe0", "#c9a64a", 2.5) + ell(x + r * 0.72, y - r * 0.2, 6, r * 0.5, "#8e6fc4", "#4a2f7d", 1.5);
const lac = (x, y, w = 50, h = 36, f = "#fff") => ell(x, y, w / 2, h / 2, f, "#2f6f8f", 2) + ell(x, y, w / 4, h / 4, "#8e6fc4", "#4a2f7d", 1.5);
const wbc = (x, y, kind, r = 34) => { let o = ell(x, y, r, r, "#fdf0f4", "#a9456f", 2.5); if (kind === "neut") o += ell(x - 14, y - 4, 10, 8, "#4a2f7d", "none", 0) + ell(x + 2, y + 8, 10, 8, "#4a2f7d", "none", 0) + ell(x + 14, y - 8, 9, 8, "#4a2f7d", "none", 0); if (kind === "eos") { o += ell(x - 14, y, 10, 14, "#4a2f7d", "none", 0) + ell(x + 8, y, 10, 14, "#4a2f7d", "none", 0); for (let i = 0; i < 9; i++) o += ell(x - 22 + (i * 11) % 44, y - 20 + (i * 13) % 40, 3.5, 3.5, "#e46a3a", "none", 0); } if (kind === "baso") { o += ell(x, y, 20, 18, "#4a2f7d", "none", 0); for (let i = 0; i < 8; i++) o += ell(x - 22 + (i * 11) % 44, y - 20 + (i * 13) % 40, 4, 4, "#22123f", "none", 0); } if (kind === "lymph") o += ell(x, y, r * 0.82, r * 0.82, "#4a2f7d", "none", 0); if (kind === "mono") o += path(`M${x - 18} ${y - 10} q26 -22 38 8 q-8 28 -36 16 q-8 -6 -2 -24 Z`, "#7b55b5", "#4a2f7d", 1.5); return o; };

// ---------- Lesson 130: connective tissue ----------
D(130, "ct-components", "Components of connective tissue", (on) => {
  let s = ctBg(120, 140, 660, 360) + col(150, 200, 300) + col(160, 260, 280, 4) + col(430, 400, 300) + fibro(250, 340) + mast(560, 220) + macro(620, 340) + plasma(480, 300);
  s += path("M150 440 q50 -30 100 0 t100 0", "none", "#6a4a2a", 2.5) + path("M600 440 q40 -20 80 0", "none", "#6a4a2a", 2.5);
  return s + callouts([["Collagen fibres", 300, 205, 20, 100, "start"], ["Elastic fibre", 250, 440, 20, 540, "start"], ["Fibroblast", 250, 340, 20, 330, "start"], ["Mast cell", 560, 220, 660, 110, "start"], ["Macrophage", 620, 340, 700, 560, "start"], ["Plasma cell", 480, 300, 440, 560, "start"], ["Ground substance", 400, 160, 470, 110, "start"]], on);
});
D(130, "ct-fibres", "Collagen, reticular and elastic fibres", (on) => {
  let s = rect(60, 150, 240, 300, "#f6ecd2", C.ctline, 10, 2) + rect(330, 150, 240, 300, "#f6ecd2", C.ctline, 10, 2) + rect(600, 150, 240, 300, "#f6ecd2", C.ctline, 10, 2);
  for (let i = 0; i < 4; i++) s += path(`M80 ${200 + i * 50} l200 ${(i % 2) * 14 - 7}`, "none", "#d9b05a", 12);
  for (let i = 0; i < 8; i++) s += line(350 + (i % 4) * 55, 180 + Math.floor(i / 4) * 130, 400 + ((i + 1) % 4) * 50, 300 + Math.floor(i / 4) * 80, "#3a3a4a", 2); for (let i = 0; i < 6; i++) s += line(350, 200 + i * 40, 550, 190 + ((i * 37) % 120) + 20, "#3a3a4a", 2);
  for (let i = 0; i < 5; i++) s += path(`M${620 + (i * 31) % 90} 170 q40 60 -10 120 t30 150`, "none", "#c25a5a", 3);
  s += T(on, 180, 490, "Collagen", 21) + T(on, 450, 490, "Reticular", 21) + T(on, 720, 490, "Elastic", 21) + T(on, 180, 520, "Thick, strong", 16) + T(on, 450, 520, "Fine network", 16) + T(on, 720, 520, "Stretch and recoil", 16);
  return s;
});
D(130, "collagen-synthesis", "How collagen is made", (on) => {
  let s = ""; const st = [["Fibroblast: procollagen", 150], ["Exocytosis", 330], ["Cut to tropocollagen", 530], ["Fibril and fibre", 740]];
  st.forEach(([t, x], i) => { s += T(on, x, 430, t, 16); if (i < 3) s += path(`M${x + 70} 270 l50 0 m-10 -10 l10 10 l-10 10`, "none", C.ink, 3); });
  s += fibro(150, 270, 1.4) + P.vesicle(330, 270, 24, "#f6e7a8", "#c9a64a");
  for (let i = 0; i < 3; i++) s += line(480, 250 + i * 14, 580, 250 + i * 14, "#c9803c", 3);
  for (let i = 0; i < 4; i++) s += line(690, 230 + i * 20, 790, 230 + i * 20, "#d9b05a", 10);
  return s;
});
D(130, "ct-cells", "Cells of connective tissue", (on) => {
  let s = ""; const cs = [[fibro, "Fibroblast", 150], [macro, "Macrophage", 330], [mast, "Mast cell", 510], [plasma, "Plasma cell", 690]];
  cs.forEach(([f, t, x]) => { s += f(x, 260, 1.6) + T(on, x, 400, t, 19); });
  s += T(on, 150, 430, "Makes fibres", 15) + T(on, 330, 430, "Eats debris", 15) + T(on, 510, 430, "Releases histamine", 15) + T(on, 690, 430, "Makes antibody", 15);
  return s;
});
D(130, "ct-classification", "Classification of connective tissue", (on) => {
  let s = ""; const tp = [["Connective tissue proper", 450, 120], ["Loose", 250, 250], ["Dense", 680, 250], ["Areolar", 110, 380], ["Adipose", 250, 380], ["Reticular", 390, 380], ["Regular", 600, 380], ["Irregular", 760, 380]];
  tp.forEach(([t, x, y]) => { s += rect(x - (t.length > 12 ? 130 : 62), y - 26, t.length > 12 ? 260 : 124, 52, "#f7f3e6", C.ctline, 10, 2) + T(on, x, y + 7, t, 19); });
  [[450, 146, 250, 224], [450, 146, 680, 224], [250, 276, 110, 354], [250, 276, 250, 354], [250, 276, 390, 354], [680, 276, 600, 354], [680, 276, 760, 354]].forEach(([a, b, c, d]) => s += line(a, b, c, d, C.ink, 2));
  return s;
});

// ---------- Lesson 140: connective proper and adipose ----------
D(140, "areolar", "Loose areolar connective tissue", (on) => {
  let s = ctBg(100, 120, 700, 400) + col(130, 190, 330, 4) + col(400, 420, 340, 4) + path("M140 330 q60 -40 130 -10 t140 10", "none", "#c25a5a", 3) + fibro(240, 260) + fibro(650, 220) + mast(500, 330, 0.9) + macro(620, 440, 0.9) + plasma(330, 450, 0.9);
  return s + callouts([["Collagen fibre", 220, 195, 20, 100, "start"], ["Elastic fibre", 200, 322, 20, 400, "start"], ["Fibroblast", 650, 220, 700, 80, "start"], ["Mast cell", 500, 330, 700, 330, "start"], ["Macrophage", 620, 440, 700, 560, "start"], ["Plasma cell", 330, 450, 100, 560, "start"]], on);
});
D(140, "adipose", "White adipose tissue", (on) => {
  let s = ctBg(100, 120, 700, 400); const pos = [[200, 220], [300, 200], [400, 230], [500, 210], [600, 230], [250, 320], [350, 330], [450, 320], [550, 340], [650, 320], [210, 430], [320, 440], [430, 430], [540, 440], [650, 430]];
  pos.forEach(([x, y]) => s += adip(x, y, 42)); s += line(100, 300, 800, 300, "none", 0);
  return s + callouts([["Lipid droplet (empty in H and E)", 300, 200, 20, 90, "start"], ["Squeezed nucleus", 342, 195, 650, 90, "start"], ["Thin cytoplasm rim", 258, 330, 640, 560, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
});
D(140, "dense-regular", "Dense regular connective tissue: tendon", (on) => {
  let s = rect(80, 150, 740, 320, "#f6ecd2", C.ctline, 10, 2); for (let i = 0; i < 9; i++) s += path(`M90 ${170 + i * 34} q150 ${(i % 2) * 10 - 5} 300 0 t300 0 t130 0`, "none", "#e0b860", 14);
  for (let i = 0; i < 7; i++) s += ell(180 + (i * 97) % 560, 186 + ((i * 3) % 9) * 34, 12, 5, C.nuc, "#4a2f7d", 1.5);
  return s + callouts([["Parallel collagen bundles", 300, 220, 20, 110, "start"], ["Flattened fibroblast nuclei", 277, 186, 540, 110, "start"], ["Tendon runs bone to muscle", 450, 400, 300, 520, "start"]], on);
});
D(140, "dense-irregular", "Dense irregular connective tissue: dermis", (on) => {
  let s = rect(80, 150, 740, 320, "#f6ecd2", C.ctline, 10, 2); for (let i = 0; i < 12; i++) s += path(`M${100 + (i * 83) % 480} ${170 + (i * 47) % 260} l${100 + (i % 3) * 20} ${((i * 31) % 80) - 40}`, "none", "#e0b860", 12);
  for (let i = 0; i < 6; i++) s += ell(160 + (i * 131) % 600, 200 + (i * 59) % 240, 12, 5, C.nuc, "#4a2f7d", 1.5);
  return s + callouts([["Collagen in all directions", 300, 260, 20, 110, "start"], ["Fibroblast nucleus", 295, 262, 600, 110, "start"], ["Resists pull from any side", 450, 420, 280, 520, "start"]], on);
});
D(140, "reticular", "Reticular tissue", (on) => {
  let s = ctBg(100, 120, 700, 400); for (let i = 0; i < 12; i++) s += line(140 + (i * 61) % 600, 160 + (i * 43) % 300, 200 + (i * 97) % 520, 200 + (i * 71) % 260, "#3a3a4a", 2.5);
  for (let i = 0; i < 14; i++) s += ell(150 + (i * 47) % 600, 170 + (i * 73) % 330, 13, 11, "#8e6fc4", "#4a2f7d", 1.5);
  return s + callouts([["Reticular fibres (type III collagen)", 250, 220, 20, 90, "start"], ["Lymphocyte", 150, 170, 20, 560, "start"], ["Seen in lymph node, spleen, liver", 600, 400, 440, 570, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
});

// ---------- Lesson 150: cartilage ----------
const cart = (kind, on) => { let s = rect(100, 150, 700, 330, "#e8eef6", "#6a8aa8", 10, 2.5);
  if (kind === "hyaline") { for (let i = 0; i < 6; i++) s += lac(210 + (i % 3) * 190, 240 + Math.floor(i / 3) * 140, 56, 40) + (i % 2 ? lac(250 + (i % 3) * 190, 270 + Math.floor(i / 3) * 140, 40, 30) : ""); }
  if (kind === "elastic") { for (let i = 0; i < 8; i++) s += path(`M${120 + (i * 83) % 640} ${170 + (i * 47) % 280} q50 30 100 ${(i % 2) * 40 - 20}`, "none", "#6a3a8a", 3); for (let i = 0; i < 6; i++) s += lac(200 + (i % 3) * 200, 250 + Math.floor(i / 3) * 140, 50, 38); }
  if (kind === "fibro") { for (let i = 0; i < 9; i++) s += path(`M110 ${170 + i * 34} l680 ${(i % 2) * 8 - 4}`, "none", "#e0b860", 12); for (let i = 0; i < 6; i++) s += lac(160 + i * 110, 250 + (i % 2) * 100, 40, 28, "#e8eef6"); }
  return s; };
D(150, "hyaline", "Hyaline cartilage", (on) => cart("hyaline", on) + callouts([["Isogenous group", 230, 255, 600, 100, "start"], ["Chondrocyte in lacuna", 210, 240, 20, 100, "start"], ["Glassy matrix", 450, 330, 560, 540, "start"]], on));
D(150, "elastic-cart", "Elastic cartilage", (on) => cart("elastic", on) + callouts([["Elastic fibres", 270, 200, 20, 100, "start"], ["Chondrocyte", 200, 250, 620, 100, "start"], ["Found in ear and epiglottis", 450, 360, 300, 540, "start"]], on));
D(150, "fibrocartilage", "Fibrocartilage", (on) => cart("fibro", on) + callouts([["Collagen bundles", 300, 204, 20, 100, "start"], ["Rows of chondrocytes", 160, 250, 560, 100, "start"], ["Found in intervertebral discs", 450, 420, 300, 540, "start"]], on));
D(150, "perichondrium", "Perichondrium and cartilage growth", (on) => {
  let s = rect(120, 120, 660, 60, "#f6ecd2", C.ctline, 6, 2) + rect(120, 180, 660, 50, "#dfe8f4", "#6a8aa8", 0, 2) + rect(120, 230, 660, 290, "#e8eef6", "#6a8aa8", 8, 2.5);
  for (let i = 0; i < 9; i++) s += ell(160 + i * 75, 205, 28, 12, "#d8c9ee", "#4a2f7d", 1.5);
  for (let i = 0; i < 5; i++) s += lac(220 + i * 120, 330 + (i % 2) * 90, 56, 40) + (i % 2 ? lac(250 + i * 120, 410, 36, 26) : "");
  return s + callouts([["Fibrous layer", 300, 150, 20, 90, "start"], ["Chondrogenic layer", 300, 205, 20, 290, "start"], ["Chondrocyte", 220, 330, 20, 480, "start"], ["Matrix", 600, 460, 640, 560, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
});
D(150, "cartilage-compare", "Three kinds of cartilage compared", (on) => {
  let s = ""; const k = [["Hyaline", "Trachea, joints", 150, 1], ["Elastic", "Ear, epiglottis", 450, 2], ["Fibro", "Disc, pubic symphysis", 750, 3]];
  k.forEach(([t, u, x, n]) => { s += rect(x - 120, 150, 240, 240, "#e8eef6", "#6a8aa8", 10, 2.5);
    if (n === 1) { s += lac(x - 40, 230, 50, 36) + lac(x + 40, 300, 50, 36) + lac(x - 30, 340, 40, 28); } if (n === 2) { for (let i = 0; i < 5; i++) s += path(`M${x - 110} ${170 + i * 45} q60 20 120 0 t100 0`, "none", "#6a3a8a", 3); s += lac(x - 40, 250, 46, 34) + lac(x + 50, 320, 46, 34); } if (n === 3) { for (let i = 0; i < 6; i++) s += line(x - 112, 168 + i * 36, x + 112, 168 + i * 36, "#e0b860", 10); s += lac(x - 60, 220, 34, 24, "#e8eef6") + lac(x, 292, 34, 24, "#e8eef6") + lac(x + 60, 330, 34, 24, "#e8eef6"); }
    s += T(on, x, 430, t, 22) + T(on, x, 460, u, 16); });
  return s;
});

// ---------- Lesson 160: bone ----------
D(160, "osteon", "An osteon (Haversian system)", (on) => {
  let s = ell(450, 300, 220, 220, "#f3ece0", "#9a8a6a", 3);
  for (let r = 0; r < 4; r++) s += ell(450, 300, 190 - r * 42, 190 - r * 42, "none", "#9a8a6a", 3);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 6 + r * 3; i++) { const a = (i / (6 + r * 3)) * Math.PI * 2 + r, rr = 170 - r * 42; s += ell(450 + Math.cos(a) * rr, 300 + Math.sin(a) * rr, 9, 6, "#8e6fc4", "#4a2f7d", 1.2); }
  s += ell(450, 300, 36, 36, "#e46a6a", "#a83232", 3) + ell(440, 296, 10, 10, "#fff", "none", 0);
  return s + callouts([["Central (Haversian) canal", 450, 300, 20, 100, "start"], ["Concentric lamellae", 450, 232, 610, 100, "start"], ["Osteocyte in lacuna", 450, 135, 600, 60, "start"], ["Interstitial lamellae", 640, 430, 650, 540, "start"], ["Cement line", 658, 300, 700, 300, "start"]], on);
});
D(160, "compact-spongy", "Compact and spongy bone", (on) => {
  let s = rect(120, 100, 660, 90, "#f3ece0", "#9a8a6a", 6, 2.5) + rect(120, 190, 660, 270, "#faf5ea", "#9a8a6a", 6, 2.5);
  for (let i = 0; i < 6; i++) s += ell(180 + i * 108, 145, 32, 32, "none", "#9a8a6a", 2) + ell(180 + i * 108, 145, 9, 9, "#e46a6a", "none", 0);
  for (let i = 0; i < 10; i++) s += path(`M${150 + i * 66} 200 l${(i % 3) * 22 - 22} 70 l${36} 90 l${-26} 90`, "none", "#d4c09a", 14);
  return s + callouts([["Compact bone", 260, 120, 20, 60, "start"], ["Osteon", 288, 145, 520, 60, "start"], ["Trabeculae of spongy bone", 400, 330, 20, 540, "start"], ["Marrow spaces", 520, 300, 640, 400, "start"]], on);
});
D(160, "bone-cells", "The cells of bone", (on) => {
  let s = ""; const x = [150, 360, 570, 770];
  s += ell(x[0], 280, 34, 28, "#cfe3f5", "#2f6f8f", 2.5) + ell(x[0], 280, 14, 12, "#4a2f7d", "none", 0);
  s += ell(x[1], 280, 36, 30, "#d8c9ee", "#4a2f7d", 2.5) + ell(x[1], 280, 12, 10, "#4a2f7d", "none", 0); for (let i = 0; i < 6; i++) s += line(x[1], 280, x[1] + Math.cos(i) * 60, 280 + Math.sin(i) * 60, "#4a2f7d", 2.5);
  s += path(`M${x[2] - 70} 320 q30 -90 70 -90 t70 90 Z`, "#f1c3d4", "#a9456f", 2.5); for (let i = 0; i < 4; i++) s += ell(x[2] - 30 + i * 20, 292, 8, 10, "#4a2f7d", "none", 0);
  s += ell(x[3], 260, 52, 36, "#cfe3f5", "#2f6f8f", 2.5) + ell(x[3] - 16, 260, 10, 10, "#4a2f7d", "none", 0) + ell(x[3] + 6, 262, 10, 10, "#4a2f7d", "none", 0) + ell(x[3] + 26, 258, 10, 10, "#4a2f7d", "none", 0) + path(`M${x[3] - 56} 296 q56 34 112 0`, "none", "#a9456f", 3);
  s += T(on, x[0], 380, "Osteoprogenitor") + T(on, x[1], 380, "Osteocyte") + T(on, x[2], 380, "Osteoblast") + T(on, x[3], 380, "Osteoclast");
  s += T(on, x[0], 408, "Stem cell", 15) + T(on, x[1], 408, "Maintains bone", 15) + T(on, x[2], 408, "Builds bone", 15) + T(on, x[3], 408, "Resorbs bone", 15);
  return s;
});
D(160, "ossification", "Endochondral ossification", (on) => {
  let s = ""; const st = [["Cartilage model", 120], ["Primary centre", 300], ["Secondary centres", 480], ["Adult bone", 660]]; 
  st.forEach(([t, x], i) => { s += rect(x - 24, 150, 48, 260, i === 0 ? "#dfe8f4" : "#faf5ea", "#6a8aa8", 22, 2.5);
    if (i >= 1) s += rect(x - 14, 220, 28, 120, "#d4c09a", "none", 4, 0); if (i >= 2) s += ell(x, 170, 16, 16, "#d4c09a", "none", 0) + ell(x, 392, 16, 16, "#d4c09a", "none", 0); if (i === 3) s += rect(x - 12, 160, 24, 240, "#d4c09a", "none", 4, 0) + rect(x - 5, 200, 10, 160, "#fff6c8", "none", 2, 0);
    s += T(on, x, 450, t, 16); if (i < 3) s += path(`M${x + 40} 280 l50 0 m-10 -10 l10 10 l-10 10`, "none", C.ink, 3); });
  return s;
});
D(160, "bone-remodel", "Bone remodelling", (on) => {
  let s = rect(100, 180, 700, 260, "#faf5ea", "#9a8a6a", 8, 2.5) + ell(300, 310, 70, 40, "#e8dcc0", "#9a8a6a", 2) + ell(560, 310, 70, 40, "#f0ead0", "#9a8a6a", 2);
  s += ell(300, 262, 42, 28, "#cfe3f5", "#2f6f8f", 2.5) + ell(300, 262, 12, 10, "#4a2f7d", "none", 0); for (let i = 0; i < 6; i++) s += ell(520 + i * 14, 266, 8, 9, "#f1c3d4", "#a9456f", 1.5);
  s += path("M360 300 q50 -50 100 0", "none", C.ink, 3) + T(on, 300, 480, "Osteoclast digests old bone", 17) + T(on, 560, 520, "Osteoblasts lay down new bone", 17);
  return s;
});

// ---------- Lesson 170: blood ----------
D(170, "blood-smear", "A blood smear", (on) => {
  let s = rect(100, 100, 700, 420, "#fbeeee", "#c9a0a0", 10, 2); const pts = [[170, 170], [250, 210], [330, 170], [410, 240], [500, 180], [590, 220], [680, 170], [200, 300], [300, 340], [400, 320], [510, 330], [600, 310], [700, 280], [180, 430], [270, 470], [370, 430], [470, 470], [580, 430], [690, 470]];
  pts.forEach(([x, y]) => s += P.rbc(x, y, 26)); s += wbc(450, 300, "neut", 36) + wbc(250, 400, "lymph", 28);
  for (let i = 0; i < 5; i++) s += ell(640 + (i * 13) % 40, 380 + (i * 17) % 40, 5, 5, "#b78ad8", "none", 0);
  return s + callouts([["Red blood cell", 330, 170, 20, 80, "start"], ["Neutrophil", 450, 300, 560, 80, "start"], ["Lymphocyte", 250, 400, 20, 560, "start"], ["Platelets", 650, 400, 700, 560, "start"]], on);
});
D(170, "white-cells", "The five white cells", (on) => {
  let s = ""; const k = [["neut", "Neutrophil", 100], ["eos", "Eosinophil", 280], ["baso", "Basophil", 460], ["lymph", "Lymphocyte", 640], ["mono", "Monocyte", 810]];
  k.forEach(([kind, t, x]) => { s += wbc(x, 260, kind, 56) + T(on, x, 360, t, 18); });
  s += T(on, 100, 392, "3-5 lobes", 15) + T(on, 280, 392, "Two lobes, red granules", 14) + T(on, 460, 392, "Dark granules", 15) + T(on, 640, 392, "Round nucleus", 15) + T(on, 810, 392, "Kidney nucleus", 14);
  return s;
});
D(170, "rbc-platelet", "Red cells and platelets", (on) => {
  let s = P.rbc(250, 280, 90) + `<ellipse cx="250" cy="280" rx="90" ry="36" fill="none" stroke="#fff" stroke-width="0"/>`;
  s += path("M200 440 q50 20 100 0", "none", C.ink, 0);
  for (let i = 0; i < 6; i++) s += ell(580 + (i % 3) * 70, 240 + Math.floor(i / 3) * 80, 20, 14, "#cdb6e8", "#8a4fa8", 2) + ell(580 + (i % 3) * 70, 240 + Math.floor(i / 3) * 80, 8, 6, "#7b55b5", "none", 0);
  return s + T(on, 250, 420, "Biconcave disc, no nucleus", 17) + T(on, 250, 450, "Carries oxygen", 17) + T(on, 640, 420, "Fragments of megakaryocytes", 16) + T(on, 640, 450, "Clotting", 17) + T(on, 250, 150, "Erythrocyte", 24) + T(on, 640, 150, "Platelets", 24);
});
D(170, "haemopoiesis", "Blood cell lineage", (on) => {
  let s = ell(450, 120, 70, 36, "#f3e3a8", "#c9a64a", 2.5) + T(on, 450, 126, "Stem cell", 17);
  const ends = [["Red cell", 100, "#e46a6a"], ["Platelet", 280, "#cdb6e8"], ["Granulocyte", 460, "#fdf0f4"], ["Monocyte", 640, "#d8c9ee"], ["Lymphocyte", 810, "#c9b3e8"]];
  ends.forEach(([t, x, f]) => { s += line(450, 156, x, 360, C.ink, 2) + ell(x, 390, 50, 30, f, "#555", 2.5) + T(on, x, 395, t, 15); });
  return s + T(on, 450, 500, "All blood cells come from one marrow stem cell", 18);
});
D(170, "plasma-cells", "Plasma and formed elements", (on) => {
  let s = rect(240, 100, 100, 400, "#f3e3a8", "#c9a64a", 14, 2.5) + rect(240, 100, 100, 330, "#fbeeee", "none", 0, 0) + rect(240, 400, 100, 30, "#fdf0f4", "none", 0, 0) + rect(240, 430, 100, 70, "#c33", "#a83232", 0, 2.5);
  s += rect(240, 100, 100, 300, "#f3e3a8", "none", 0, 0) + rect(240, 400, 100, 12, "#fdf6f9", "none", 0, 0);
  s += callouts([["Plasma (55%)", 290, 250, 380, 250, "start"], ["White cells and platelets", 290, 406, 380, 380, "start"], ["Red cells (45%)", 290, 470, 380, 480, "start"]], on);
  return s;
});

// ---------- Lesson 180: skeletal muscle LM ----------
D(180, "muscle-ls", "Skeletal muscle in long section", (on) => {
  let s = ""; for (let i = 0; i < 5; i++) { s += rect(100, 150 + i * 70, 700, 56, "#f0b3b3", "#a83232", 14, 2); for (let k = 0; k < 40; k++) s += line(110 + k * 17, 156 + i * 70, 110 + k * 17, 200 + i * 70, k % 2 ? "#d98a8a" : "#c25a5a", 5); for (let j = 0; j < 3; j++) s += ell(150 + ((i * 3 + j) * 223) % 600, 150 + i * 70 + 2, 14, 4, C.nuc, "#4a2f7d", 1.5); }
  return s + callouts([["Cross striations", 280, 245, 20, 90, "start"], ["Peripheral nuclei", 172, 152, 560, 90, "start"], ["Muscle fibre", 600, 320, 700, 560, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
});
D(180, "muscle-ts", "Skeletal muscle in cross section", (on) => {
  let s = rect(100, 110, 700, 400, "#f6ecd2", C.ctline, 10, 2); const pts = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) pts.push([180 + c * 110 + (r % 2) * 40, 170 + r * 95]);
  pts.forEach(([x, y], i) => { s += ell(x, y, 46, 38, "#f0b3b3", "#a83232", 2.5); for (let k = 0; k < 7; k++) s += ell(x - 20 + (k * 11) % 40, y - 14 + (k * 7) % 28, 3, 3, "#c25a5a", "none", 0); s += ell(x + 36, y - 6, 6, 8, C.nuc, "#4a2f7d", 1); });
  return s + callouts([["Muscle fibre", 270, 170, 20, 90, "start"], ["Nucleus at the edge", 306, 164, 560, 90, "start"], ["Endomysium", 225, 215, 20, 560, "start"], ["Perimysium", 780, 300, 640, 560, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
});
D(180, "muscle-layers", "Connective tissue wrappings of muscle", (on) => {
  let s = ell(450, 300, 330, 220, "#f6ecd2", C.ctline, 3); s += ell(450, 300, 300, 195, "none", "#c25a5a", 2.5);
  for (let i = 0; i < 3; i++) { const x = 330 + i * 130; s += ell(x, 300, 95, 80, "#fdf2f2", "#a83232", 2.5); for (let k = 0; k < 6; k++) s += ell(x - 40 + (k % 3) * 40, 275 + Math.floor(k / 3) * 50, 20, 20, "#f0b3b3", "#a83232", 1.5); }
  return s + callouts([["Epimysium: whole muscle", 790, 300, 560, 80, "start"], ["Perimysium: a fascicle", 330, 230, 20, 90, "start"], ["Endomysium: one fibre", 290, 275, 20, 540, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
});
D(180, "fibre-types", "Fibre types in skeletal muscle", (on) => {
  let s = rect(110, 130, 680, 350, "#f6ecd2", C.ctline, 10, 2); const typ = [0, 1, 0, 2, 1, 0, 2, 1, 0, 2, 0, 1];
  typ.forEach((t, i) => { const x = 190 + (i % 4) * 150, y = 220 + Math.floor(i / 4) * 110; s += ell(x, y, 56, 44, ["#b04a4a", "#e08a8a", "#f6dada"][t], "#7a2a2a", 2.5); });
  return s + callouts([["Type I: slow, dark red", 190, 220, 20, 560, "start"], ["Type IIa: intermediate", 340, 220, 330, 80, "start"], ["Type IIb: fast, pale", 490, 330, 560, 560, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
});
D(180, "nmj-lm", "Skeletal muscle and its nerve supply", (on) => {
  let s = rect(120, 330, 660, 120, "#f0b3b3", "#a83232", 20, 2.5); for (let k = 0; k < 30; k++) s += line(135 + k * 21, 338, 135 + k * 21, 442, k % 2 ? "#d98a8a" : "#c25a5a", 6);
  s += path("M120 130 q220 20 300 130 q40 60 40 70", "none", "#2f6f8f", 6) + path("M460 330 q16 -20 40 -20 q30 0 44 20", "#cfe3f5", "#2f6f8f", 3);
  return s + callouts([["Motor axon", 220, 150, 20, 90, "start"], ["Motor end plate", 500, 312, 560, 220, "start"], ["Muscle fibre", 600, 400, 660, 530, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
});

// ---------- Lesson 190: ultrastructure ----------
const sarco = (x, y, w, h, on) => { let s = rect(x, y, w, h, "#fdf2f2", "#a83232", 4, 2.5); const zw = w / 2; s += line(x, y, x, y + h, "#222", 5) + line(x + w, y, x + w, y + h, "#222", 5) + line(x + w / 2, y, x + w / 2, y + h, "#222", 3);
  for (let i = 0; i < 4; i++) s += line(x + 4, y + 14 + i * (h - 28) / 3, x + w * 0.38, y + 14 + i * (h - 28) / 3, "#e8a0a0", 4) + line(x + w - 4, y + 14 + i * (h - 28) / 3, x + w * 0.62, y + 14 + i * (h - 28) / 3, "#e8a0a0", 4);
  for (let i = 0; i < 3; i++) s += line(x + w * 0.24, y + 28 + i * (h - 56) / 2, x + w * 0.76, y + 28 + i * (h - 56) / 2, "#a83232", 7); return s; };
D(190, "sarcomere", "The sarcomere", (on) => sarco(120, 170, 660, 200, on) + callouts([["Z disc", 120, 170, 40, 120, "start"], ["I band", 200, 190, 160, 460, "start"], ["A band", 450, 270, 380, 460, "start"], ["H zone", 450, 220, 460, 110, "start"], ["M line", 450, 350, 560, 460, "start"], ["Actin (thin)", 200, 214, 560, 130, "start"], ["Myosin (thick)", 350, 270, 700, 460, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on));
D(190, "contraction", "Sliding filament contraction", (on) => {
  let s = ""; [[130, 500, "Relaxed"], [330, 380, "Contracted"]].forEach(([y, w, t], i) => { const x = 450 - w / 2; s += rect(x, y, w, 100, "#fdf2f2", "#a83232", 4, 2.5) + line(x, y, x, y + 100, "#222", 5) + line(x + w, y, x + w, y + 100, "#222", 5); for (let k = 0; k < 3; k++) s += line(450 - (i ? 90 : 130), y + 20 + k * 30, 450 + (i ? 90 : 130), y + 20 + k * 30, "#a83232", 8) + line(x + 4, y + 10 + k * 40 - 10, 450 - (i ? 10 : 70), y + 10 + k * 40 - 10, "#e8a0a0", 4) + line(x + w - 4, y + 10 + k * 40 - 10, 450 + (i ? 10 : 70), y + 10 + k * 40 - 10, "#e8a0a0", 4); s += T(on, 450, y + 130, t, 20); });
  return s + T(on, 450, 540, "Thin filaments slide over thick: sarcomere shortens", 17);
});
D(190, "triad", "The triad and T tubule", (on) => {
  let s = rect(120, 140, 660, 340, "#fdf2f2", "#a83232", 10, 2.5);
  for (let i = 0; i < 6; i++) s += rect(160 + i * 105, 180, 20, 260, "#e8a0a0", "none", 6, 0);
  s += path("M120 310 l660 0", "none", "#2f6f8f", 22) + rect(120, 300, 660, 20, "#a9d0ee", "none", 0, 0);
  s += rect(120, 262, 660, 22, "#cfe8c0", "#6a8f3a", 8, 2) + rect(120, 336, 660, 22, "#cfe8c0", "#6a8f3a", 8, 2);
  return s + callouts([["T tubule", 300, 310, 20, 100, "start"], ["Terminal cisterna of SR", 300, 273, 560, 90, "start"], ["Terminal cisterna of SR", 560, 347, 560, 540, "start"], ["Myofibril", 180, 400, 20, 540, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
});
D(190, "myosin-actin", "Thick and thin filaments", (on) => {
  let s = line(120, 220, 780, 220, "#a83232", 10); for (let i = 0; i < 12; i++) s += line(160 + i * 50, 220, 175 + i * 50, 190 - (i % 2) * 8, "#a83232", 4) + ell(178 + i * 50, 186 - (i % 2) * 8, 7, 5, "#a83232", "none", 0);
  for (let i = 0; i < 12; i++) s += ell(140 + i * 54, 330, 14, 12, i % 2 ? "#e0a060" : "#f0c080", "#a06a20", 2) ;
  s += path("M120 330 q300 -26 660 0", "none", "#a06a20", 0);
  return s + callouts([["Myosin head", 538, 190, 560, 90, "start"], ["Thick filament", 300, 220, 20, 130, "start"], ["Actin monomers (thin filament)", 410, 330, 20, 440, "start"], ["Tropomyosin and troponin", 600, 345, 480, 520, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
});
D(190, "myofibril-bundle", "Fibre, myofibril, sarcomere", (on) => {
  let s = ""; s += ell(150, 280, 100, 100, "#f0b3b3", "#a83232", 3);
  for (let i = 0; i < 10; i++) s += ell(110 + (i % 4) * 28, 240 + Math.floor(i / 4) * 30, 11, 11, "#e08a8a", "#a83232", 1.5);
  s += path("M250 280 l90 0 m-10 -10 l10 10 l-10 10", "none", C.ink, 3) + rect(360, 250, 220, 60, "#e08a8a", "#a83232", 8, 2.5) + path("M580 280 l50 0 m-10 -10 l10 10 l-10 10", "none", C.ink, 3);
  for (let i = 0; i < 5; i++) s += line(380 + i * 44, 252, 380 + i * 44, 308, "#222", 3);
  s += rect(650, 260, 160, 40, "#fdf2f2", "#a83232", 4, 2) + line(650, 260, 650, 300, "#222", 4) + line(810, 260, 810, 300, "#222", 4) + line(730, 260, 730, 300, "#222", 2);
  return s + T(on, 150, 420, "Muscle fibre", 19) + T(on, 470, 420, "Myofibril", 19) + T(on, 730, 420, "Sarcomere", 19) + T(on, 150, 450, "Many myofibrils", 15) + T(on, 470, 450, "Chain of sarcomeres", 15) + T(on, 730, 450, "Z to Z", 15);
});

// ---------- Lesson 200: cardiac ----------
const cardiacLS = () => { let s = ""; for (let i = 0; i < 4; i++) { const y = 150 + i * 88; s += rect(100, y, 700, 70, "#f0b3b3", "#a83232", 14, 2); for (let k = 0; k < 40; k++) s += line(110 + k * 17, y + 6, 110 + k * 17, y + 64, k % 2 ? "#d98a8a" : "#c25a5a", 4); s += ell(300 + (i % 2) * 220, y + 36, 22, 14, C.nuc, "#4a2f7d", 1.5); }
  s += path("M360 150 l20 70 l-20 18 l20 70 l-20 18 l20 70 l-20 18 l20 60", "none", "#222", 6) + path("M590 150 l-20 70 l20 18 l-20 70 l20 18 l-20 70 l20 18 l-20 60", "none", "#222", 6); return s; };
D(200, "cardiac-ls", "Cardiac muscle in long section", (on) => cardiacLS() + callouts([["Intercalated disc", 380, 224, 20, 90, "start"], ["Central nucleus", 300, 186, 560, 90, "start"], ["Branching fibres", 700, 330, 640, 540, "start"], ["Cross striations", 200, 330, 20, 540, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on));
D(200, "intercalated-disc", "The intercalated disc", (on) => {
  let s = rect(60, 180, 360, 260, "#f0b3b3", "#a83232", 6, 2.5) + rect(480, 180, 360, 260, "#f0b3b3", "#a83232", 6, 2.5); s += path("M420 180 l30 50 l-30 40 l30 50 l-30 40 l30 50 l-30 30 M480 180 l-30 50 l30 40 l-30 50 l30 40 l-30 50 l30 30", "none", "#222", 3);
  s += rect(432, 240, 16, 14, "#f6e2a0", "#c9a64a", 2, 1.5) + rect(432, 340, 16, 14, "#cfe8c0", "#6a8f3a", 2, 1.5);
  return s + callouts([["Fascia adherens", 440, 247, 20, 130, "start"], ["Desmosome", 460, 300, 580, 130, "start"], ["Gap junction", 440, 347, 560, 530, "start"], ["Mitochondria", 220, 400, 20, 530, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
});
D(200, "cardiac-ts", "Cardiac muscle in cross section", (on) => {
  let s = rect(100, 110, 700, 400, "#f6ecd2", C.ctline, 10, 2); const pts = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) pts.push([170 + c * 112 + (r % 2) * 40, 170 + r * 95]);
  pts.forEach(([x, y], i) => { s += ell(x, y, 46, 40, "#f0b3b3", "#a83232", 2.5); if (i % 3 !== 0) s += ell(x, y, 13, 12, C.nuc, "#4a2f7d", 1.5); });
  s += path("M110 285 q330 30 680 0", "none", "#c25a5a", 4);
  return s + callouts([["Central nucleus", 170, 170, 20, 90, "start"], ["Fibre cut beyond the nucleus", 285, 170, 560, 90, "start"], ["Capillary in endomysium", 500, 288, 540, 560, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
});
D(200, "purkinje", "Purkinje fibres", (on) => {
  let s = rect(100, 140, 700, 90, "#f6ecd2", C.ctline, 8, 2); for (let i = 0; i < 4; i++) s += rect(100, 240 + i * 0, 0, 0, "none", "none", 0, 0);
  for (let i = 0; i < 6; i++) s += ell(180 + i * 108, 300, 46, 48, "#fff6f6", "#c25a5a", 2.5) + ell(180 + i * 108, 300, 14, 12, C.nuc, "#4a2f7d", 1.5);
  s += rect(100, 380, 700, 90, "#f0b3b3", "#a83232", 8, 2) + T(on, 450, 190, "Endocardium", 17).replace(C.ink, "#555");
  return s + callouts([["Large pale Purkinje cell", 288, 300, 560, 90, "start"], ["Ordinary ventricular muscle", 450, 425, 560, 540, "start"], ["Conducts impulses to ventricles", 180, 300, 20, 540, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
});
D(200, "cardiac-vs-skeletal", "Cardiac and skeletal muscle compared", (on) => {
  let s = rect(60, 140, 380, 300, "#f0b3b3", "#a83232", 10, 2) + rect(460, 140, 380, 300, "#f0b3b3", "#a83232", 10, 2);
  for (let k = 0; k < 20; k++) s += line(70 + k * 18, 150, 70 + k * 18, 430, "#d98a8a", 5) + line(470 + k * 18, 150, 470 + k * 18, 430, "#d98a8a", 5);
  s += ell(130, 160, 14, 6, C.nuc, "#4a2f7d", 1) + ell(250, 160, 14, 6, C.nuc, "#4a2f7d", 1) + ell(350, 160, 14, 6, C.nuc, "#4a2f7d", 1) + ell(650, 290, 18, 12, C.nuc, "#4a2f7d", 1.5) + path("M600 140 l20 80 l-20 80 l20 140 M700 140 l-20 80 l20 80 l-20 140", "none", "#222", 5);
  return s + T(on, 250, 480, "Skeletal: many peripheral nuclei", 17) + T(on, 650, 480, "Cardiac: central nucleus, discs", 17);
});

// ---------- Lesson 210: smooth ----------
D(210, "smooth-ls", "Smooth muscle in long section", (on) => {
  let s = rect(100, 110, 700, 400, "#fbf0f4", "#c9a0b0", 10, 2); for (let i = 0; i < 6; i++) { const y = 150 + i * 62; s += path(`M${130 + (i % 2) * 60} ${y} q80 -16 160 0 q80 16 160 0 q80 -16 150 ${(i % 3) * 4}`, "#f1b8cc", "#a9456f", 2.5); s += ell(310 + (i % 2) * 120, y, 30, 7, C.nuc, "#4a2f7d", 1.5); }
  return s + callouts([["Spindle-shaped cell", 200, 150, 20, 90, "start"], ["Central cigar-shaped nucleus", 310, 150, 560, 90, "start"], ["No cross striations", 600, 400, 640, 560, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
});
D(210, "smooth-ts", "Smooth muscle in cross section", (on) => {
  let s = rect(100, 110, 700, 400, "#fbf0f4", "#c9a0b0", 10, 2); const pts = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) pts.push([150 + c * 85 + (r % 2) * 30, 160 + r * 75]);
  pts.forEach(([x, y], i) => { const rr = 12 + (i * 7) % 24; s += ell(x, y, rr, rr, "#f1b8cc", "#a9456f", 2); if (rr > 22) s += ell(x, y, 8, 8, C.nuc, "#4a2f7d", 1.5); });
  return s + callouts([["Cell cut through the nucleus", 235, 160, 20, 90, "start"], ["Cell cut near its tip: no nucleus", 150, 160, 440, 90, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
});
D(210, "smooth-contractile", "How smooth muscle contracts", (on) => {
  let s = ell(250, 300, 190, 90, "#f1b8cc", "#a9456f", 3) + ell(650, 300, 130, 130, "#f1b8cc", "#a9456f", 3);
  for (let i = 0; i < 8; i++) s += line(110 + i * 30, 250 + (i % 3) * 20, 250 + i * 18, 350 - (i % 3) * 20, "#c9803c", 2.5); s += ell(250, 300, 60, 22, C.nuc, "#4a2f7d", 2);
  for (let i = 0; i < 6; i++) s += line(560 + (i % 3) * 40, 250 + Math.floor(i / 2) * 30, 740 - (i % 3) * 30, 340 - Math.floor(i / 2) * 20, "#c9803c", 2.5); s += ell(650, 300, 40, 30, C.nuc, "#4a2f7d", 2);
  s += path("M440 300 l70 0 m-10 -10 l10 10 l-10 10", "none", C.ink, 4);
  return s + T(on, 250, 440, "Relaxed", 20) + T(on, 650, 480, "Contracted", 20) + T(on, 450, 540, "Actin and myosin pull on dense bodies", 17);
});
D(210, "smooth-sites", "Where smooth muscle is found", (on) => {
  let s = ""; const w = [["Gut wall", "two layers", 150], ["Blood vessel", "ring", 330], ["Bladder", "detrusor", 510], ["Uterus", "myometrium", 690]];
  w.forEach(([t, u, x], i) => { if (i === 0) { s += ell(x, 260, 70, 70, "#fbf0f4", "#a9456f", 3) + ell(x, 260, 44, 44, "#fff6e0", "#a9456f", 2) + ell(x, 260, 22, 22, "#fff", "#a9456f", 2); } if (i === 1) { s += ell(x, 260, 66, 66, "#f1b8cc", "#a9456f", 3) + ell(x, 260, 34, 34, "#e46a6a", "#a83232", 2); } if (i === 2) s += path(`M${x - 60} 220 q60 -50 120 0 q20 60 -20 110 q-40 20 -80 0 q-40 -50 -20 -110 Z`, "#f1b8cc", "#a9456f", 3); if (i === 3) s += path(`M${x - 50} 210 q50 -30 100 0 q20 70 -30 130 q-20 20 -40 0 q-50 -60 -30 -130 Z`, "#f1b8cc", "#a9456f", 3); s += T(on, x, 380, t, 20) + T(on, x, 408, u, 16); });
  return s;
});
D(210, "muscle-compare", "Three muscle types side by side", (on) => {
  let s = ""; const x = [150, 450, 750];
  s += rect(60, 150, 180, 200, "#f0b3b3", "#a83232", 10, 2); for (let k = 0; k < 9; k++) s += line(66 + k * 20, 156, 66 + k * 20, 344, "#c25a5a", 5); s += ell(100, 160, 12, 5, C.nuc, "#4a2f7d", 1) + ell(190, 160, 12, 5, C.nuc, "#4a2f7d", 1);
  s += rect(360, 150, 180, 200, "#f0b3b3", "#a83232", 10, 2); for (let k = 0; k < 9; k++) s += line(366 + k * 20, 156, 366 + k * 20, 344, "#d98a8a", 4); s += ell(450, 250, 18, 12, C.nuc, "#4a2f7d", 1.5) + path("M420 150 l16 100 l-16 100", "none", "#222", 4);
  s += rect(660, 150, 180, 200, "#fbf0f4", "#c9a0b0", 10, 2); for (let k = 0; k < 4; k++) s += path(`M670 ${180 + k * 42} q40 -14 80 0 t70 0`, "#f1b8cc", "#a9456f", 2) + ell(750, 180 + k * 42, 22, 6, C.nuc, "#4a2f7d", 1);
  return s + T(on, x[0], 400, "Skeletal", 22) + T(on, x[1], 400, "Cardiac", 22) + T(on, x[2], 400, "Smooth", 22) + T(on, x[0], 430, "Striated, voluntary", 15) + T(on, x[1], 430, "Striated, involuntary", 15) + T(on, x[2], 430, "Not striated, involuntary", 15);
});

// ---------- Lesson 220: spindles and tendon organs ----------
D(220, "muscle-spindle", "The muscle spindle", (on) => {
  let s = rect(80, 120, 740, 360, "#f6e0e0", "#c25a5a", 10, 2) + ell(450, 300, 270, 70, "#fff6e0", "#c9a64a", 3); for (let i = 0; i < 6; i++) s += line(240 + i * 20, 290 + (i % 3) * 14, 640 - i * 6, 290 + (i % 3) * 14, "#e08a8a", 8);
  s += path("M160 140 q200 20 290 150", "none", "#2f6f8f", 5) + path("M760 440 q-200 -20 -290 -140", "none", "#2f6f8f", 5);
  return s + callouts([["Capsule", 450, 232, 20, 90, "start"], ["Intrafusal fibres", 300, 292, 20, 560, "start"], ["Sensory ending", 330, 200, 560, 90, "start"], ["Extrafusal fibres", 120, 160, 560, 560, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
});
D(220, "tendon-organ", "The Golgi tendon organ", (on) => {
  let s = rect(80, 240, 260, 100, "#f0b3b3", "#a83232", 14, 2.5) + rect(560, 240, 260, 100, "#e8dcc0", "#9a8a6a", 14, 2.5); for (let i = 0; i < 5; i++) s += path(`M340 ${250 + i * 18} l220 0`, "none", "#e0b860", 10);
  s += path("M450 220 q-30 -60 -20 -110", "none", "#2f6f8f", 4) + ell(450, 290, 40, 30, "none", "#c9a64a", 2);
  return s + callouts([["Muscle", 200, 290, 20, 440, "start"], ["Tendon", 700, 290, 640, 440, "start"], ["Collagen bundles with nerve endings", 450, 290, 260, 540, "start"], ["Sensory axon", 430, 110, 520, 90, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
});
D(220, "motor-unit", "A motor unit", (on) => {
  let s = ell(110, 140, 36, 30, "#cfe3f5", "#2f6f8f", 2.5) + ell(110, 140, 12, 12, C.nuc, "#4a2f7d", 1); s += path("M146 140 q260 -10 320 120", "none", "#2f6f8f", 5);
  for (let i = 0; i < 5; i++) { s += rect(280, 330 + i * 40 - 20, 520, 26, i % 2 ? "#f0b3b3" : "#e08a8a", "#a83232", 10, 2); s += path(`M466 260 q${i % 2 ? 40 : -20} ${30 + i * 10} ${40 + i * 20} ${70 + i * 40 - 20}`, "none", "#2f6f8f", 2.5); }
  return s + callouts([["Motor neurone", 110, 140, 20, 60, "start"], ["Axon branches", 466, 260, 560, 200, "start"], ["Muscle fibres of one unit", 700, 410, 500, 560, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
});
D(220, "nmj-em", "The neuromuscular junction", (on) => {
  let s = rect(80, 380, 740, 140, "#f0b3b3", "#a83232", 10, 2.5) + path("M80 380 q60 -30 120 0 t120 0 t120 0 t120 0 t120 0 t120 0", "none", "#a83232", 3);
  s += path("M80 140 l260 0 q70 0 70 70 l0 90 q40 60 130 60 q90 0 130 -60 l0 -90 q0 -70 70 -70 l0 0", "none", "none", 0) + path("M300 170 q150 -60 300 0 l0 150 q-150 70 -300 0 Z", "#cfe3f5", "#2f6f8f", 3);
  for (let i = 0; i < 12; i++) s += ell(350 + (i % 6) * 40, 220 + Math.floor(i / 6) * 40, 9, 9, "#f6e7a8", "#c9a64a", 1.5);
  s += rect(330, 330, 240, 14, "#e8f0e0", "#6a8f3a", 4, 1.5);
  return s + callouts([["Synaptic vesicles with ACh", 350, 222, 20, 100, "start"], ["Axon terminal", 460, 180, 620, 100, "start"], ["Synaptic cleft", 450, 337, 620, 330, "start"], ["Junctional folds", 400, 384, 620, 450, "start"], ["Motor end plate of fibre", 200, 450, 20, 560, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
});
D(220, "muscle-disease", "Normal and degenerating muscle", (on) => {
  let s = rect(60, 140, 380, 300, "#f6ecd2", C.ctline, 10, 2) + rect(460, 140, 380, 300, "#f6ecd2", C.ctline, 10, 2);
  for (let i = 0; i < 9; i++) { s += ell(110 + (i % 3) * 120, 190 + Math.floor(i / 3) * 95, 50, 40, "#f0b3b3", "#a83232", 2.5); }
  const sz = [50, 22, 56, 30, 20, 52, 26, 54, 24]; for (let i = 0; i < 9; i++) s += ell(510 + (i % 3) * 120, 190 + Math.floor(i / 3) * 95, sz[i], sz[i] * 0.8, "#f0b3b3", "#a83232", 2.5); s += rect(470, 300, 360, 1, "none", "none", 0, 0);
  return s + T(on, 250, 480, "Uniform fibres", 19) + T(on, 650, 480, "Variable size, fat and scar", 19) + T(on, 450, 530, "Dystrophy loses fibres and replaces them", 16);
});

// ---------- Lesson 230: nervous tissue ----------
const neuron = (on) => { let s = ell(250, 300, 52, 46, "#cfe3f5", "#2f6f8f", 3) + ell(250, 300, 20, 18, C.nuc, "#4a2f7d", 1.5) + ell(250, 300, 8, 8, "#22123f", "none", 0);
  [[-1, -1], [-1, 1], [0, -1.4], [0, 1.4], [-1.3, 0]].forEach(([a, b]) => s += path(`M${250 + a * 40} ${300 + b * 36} l${a * 60} ${b * 40} m${a * -26} ${b * -12} l${a * 40} ${b * 14} m${a * -34} ${b * 20} l${a * 36} ${b * -8}`, "none", "#2f6f8f", 3.5));
  s += path("M302 300 L630 300", "none", "#2f6f8f", 6); for (let i = 0; i < 4; i++) s += rect(350 + i * 70, 288, 50, 24, "#f6e7a8", "#c9a64a", 10, 2);
  s += path("M630 300 l50 -40 m-50 40 l56 8 m-56 -8 l44 50", "none", "#2f6f8f", 4) + ell(690, 256, 8, 8, "#cfe3f5", "#2f6f8f", 2) + ell(690, 306, 8, 8, "#cfe3f5", "#2f6f8f", 2) + ell(676, 350, 8, 8, "#cfe3f5", "#2f6f8f", 2); return s; };
D(230, "neuron-parts", "A multipolar neuron", (on) => neuron(on) + callouts([["Dendrites", 190, 262, 20, 140, "start"], ["Cell body (soma)", 250, 330, 20, 470, "start"], ["Nucleus and nucleolus", 250, 300, 160, 90, "start"], ["Axon", 330, 300, 380, 400, "start"], ["Myelin sheath", 420, 300, 450, 220, "start"], ["Axon terminals", 690, 256, 620, 140, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on));
D(230, "neuron-types", "Types of neurons by shape", (on) => {
  let s = ""; const x = [150, 450, 750];
  s += ell(x[0], 280, 24, 22, "#cfe3f5", "#2f6f8f", 2.5) + path(`M${x[0] - 24} 280 l-80 0 M${x[0] + 24} 280 l90 0`, "none", "#2f6f8f", 4);
  s += ell(x[1], 280, 28, 24, "#cfe3f5", "#2f6f8f", 2.5) + path(`M${x[1] + 28} 280 l30 0 q0 -60 0 -90 M${x[1] + 58} 280 l0 90`, "none", "#2f6f8f", 4) + path(`M${x[1] + 58} 280 q0 0 0 0`, "none", "#2f6f8f", 0);
  s += ell(x[2], 280, 28, 26, "#cfe3f5", "#2f6f8f", 2.5); [[-1, -1], [-1, 1], [0, -1.4], [0, 1.4]].forEach(([a, b]) => s += path(`M${x[2] + a * 22} ${280 + b * 22} l${a * 50} ${b * 50}`, "none", "#2f6f8f", 3.5)); s += path(`M${x[2] + 28} 280 l90 0`, "none", "#2f6f8f", 5);
  return s + T(on, x[0], 420, "Bipolar", 22) + T(on, x[1], 420, "Pseudounipolar", 22) + T(on, x[2], 420, "Multipolar", 22) + T(on, x[0], 450, "Retina", 15) + T(on, x[1], 450, "Dorsal root ganglion", 15) + T(on, x[2], 450, "Motor neurone", 15);
});
D(230, "neuroglia", "Neuroglial cells", (on) => {
  let s = ""; const cs = [["Astrocyte", 150], ["Oligodendrocyte", 330], ["Microglia", 510], ["Ependymal", 690]];
  s += ell(150, 270, 26, 24, "#e8d8f0", "#8a4fa8", 2.5); for (let i = 0; i < 9; i++) s += line(150, 270, 150 + Math.cos(i * 0.7) * 76, 270 + Math.sin(i * 0.7) * 76, "#8a4fa8", 2.5);
  s += ell(330, 270, 24, 22, "#d8f0d8", "#3d7d4d", 2.5); for (let i = 0; i < 4; i++) s += line(330, 270, 330 + Math.cos(i * 1.6 + 0.5) * 70, 270 + Math.sin(i * 1.6 + 0.5) * 70, "#3d7d4d", 3) + rect(330 + Math.cos(i * 1.6 + 0.5) * 60 - 8, 270 + Math.sin(i * 1.6 + 0.5) * 60 - 8, 16, 16, "#f6e7a8", "#c9a64a", 4, 1.5);
  s += ell(510, 270, 16, 14, "#f6e2a0", "#a07a10", 2.5); for (let i = 0; i < 7; i++) s += path(`M510 270 l${Math.cos(i) * 30} ${Math.sin(i) * 30} l${Math.cos(i + 0.6) * 22} ${Math.sin(i + 0.6) * 22}`, "none", "#a07a10", 2);
  for (let i = 0; i < 4; i++) s += rect(650 + i * 20, 230, 20, 70, "#cfe3f5", "#2f6f8f", 3, 2) + path(`M${660 + i * 20} 230 l0 -16 m-4 0 l8 0`, "none", "#2f6f8f", 2);
  s += T(on, 150, 390, cs[0][0], 19) + T(on, 330, 390, cs[1][0], 19) + T(on, 510, 390, cs[2][0], 19) + T(on, 730, 390, cs[3][0], 19);
  s += T(on, 150, 418, "Support, blood-brain barrier", 13) + T(on, 330, 418, "Myelin in the CNS", 13) + T(on, 510, 418, "Brain macrophage", 13) + T(on, 730, 418, "Lines the ventricles", 13);
  return s;
});
D(230, "nissl-cell", "A neuron under the light microscope", (on) => {
  let s = rect(80, 100, 740, 420, "#eef0f6", "#a0a8c0", 10, 2); s += path("M330 330 C300 230 360 180 450 190 C560 200 600 280 560 350 C520 420 380 420 330 330 Z", "#c9b6e4", "#4a2f7d", 3);
  s += ell(450, 300, 52, 48, "#efe6f8", "#4a2f7d", 2) + ell(450, 300, 14, 14, "#22123f", "none", 0); for (let i = 0; i < 14; i++) s += ell(360 + (i * 37) % 190, 230 + (i * 23) % 150, 5, 3.5, "#3b2466", "none", 0);
  s += path("M330 330 C290 360 230 390 150 400 M450 190 C440 140 420 120 380 110 M560 350 C620 400 700 400 780 380", "none", "#7b55b5", 6);
  return s + callouts([["Nissl substance (RER)", 380, 240, 20, 90, "start"], ["Pale nucleus, dark nucleolus", 450, 300, 560, 90, "start"], ["Dendrite", 200, 392, 20, 470, "start"], ["Axon hillock", 720, 392, 520, 560, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
});
D(230, "grey-white", "Grey matter and white matter", (on) => {
  let s = rect(80, 100, 340, 420, "#eef0f6", "#a0a8c0", 10, 2) + rect(480, 100, 340, 420, "#f6f2e8", "#b0a890", 10, 2);
  for (let i = 0; i < 8; i++) { const x = 130 + (i * 71) % 260, y = 150 + (i * 53) % 330; s += ell(x, y, 22, 20, "#c9b6e4", "#4a2f7d", 2.5) + ell(x, y, 8, 8, "#efe6f8", "none", 0); }
  for (let i = 0; i < 40; i++) s += ell(120 + (i * 37) % 280, 140 + (i * 29) % 360, 2, 2, "#a0a8c0", "none", 0);
  for (let i = 0; i < 18; i++) s += ell(520 + (i % 6) * 52, 150 + Math.floor(i / 6) * 120, 20, 20, "#f6e7a8", "#c9a64a", 2) + ell(520 + (i % 6) * 52, 150 + Math.floor(i / 6) * 120, 7, 7, "#c9803c", "none", 0);
  return s + T(on, 250, 570, "Grey matter", 20) + T(on, 250, 550, "", 1) + T(on, 650, 570, "White matter", 20) + callouts([["Neuron cell body", 130, 150, 20, 85, "start"], ["Myelinated axon", 520, 150, 640, 85, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
});

// ---------- Lesson 240: nerves, ganglia, synapses ----------
D(240, "nerve-ts", "A peripheral nerve in cross section", (on) => {
  let s = ell(450, 300, 330, 220, "#f6ecd2", C.ctline, 3.5) + ell(450, 300, 310, 200, "none", "#c9a64a", 2.5);
  [[330, 250], [450, 230], [560, 280], [380, 360], [510, 380]].forEach(([x, y]) => { s += ell(x, y, 72, 58, "#fdf6e6", "#c9a64a", 2.5); for (let k = 0; k < 7; k++) s += ell(x - 34 + (k % 4) * 22, y - 20 + Math.floor(k / 4) * 34, 13, 13, "#f6e7a8", "#c9a64a", 1.5) + ell(x - 34 + (k % 4) * 22, y - 20 + Math.floor(k / 4) * 34, 4.5, 4.5, "#c9803c", "none", 0); });
  s += ell(620, 380, 18, 18, "#e46a6a", "#a83232", 2) + ell(620, 380, 8, 8, "#fff", "none", 0);
  return s + callouts([["Epineurium", 150, 300, 20, 90, "start"], ["Perineurium", 380, 192, 620, 90, "start"], ["Endoneurium", 340, 262, 20, 540, "start"], ["Myelinated axon", 460, 280, 600, 550, "start"], ["Blood vessel", 620, 380, 690, 300, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
});
D(240, "myelin", "Myelin formation by a Schwann cell", (on) => {
  let s = ell(250, 300, 150, 150, "#d8f0d8", "#3d7d4d", 3); for (let r = 0; r < 4; r++) s += ell(250, 300, 118 - r * 18, 118 - r * 18, "none", "#c9a64a", 4) ; s += ell(250, 300, 36, 36, "#cfe3f5", "#2f6f8f", 3) + ell(160, 205, 26, 14, C.nuc, "#4a2f7d", 1.5);
  s += rect(500, 250, 120, 100, "#f6e7a8", "#c9a64a", 12, 2.5) + rect(620, 270, 50, 60, "#cfe3f5", "#2f6f8f", 4, 2.5) + rect(670, 250, 120, 100, "#f6e7a8", "#c9a64a", 12, 2.5) + rect(500, 285, 290, 30, "#cfe3f5", "#2f6f8f", 4, 0) ;
  s += rect(500, 250, 120, 100, "#f6e7a8", "#c9a64a", 12, 2.5) + rect(500, 288, 290, 24, "#cfe3f5", "#2f6f8f", 4, 2) + rect(670, 250, 120, 100, "#f6e7a8", "#c9a64a", 12, 2.5);
  return s + callouts([["Axon", 250, 300, 20, 540, "start"], ["Myelin lamellae", 250, 205, 20, 90, "start"], ["Schwann cell nucleus", 160, 205, 20, 160, "start"], ["Node of Ranvier", 645, 300, 560, 440, "start"], ["Internode", 560, 270, 660, 190, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
});
D(240, "synapse", "A chemical synapse", (on) => {
  let s = path("M120 120 q330 -10 330 150 q0 40 -10 40 l-60 0 l0 40 q-20 20 -60 20 L120 370 Z", "#cfe3f5", "#2f6f8f", 3);
  s = rect(250, 110, 400, 190, "#cfe3f5", "#2f6f8f", 24, 3) + rect(250, 330, 400, 190, "#e6d2f0", "#8a4fa8", 24, 3);
  for (let i = 0; i < 10; i++) s += ell(300 + (i % 5) * 70, 160 + Math.floor(i / 5) * 60, 12, 12, "#f6e7a8", "#c9a64a", 2);
  s += ell(560, 236, 7, 7, "#8a5a2a", "none", 0) + ell(430, 306, 6, 6, "#8a5a2a", "none", 0) + ell(470, 312, 6, 6, "#8a5a2a", "none", 0);
  for (let i = 0; i < 4; i++) s += rect(330 + i * 70, 330, 22, 22, "#b98ad0", "#8a4fa8", 6, 2);
  s += P.mito(560, 200, 0.4);
  return s + callouts([["Presynaptic terminal", 560, 130, 680, 100, "start"], ["Synaptic vesicle", 300, 160, 20, 90, "start"], ["Synaptic cleft", 450, 314, 20, 330, "start"], ["Neurotransmitter", 430, 306, 680, 330, "start"], ["Receptors", 341, 340, 20, 450, "start"], ["Postsynaptic cell", 560, 450, 680, 500, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
});
D(240, "ganglion", "A sensory ganglion", (on) => {
  let s = rect(80, 100, 740, 420, "#f6ecd2", C.ctline, 10, 2); const pts = [[180, 180], [320, 200], [460, 170], [600, 210], [240, 320], [390, 340], [530, 320], [670, 350], [200, 450], [340, 460], [500, 450]];
  pts.forEach(([x, y]) => { s += ell(x, y, 40, 36, "#c9b6e4", "#4a2f7d", 2.5) + ell(x, y, 15, 14, "#efe6f8", "#4a2f7d", 1.5) + ell(x, y, 5, 5, "#22123f", "none", 0); for (let k = 0; k < 8; k++) s += ell(x + Math.cos(k * 0.8) * 46, y + Math.sin(k * 0.8) * 42, 6, 5, "#f6e7a8", "#c9a64a", 1.2); });
  return s + callouts([["Large neuron cell body", 320, 200, 20, 560, "start"], ["Satellite cells", 366, 200, 20, 90, "start"], ["Nerve fibres between", 600, 280, 600, 560, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
});
D(240, "reflex-arc", "A simple reflex arc", (on) => {
  let s = rect(330, 160, 240, 240, "#eef0f6", "#a0a8c0", 40, 2.5) + path("M360 230 q90 -40 180 0 q-10 70 -90 80 q-80 -10 -90 -80 Z", "#d8d0e8", "#8a7ab0", 2);
  s += path("M60 300 L330 300 q60 0 70 -50", "none", "#2f6f8f", 5) + path("M500 270 q50 70 -40 100 L350 380 M470 320 L820 330", "none", "#a9456f", 5);
  s += rect(740, 300, 100, 60, "#f0b3b3", "#a83232", 14, 2.5) + ell(90, 300, 26, 22, "#cfe3f5", "#2f6f8f", 2.5) + ell(440, 290, 14, 14, "#f1c3d4", "#a9456f", 2);
  return s + callouts([["Sensory receptor", 90, 300, 20, 220, "start"], ["Sensory neurone", 200, 300, 120, 440, "start"], ["Spinal cord", 450, 200, 430, 90, "start"], ["Motor neurone", 640, 326, 620, 440, "start"], ["Effector muscle", 790, 330, 660, 540, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
});

module.exports = ids;
