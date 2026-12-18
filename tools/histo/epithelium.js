const L = require("./lib.js");
const { C, rect, ell, path, line, nuc, connective, bmLine, cellShape, stripOf, microvilli, cilia, goblet, callouts, caption } = L;
const T = (on, x, y, t) => (on ? caption(x, y, t) : "");

// Lesson 80 ---------------------------------------------------------------
const polarCell = (on) => {
  let s = connective(180, 470, 540, 90) + bmLine(180, 462, 540);
  s += rect(330, 190, 120, 272, C.cell, C.line, 6) + rect(450, 190, 120, 272, C.cell, C.line, 6);
  s += nuc(390, 380, 38, 30) + nuc(510, 380, 38, 30);
  s += microvilli(330, 190, 240, 8, 14);
  s += rect(448, 196, 4, 22, C.gold, "#9a7418", 1, 1) + rect(448, 222, 4, 16, C.green, "#3d7d4d", 1, 1) + rect(448, 242, 4, 16, C.grey, "#666", 1, 1);
  return s + callouts([["Apical surface", 360, 176, 130, 130, "start"], ["Lateral surface", 450, 320, 640, 290], ["Basal surface", 390, 458, 130, 440, "start"], ["Nucleus", 390, 380, 130, 380, "start"], ["Junctional complex", 450, 227, 620, 195], ["Basement membrane", 600, 464, 640, 440], ["Connective tissue", 620, 520, 650, 560]], on);
};
const basement = (on) => {
  let s = stripOf("columnar", 250, 250, 5, 80, 130);
  s += rect(250, 250, 400, 14, "#d5ecf7", "none", 0, 0) + rect(250, 264, 400, 20, "#1f5d7a", "none", 0, 0);
  s += rect(250, 284, 400, 60, "#e8dcc0", "none", 0, 0);
  for (let i = 0; i < 40; i++) s += line(256 + i * 10, 290 + (i % 4) * 12, 262 + i * 10, 316 + (i % 3) * 8, C.ctline, 1.3);
  s += connective(250, 344, 400, 130);
  return s + callouts([["Epithelial cells", 330, 150, 80, 115, "start"], ["Lamina lucida", 640, 257, 680, 250, "start"], ["Lamina densa", 640, 274, 680, 285, "start"], ["Reticular lamina", 640, 314, 680, 325, "start"], ["Connective tissue", 640, 420, 680, 420, "start"], ["Basal lamina", 250, 270, 20, 275, "start"]].map(([t, tx, ty, lx, ly, a]) => [t, tx, ty, lx, ly, a]), on);
};
const layersCompare = (on) => {
  let s = "";
  const bx = [40, 330, 620];
  s += stripOf("cuboidal", bx[0], 330, 4, 56, 56) + bmLine(bx[0], 330, 224) + connective(bx[0], 335, 224, 60);
  for (let r = 0; r < 3; r++) s += stripOf("cuboidal", bx[1], 330 - r * 52, 4, 56, 52) + bmLine(bx[1], 330, 224);
  s += connective(bx[1], 335, 224, 60);
  const hs = [70, 104, 56, 90]; for (let i = 0; i < 4; i++) s += rect(bx[2] + i * 56, 330 - hs[i], 56, hs[i], C.cell, C.line, 3) + nuc(bx[2] + i * 56 + 28, 330 - hs[i] * (i % 2 ? 0.7 : 0.3), 14, 9);
  s += bmLine(bx[2], 330, 224) + connective(bx[2], 335, 224, 60);
  s += T(on, 152, 440, "Simple") + T(on, 442, 440, "Stratified") + T(on, 732, 440, "Pseudostratified");
  s += `<text x="152" y="470" font-family="Helvetica" font-size="17" fill="#555" text-anchor="middle">${on ? "one layer" : ""}</text><text x="442" y="470" font-family="Helvetica" font-size="17" fill="#555" text-anchor="middle">${on ? "two or more layers" : ""}</text><text x="732" y="470" font-family="Helvetica" font-size="17" fill="#555" text-anchor="middle">${on ? "one layer, nuclei at several levels" : ""}</text>`;
  return s;
};
const shapes3 = (on) => {
  let s = stripOf("squamous", 40, 330, 3, 95, 22) + stripOf("cuboidal", 340, 330, 4, 60, 60) + stripOf("columnar", 640, 330, 5, 44, 130);
  for (const x of [40, 340, 640]) s += bmLine(x, 330, x === 40 ? 285 : x === 340 ? 240 : 220) + connective(x, 335, x === 40 ? 285 : x === 340 ? 240 : 220, 55);
  s += T(on, 182, 440, "Squamous") + T(on, 460, 440, "Cuboidal") + T(on, 750, 440, "Columnar");
  s += `<text x="182" y="470" font-family="Helvetica" font-size="17" fill="#555" text-anchor="middle">${on ? "flat and wide" : ""}</text><text x="460" y="470" font-family="Helvetica" font-size="17" fill="#555" text-anchor="middle">${on ? "as tall as wide" : ""}</text><text x="750" y="470" font-family="Helvetica" font-size="17" fill="#555" text-anchor="middle">${on ? "taller than wide" : ""}</text>`;
  return s;
};
const invasion = (on) => {
  let s = "";
  s += stripOf("cuboidal", 40, 330, 6, 62, 56);
  s += `<g>${rect(70, 220, 78, 58, "#e9a0b8", "#a9456f", 8)}${nuc(109, 249, 24, 20)}${rect(180, 230, 78, 52, "#e9a0b8", "#a9456f", 8)}${nuc(219, 256, 24, 18)}</g>`;
  s += bmLine(40, 330, 372) + connective(40, 335, 372, 80);
  s += stripOf("cuboidal", 490, 330, 6, 62, 56);
  s += rect(520, 220, 78, 58, "#e9a0b8", "#a9456f", 8) + nuc(559, 249, 24, 20);
  s += rect(520, 330, 78, 50, "#e9a0b8", "#a9456f", 8) + nuc(559, 355, 24, 17) + rect(610, 350, 70, 44, "#e9a0b8", "#a9456f", 8) + nuc(645, 372, 20, 14);
  s += bmLine(490, 330, 372).replace(/fill="[^"]+"/, `fill="${C.bm}"`) + connective(490, 335, 372, 80);
  s += rect(527, 326, 66, 12, "#ffffff", "none", 0, 0);
  s += T(on, 226, 465, "Carcinoma in situ") + T(on, 676, 465, "Invasive carcinoma");
  return s + callouts([["Basement membrane intact", 300, 332, 40, 520, "start"], ["Basement membrane breached", 560, 332, 520, 520, "start"], ["Malignant cells", 109, 249, 60, 175, "start"], ["Invading cells", 559, 355, 700, 280, "start"]], on);
};

// Lesson 90 ---------------------------------------------------------------
const simpleSq = (on) => {
  let s = stripOf("squamous", 120, 330, 5, 130, 24) + bmLine(120, 330, 650) + connective(120, 335, 650, 100);
  s += rect(120, 234, 650, 2, "#ffffff", "none", 0, 0);
  s += rect(120, 236, 650, 40, "#fbeaf0", "none", 0, 0).replace('fill="#fbeaf0"', 'fill="#e6f2fb"');
  s = s.replace(/<rect x="120" y="236"[^>]*\/>/, "");
  return s + callouts([["Flat cell", 250, 318, 120, 220, "start"], ["Flattened nucleus", 440, 318, 480, 220, "start"], ["Basement membrane", 600, 332, 520, 480, "start"], ["Connective tissue", 300, 385, 120, 470, "start"], ["Lumen or free surface", 700, 295, 560, 260, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
};
const simpleCub = (on) => {
  let s = "";
  s += ell(450, 250, 150, 105, "#f7efe0", "#c9a85c", 2.5);
  const n = 14; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, cx = 450 + 190 * Math.cos(a), cy = 250 + 140 * Math.sin(a); s += `<g transform="rotate(${(a * 180) / Math.PI + 90} ${r1(cx)} ${r1(cy)})">${rect(cx - 24, cy - 24, 48, 48, C.cell, C.line, 3)}${nuc(cx, cy, 10, 10)}</g>`; }
  s += ell(450, 250, 130, 90, "#fbe9a8", "#c9a85c", 1.5);
  return s + callouts([["Cuboidal cell", 450 + 190, 250, 700, 250, "start"], ["Nucleus", 450 - 190, 250, 80, 140, "start"], ["Colloid", 450, 250, 450, 370, "middle"], ["Follicle wall", 450, 110, 450, 70, "middle"]], on);
};
function r1(n) { return Math.round(n * 10) / 10; }
const simpleCol = (on) => {
  let s = connective(80, 440, 740, 110) + bmLine(80, 435, 740);
  for (let i = 0; i < 7; i++) { const x = 80 + i * 100; s += cellShape("columnar", x, 435, 100, 150); s += microvilli(x, 285, 100, 10, 8); }
  s += goblet(380, 435, 150, 44);
  return s + callouts([["Microvilli (striated border)", 140, 270, 80, 180, "start"], ["Columnar cell", 190, 340, 60, 235, "start"], ["Nucleus", 530, 405, 620, 220, "start"], ["Goblet cell", 380, 330, 560, 150, "start"], ["Basement membrane", 700, 437, 560, 540, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
};
const pseudo = (on) => {
  let s = connective(80, 440, 740, 110) + bmLine(80, 435, 740);
  const hs = [170, 130, 180, 120, 170, 140, 175, 125], ny = [0.3, 0.75, 0.55, 0.8, 0.3, 0.6, 0.4, 0.8];
  for (let i = 0; i < 8; i++) { const x = 100 + i * 85; s += rect(x, 435 - hs[i], 85, hs[i], C.cell, C.line, 4); }
  for (let i = 0; i < 8; i++) { const x = 100 + i * 85; s += nuc(x + 42, 435 - hs[i] * ny[i], 22, 12); }
  s += cilia(100, 435 - 170, 85 * 8, 24, 26).replace(/stroke="#a9456f"/g, 'stroke="#c0668b"');
  s += goblet(437, 435, 130, 38);
  return s + callouts([["Cilia", 200, 245, 60, 170, "start"], ["Goblet cell", 437, 330, 640, 230], ["Nuclei at different levels", 540, 330, 600, 120], ["Basal cell", 650, 420, 700, 480, "start"], ["Basement membrane", 280, 437, 200, 480, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
};
const simpleCuboid = (on) => {
  let s = connective(120, 400, 660, 100) + bmLine(120, 395, 660);
  s += stripOf("cuboidal", 120, 395, 11, 60, 60);
  for (let i = 0; i < 11; i++) s += microvilli(120 + i * 60, 335, 60, 5, 12);
  s += rect(120, 250, 660, 60, "#ffffff", "none", 0, 0);
  return s + callouts([["Brush border", 250, 320, 120, 230, "start"], ["Cuboidal cell", 330, 365, 120, 450, "start"], ["Round central nucleus", 450, 365, 520, 450, "start"], ["Basement membrane", 650, 397, 600, 300, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
};

// Lesson 100 --------------------------------------------------------------
const keratinised = (on) => {
  let s = connective(180, 470, 540, 90) + bmLine(180, 462, 540);
  const layers = [[420, 42, "cuboidal"], [372, 48, "spinous"], [326, 46, "granular"]];
  s += stripOf("cuboidal", 180, 462, 9, 60, 42);
  for (let i = 0; i < 9; i++) s += cellShape("cuboidal", 180 + i * 60, 420, 60, 44) ;
  for (let i = 0; i < 9; i++) s += cellShape("cuboidal", 180 + i * 60, 376, 60, 44);
  for (let i = 0; i < 9; i++) s += rect(180 + i * 60, 336, 60, 40, "#e9b6c6", C.line, 8) + nuc(180 + i * 60 + 30, 356, 14, 7) + rect(180 + i * 60 + 8, 346, 8, 6, "#8b3b5e", "none", 1, 0);
  for (let i = 0; i < 9; i++) s += rect(180 + i * 60, 300, 60, 36, "#f0cf95", "#a9456f", 6, 1.5);
  s += rect(180, 238, 540, 62, "#d8a64c", "#8a6414", 0, 2);
  for (let i = 0; i < 8; i++) s += line(190 + i * 66, 250, 230 + i * 66, 286, "#b88428", 1.5);
  return s + callouts([["Stratum corneum", 300, 268, 40, 215, "start"], ["Stratum granulosum", 380, 318, 40, 330, "start"], ["Stratum spinosum", 420, 398, 740, 385, "start"], ["Stratum basale", 480, 440, 740, 445, "start"], ["Basement membrane", 600, 464, 740, 485, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
};
const nonKer = (on) => {
  let s = connective(180, 470, 540, 90) + bmLine(180, 462, 540);
  for (let i = 0; i < 9; i++) s += cellShape("cuboidal", 180 + i * 60, 462, 60, 48);
  for (let i = 0; i < 9; i++) s += cellShape("cuboidal", 180 + i * 60, 414, 60, 44);
  for (let i = 0; i < 9; i++) s += rect(180 + i * 60, 370, 60, 44, "#f6d8e3", C.line, 4) + nuc(180 + i * 60 + 30, 392, 15, 11);
  for (let i = 0; i < 9; i++) s += rect(180 + i * 60, 336, 60, 34, "#fbe9f0", C.line, 8) + nuc(180 + i * 60 + 30, 353, 18, 6);
  return s + callouts([["Flat surface cells with nuclei", 300, 353, 40, 290, "start"], ["Polygonal middle cells", 420, 392, 740, 380, "start"], ["Cuboidal basal cells that divide", 520, 440, 740, 440, "start"], ["Basement membrane", 600, 464, 740, 500, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
};
const urothelium = (on) => {
  const panel = (x, full) => {
    let s = connective(x, 400, 360, 90) + bmLine(x, 395, 360);
    for (let i = 0; i < 6; i++) s += cellShape("cuboidal", x + i * 60, 395, 60, 42);
    if (!full) {
      for (let i = 0; i < 6; i++) s += rect(x + i * 60 + 4, 300, 52, 52, "#f6d8e3", C.line, 18) + nuc(x + i * 60 + 30, 330, 12, 10);
      for (let i = 0; i < 3; i++) s += path(`M${x + i * 120 + 2} ${300} q56 -62 116 0 Z`, "#fbe9f0", C.line, 2) + nuc(x + i * 120 + 60, 288, 16, 8);
    } else {
      for (let i = 0; i < 6; i++) s += rect(x + i * 60, 340, 60, 20, "#fbe9f0", C.line, 6) + nuc(x + i * 60 + 30, 350, 16, 5);
    }
    return s;
  };
  let s = panel(40, false) + panel(500, true);
  s += T(on, 220, 530, "Empty bladder") + T(on, 680, 530, "Full bladder");
  return s + callouts([["Umbrella cell", 160, 288, 60, 190, "start"], ["Basal cells", 100, 380, 40, 440, "start"], ["Stretched flat surface cells", 620, 350, 520, 290, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
};
const cuboidDuct = (on) => {
  let s = "";
  s += ell(450, 270, 215, 175, "#f7f3ea", "#cbb98e", 2) + ell(450, 270, 120, 80, "#fff", "#cbb98e", 2);
  const n = 18; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, cx = 450 + 135 * Math.cos(a), cy = 270 + 95 * Math.sin(a); s += `<g transform="rotate(${r1((a * 180) / Math.PI + 90)} ${r1(cx)} ${r1(cy)})">${rect(cx - 17, cy - 17, 34, 34, C.cell, C.line, 3)}${nuc(cx, cy, 7, 7)}</g>`; }
  for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * Math.PI * 2, cx = 450 + 172 * Math.cos(a), cy = 270 + 132 * Math.sin(a); s += `<g transform="rotate(${r1((a * 180) / Math.PI + 90)} ${r1(cx)} ${r1(cy)})">${rect(cx - 17, cy - 17, 34, 34, C.cell2, C.line, 3)}${nuc(cx, cy, 7, 7)}</g>`; }
  return s + callouts([["Outer layer", 450 + 172, 270, 700, 270, "start"], ["Inner layer facing the lumen", 450 + 135, 270 - 0.1, 700, 170, "start"], ["Duct lumen", 450, 270, 450, 275, "middle"], ["Connective tissue", 450, 70, 450, 62, "middle"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on).replace(/<text x="450" y="275"[^>]*>Duct lumen<\/text>/, `<text x="450" y="280" font-family="Helvetica" font-size="22" font-weight="600" fill="${C.ink}" text-anchor="middle">${on ? "Duct lumen" : ""}</text>`);
};
const sqcJunction = (on) => {
  let s = connective(60, 420, 780, 90) + bmLine(60, 415, 780);
  for (let i = 0; i < 6; i++) s += cellShape("columnar", 60 + i * 52, 415, 52, 110);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) s += cellShape("cuboidal", 372 + i * 66 - (r % 2) * 8, 415 - r * 38, 66, 38);
  for (let i = 0; i < 7; i++) s += rect(372 + i * 66, 300, 66, 22, "#fbe9f0", C.line, 8) + nuc(372 + i * 66 + 33, 311, 16, 5);
  s += `<path d="M366 440 L366 160" stroke="#c0392b" stroke-width="3" stroke-dasharray="8 7"/>`;
  return s + callouts([["Simple columnar epithelium", 170, 330, 60, 120, "start"], ["Stratified squamous epithelium", 620, 311, 560, 120, "start"], ["Junction", 366, 200, 430, 190, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
};

// Lesson 110 --------------------------------------------------------------
const glandShapes = (on) => {
  const surf = (x) => rect(x, 100, 120, 14, C.cell, C.line, 3);
  const duct = (x, y1, y2) => rect(x - 7, y1, 14, y2 - y1, "#fff", C.line, 2);
  let s = "";
  // simple tubular
  s += surf(30) + duct(90, 114, 230) + rect(83, 230, 14, 120, C.cell2, C.line, 7);
  // simple coiled tubular
  s += surf(190) + duct(250, 114, 220) + path("M250 220 q-40 20 0 40 q40 20 0 40 q-40 20 0 40", "none", C.line, 14).replace('stroke="#a9456f"', 'stroke="#f6cfdc"') + path("M250 220 q-40 20 0 40 q40 20 0 40 q-40 20 0 40", "none", C.line, 2);
  // branched tubular
  s += surf(350) + duct(410, 114, 220) + rect(403, 220, 14, 50, C.cell2, C.line, 7) + path("M410 270 L370 340 M410 270 L450 340 M410 270 L410 350", "none", "#f6cfdc", 14) + path("M410 270 L370 340 M410 270 L450 340 M410 270 L410 350", "none", C.line, 2);
  // simple acinar
  s += surf(510) + duct(570, 114, 250) + ell(570, 290, 42, 42, C.cell2, C.line, 2) + ell(570, 290, 14, 14, "#fff", C.line, 1.5);
  // compound acinar
  s += surf(670) + duct(730, 114, 190) + path("M730 190 L690 250 M730 190 L770 250", "none", "#fff", 12) + path("M730 190 L690 250 M730 190 L770 250", "none", C.line, 2);
  for (const [cx, cy] of [[690, 290], [770, 290], [650, 262], [810, 262]]) s += ell(cx, cy, 28, 28, C.cell2, C.line, 2) + ell(cx, cy, 9, 9, "#fff", C.line, 1.5);
  s += T(on, 90, 400, "Simple tubular") + T(on, 250, 400, "Coiled tubular") + T(on, 410, 400, "Branched tubular") + T(on, 570, 400, "Simple acinar") + T(on, 730, 400, "Compound acinar");
  return s + callouts([["Surface epithelium", 100, 107, 60, 70, "start"], ["Duct", 410, 160, 470, 160, "start"]], on);
};
const secretion = (on) => {
  const panel = (x, mode) => {
    let s = rect(x, 220, 230, 210, "#fff", C.grey, 14, 1.5);
    s += rect(x + 30, 330, 170, 90, C.cell, C.line, 8) + nuc(x + 115, 395, 30, 18);
    const dots = [[70, 350], [100, 342], [130, 350], [160, 342]]; for (const [dx, dy] of dots) s += ell(x + dx, y1(dy), 7, 7, C.gold, "#9a7418", 1.2);
    if (mode === "mero") { s += path(`M${x + 115} 330 q0 -30 0 -60`, "none", "#9a7418", 2) + ell(x + 115, 262, 9, 9, C.gold, "#9a7418", 1.2) + ell(x + 90, 290, 7, 7, C.gold, "#9a7418", 1.2); }
    if (mode === "apo") { s += rect(x + 30, 300, 170, 34, C.cell, C.line, 14) + ell(x + 115, 270, 34, 26, C.cell2, C.line, 2) + ell(x + 115, 270, 12, 10, C.gold, "#9a7418", 1.2); }
    if (mode === "holo") { s = rect(x, 220, 230, 210, "#fff", C.grey, 14, 1.5); for (let i = 0; i < 7; i++) s += ell(x + 40 + (i % 4) * 50, 290 + Math.floor(i / 4) * 55, 26 - i, 20, i < 3 ? C.cell : "#f3dfe5", C.line, 1.5) + ell(x + 40 + (i % 4) * 50, 290 + Math.floor(i / 4) * 55, 8, 6, C.gold, "#9a7418", 1); }
    return s;
  };
  function y1(v) { return v + 20; }
  let s = panel(40, "mero") + panel(335, "apo") + panel(630, "holo");
  s += T(on, 155, 470, "Merocrine") + T(on, 450, 470, "Apocrine") + T(on, 745, 470, "Holocrine");
  s += `<text x="155" y="500" font-family="Helvetica" font-size="17" fill="#555" text-anchor="middle">${on ? "exocytosis, cell intact" : ""}</text><text x="450" y="500" font-family="Helvetica" font-size="17" fill="#555" text-anchor="middle">${on ? "apical cytoplasm pinched off" : ""}</text><text x="745" y="500" font-family="Helvetica" font-size="17" fill="#555" text-anchor="middle">${on ? "whole cell breaks down" : ""}</text>`;
  return s;
};
const serousMucous = (on) => {
  const acinus = (cx, type) => {
    let s = ell(cx, 280, 150, 150, "#f4efe3", "#cbb98e", 2);
    const n = 8; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.2; const px = cx + 95 * Math.cos(a), py = 280 + 95 * Math.sin(a); const deg = (a * 180) / Math.PI + 90;
      s += `<g transform="rotate(${r1(deg)} ${r1(px)} ${r1(py)})">` + path(`M${px - 30} ${py + 45} L${px - 36} ${py - 25} Q${px} ${py - 55} ${px + 36} ${py - 25} L${px + 30} ${py + 45} Z`, type === "serous" ? "#e9b8d1" : "#e8eef9", type === "serous" ? C.line : "#6f86b8", 2) + (type === "serous" ? nuc(px, py + 28, 12, 10) + ell(px, py - 12, 5, 5, "#c0392b", "#8a2a20", 1) + ell(px - 14, py - 4, 5, 5, "#c0392b", "#8a2a20", 1) : `<ellipse cx="${px}" cy="${py + 34}" rx="14" ry="5" fill="#5a4a8f" stroke="#3f3170"/>`) + `</g>`; }
    return s + ell(cx, 280, 28, 28, "#fff", C.line, 1.5);
  };
  let s = acinus(240, "serous") + acinus(660, "mucous");
  s += T(on, 240, 500, "Serous acinus") + T(on, 660, 500, "Mucous acinus");
  return s + callouts([["Round basal nucleus", 240, 395, 50, 545, "start"], ["Apical granules", 240 + 3, 275 - 100, 290, 105, "start"], ["Flattened basal nucleus", 660, 395, 570, 545, "start"], ["Pale foamy cytoplasm", 660, 285 - 100, 700, 105, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
};
const ductSystem = (on) => {
  let s = "";
  s += path("M120 300 L300 300", "none", "#e9c8d6", 18) + path("M300 300 L520 300", "none", "#d9a9bf", 26) + path("M520 300 L760 300", "none", "#c488a6", 38);
  s += path("M120 300 L300 300 L520 300 L760 300", "none", C.line, 1.5);
  for (const [cx, cy] of [[120, 300], [160, 250], [200, 340], [250, 255], [280, 345]]) s += ell(cx, cy, 24, 24, C.cell2, C.line, 2) + ell(cx, cy, 8, 8, "#fff", C.line, 1.5);
  return s + callouts([["Acinus", 160, 250, 60, 150, "start"], ["Intercalated duct", 210, 300, 150, 440, "start"], ["Striated duct", 410, 300, 340, 190, "start"], ["Excretory duct", 640, 300, 640, 200, "start"], ["To the mouth", 760, 300, 720, 400, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
};
const exoEndo = (on) => {
  let s = rect(60, 130, 780, 16, C.cell, C.line, 3) + connective(60, 146, 780, 360);
  // exocrine
  s += rect(188, 146, 22, 120, "#fff", C.line, 2) + ell(199, 300, 55, 40, C.cell2, C.line, 2) + ell(199, 300, 14, 12, "#fff", C.line, 1.5);
  // endocrine
  s += path("M600 146 q0 80 0 130", "none", C.line, 1).replace("stroke-width=\"1\"", "stroke-width=\"1\" stroke-dasharray=\"4 5\"");
  s += ell(600, 310, 70, 44, C.cell2, C.line, 2) + path("M530 350 q40 50 150 0", "none", C.line, 1);
  s += `<circle cx="570" cy="380" r="9" fill="#c0392b"/><circle cx="640" cy="385" r="9" fill="#c0392b"/><path d="M560 420 q40 25 100 0" fill="none" stroke="#c0392b" stroke-width="10"/>`;
  return s + T(on, 199, 470, "Exocrine gland") + T(on, 600, 470, "Endocrine gland") + callouts([["Duct to the surface", 199, 210, 270, 200, "start"], ["Secretory cells", 235, 300, 285, 310, "start"], ["No duct", 600, 220, 640, 210, "start"], ["Hormone into capillary", 570, 380, 330, 540, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
};

// Lesson 120 --------------------------------------------------------------
const junctions = (on) => {
  let s = connective(130, 500, 640, 70) + bmLine(130, 494, 640);
  s += rect(250, 120, 190, 374, C.cell, C.line, 6) + rect(460, 120, 190, 374, C.cell, C.line, 6);
  s += nuc(345, 420, 50, 36) + nuc(555, 420, 50, 36);
  s += microvilli(250, 120, 190, 8, 14) + microvilli(460, 120, 190, 8, 14);
  s += rect(440, 128, 20, 12, "#d33c3c", "#8a2020", 1) + rect(440, 150, 20, 22, C.gold, "#9a7418", 1) + ell(450, 215, 14, 10, "#6f93d6", "#34548f", 1.5) + ell(450, 260, 14, 10, "#6f93d6", "#34548f", 1.5);
  s += rect(441, 320, 18, 28, "#fff", "#2f8a52", 1.5) + line(444, 324, 456, 324, "#2f8a52", 3) + line(444, 334, 456, 334, "#2f8a52", 3) + line(444, 344, 456, 344, "#2f8a52", 3);
  s += ell(300, 494, 20, 7, "#6f93d6", "#34548f", 1.5) + ell(400, 494, 20, 7, "#6f93d6", "#34548f", 1.5) + ell(500, 494, 20, 7, "#6f93d6", "#34548f", 1.5) + ell(600, 494, 20, 7, "#6f93d6", "#34548f", 1.5);
  return s + callouts([["Tight junction", 450, 133, 690, 105, "start"], ["Zonula adherens", 450, 161, 690, 160, "start"], ["Desmosome", 450, 215, 690, 215, "start"], ["Gap junction", 450, 334, 690, 345, "start"], ["Hemidesmosomes", 400, 494, 690, 470, "start"], ["Microvilli", 345, 108, 60, 105, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
};
const tightDetail = (on) => {
  let s = rect(120, 100, 300, 400, C.cell, C.line, 6) + rect(480, 100, 300, 400, C.cell, C.line, 6);
  s += rect(420, 100, 60, 400, "#f9f9fb", "none", 0, 0);
  for (let i = 0; i < 4; i++) s += path(`M420 ${130 + i * 20} q30 -14 60 0 q-30 14 -60 0`, "#d33c3c", "#8a2020", 1.5);
  s += rect(420, 300, 60, 200, "#f9f9fb", "none", 0, 0);
  s += line(420, 300, 420, 500, C.line, 2) + line(480, 300, 480, 500, C.line, 2);
  s += `<text x="450" y="420" font-family="Helvetica" font-size="15" fill="#777" text-anchor="middle">${on ? "gap" : ""}</text>`;
  s += path("M428 230 l44 0", "none", "#c0392b", 3) + `<g>${on ? `<path d="M290 40 l0 40" stroke="#555"/>` : ""}</g>`;
  return s + callouts([["Claudin and occludin strands", 450, 140, 560, 70, "start"], ["Seals the gap between cells", 450, 400, 520, 560, "start"], ["Apical side", 250, 130, 60, 60, "start"], ["Basal side", 250, 480, 60, 545, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
};
const desmosome = (on) => {
  let s = rect(60, 140, 360, 320, C.cell, C.line, 6) + rect(480, 140, 360, 320, C.cell, C.line, 6) + rect(420, 140, 60, 320, "#f9f9fb", "none", 0, 0);
  s += rect(400, 250, 20, 100, "#ca7a2f", "#7b4a14", 2) + rect(480, 250, 20, 100, "#ca7a2f", "#7b4a14", 2);
  for (let i = 0; i < 5; i++) s += line(420, 260 + i * 20, 480, 260 + i * 20, "#555", 1.5);
  for (let i = 0; i < 5; i++) s += path(`M${400} ${265 + i * 18} q-90 ${-40 + i * 20} -150 ${-60 + i * 30}`, "none", "#2f8a52", 2) + path(`M${500} ${265 + i * 18} q90 ${-40 + i * 20} 150 ${-60 + i * 30}`, "none", "#2f8a52", 2);
  return s + callouts([["Desmosomal plaque", 410, 300, 80, 90, "start"], ["Cadherins across the gap", 450, 280, 520, 90, "start"], ["Keratin filaments", 300, 270, 80, 520, "start"], ["Neighbouring cell", 700, 400, 640, 520, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
};
const gapJunction = (on) => {
  let s = rect(60, 100, 360, 400, C.cell, C.line, 6) + rect(480, 100, 360, 400, C.cell, C.line, 6) + rect(420, 100, 60, 400, "#f9f9fb", "none", 0, 0);
  for (let i = 0; i < 3; i++) { const y = 190 + i * 100; s += rect(404, y, 18, 60, "#8cc99a", "#3d7d4d", 2) + rect(478, y, 18, 60, "#8cc99a", "#3d7d4d", 2) + rect(422, y + 22, 56, 16, "#e7f6ec", "none", 0, 0); for (let k = 0; k < 4; k++) s += ell(450, y + 10 + k * 13, 3, 3, "#c0392b", "none", 0); }
  return s + callouts([["Connexon", 413, 220, 80, 120, "start"], ["Channel between the cells", 450, 320, 540, 80, "start"], ["Cell 1", 240, 430, 160, 470, "start"], ["Cell 2", 660, 430, 600, 470, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
};
const ciliumCross = (on) => {
  let s = ell(250, 300, 150, 150, "#fdf3f7", C.line, 3);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 - Math.PI / 2; const cx = 250 + 108 * Math.cos(a), cy = 300 + 108 * Math.sin(a); s += ell(cx, cy, 15, 15, "#e8d9f6", "#5a4a8f", 2) + ell(cx + 4 * Math.cos(a), cy + 4 * Math.sin(a), 7, 7, "#fff", "#5a4a8f", 1.5) + ell(cx - 2 * Math.cos(a), cy - 2 * Math.sin(a), 3, 3, "#5a4a8f", "none", 0); s += line(cx, cy, cx + 26 * Math.cos(a + 1.1), cy + 26 * Math.sin(a + 1.1), "#c0392b", 2); }
  s += ell(250, 300, 14, 14, "#e8d9f6", "#5a4a8f", 2) + ell(250, 300, 7, 7, "#fff", "#5a4a8f", 1.5) + ell(250 + 20, 300 - 6, 13, 13, "#e8d9f6", "#5a4a8f", 2).replace(/ellipse cx="270"/, 'ellipse cx="270"');
  s += rect(560, 100, 70, 330, C.cell, C.line, 6) + rect(645, 100, 70, 330, C.cell, C.line, 6);
  for (let i = 0; i < 2; i++) s += rect(578 + i * 85, 130, 34, 150, "#fff", C.line, 4) + line(595 + i * 85, 140, 595 + i * 85, 270, "#2f8a52", 3) + line(586 + i * 85, 140, 586 + i * 85, 270, "#2f8a52", 3);
  s += rect(560, 430, 155, 70, C.cell2, C.line, 4);
  return s + callouts([["Outer doublets (9)", 250 + 108 * Math.cos(-Math.PI / 2 + 0.7), 300 + 108 * Math.sin(-Math.PI / 2 + 0.7), 420, 135, "start"], ["Central pair (2)", 262, 296, 400, 330, "start"], ["Dynein arm", 250 + 108 * Math.cos(-Math.PI / 2) + 12, 300 - 108 - 22, 90, 75, "start"], ["Actin core of a microvillus", 595, 200, 740, 190, "start"], ["Cell surface", 640, 466, 740, 470, "start"]].map(([t, a, b, c, d, e]) => [t, a, b, c, d, e]), on);
};

module.exports = [
  [80, "polar-cell", "Polarity of an epithelial cell", polarCell], [80, "basement-membrane", "The basement membrane", basement], [80, "layers-compare", "Simple, stratified and pseudostratified epithelium", layersCompare], [80, "cell-shapes", "Squamous, cuboidal and columnar cells", shapes3], [80, "in-situ-invasive", "Carcinoma in situ and invasive carcinoma", invasion],
  [90, "simple-squamous", "Simple squamous epithelium", simpleSq], [90, "thyroid-follicle", "Simple cuboidal epithelium: thyroid follicle", simpleCub], [90, "simple-columnar", "Simple columnar epithelium with goblet cells", simpleCol], [90, "pseudostratified", "Pseudostratified ciliated columnar epithelium", pseudo], [90, "brush-border", "Simple cuboidal epithelium with a brush border", simpleCuboid],
  [100, "keratinised", "Keratinised stratified squamous epithelium", keratinised], [100, "non-keratinised", "Non-keratinised stratified squamous epithelium", nonKer], [100, "urothelium", "Transitional epithelium (empty and full bladder)", urothelium], [100, "stratified-cuboidal-duct", "Stratified cuboidal epithelium in a duct", cuboidDuct], [100, "squamocolumnar", "A squamocolumnar junction", sqcJunction],
  [110, "gland-shapes", "Shapes of exocrine glands", glandShapes], [110, "secretion-modes", "Modes of secretion", secretion], [110, "serous-mucous", "Serous and mucous acini", serousMucous], [110, "duct-system", "The duct system of a salivary gland", ductSystem], [110, "exo-endo", "Exocrine and endocrine glands", exoEndo],
  [120, "junction-complex", "Cell junctions of an epithelium", junctions], [120, "tight-junction", "The tight junction", tightDetail], [120, "desmosome", "The desmosome", desmosome], [120, "gap-junction", "The gap junction", gapJunction], [120, "cilium-microvillus", "Cilium and microvillus", ciliumCross],
];
