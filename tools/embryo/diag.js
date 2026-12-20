// Original labelled drawings for ANA 205 diagram cards. [lesson title, slug, title, fn(on)]. Rendered by render.js to private-assets/lessons (el-*, eu-*).
const { C, rect, ell, path, line, callouts, caption } = require("../histo/lib.js");
const PK = "#f6cfdc", PKD = "#e79ab6", BL = "#cfe3fb", BLD = "#5b8fd1", GD = "#f8e2a0", GDD = "#c9961a", GR = "#cfe8d3", GRD = "#4e9a62", LV = "#e6ddfb", LVD = "#7b55b5", PE = "#f8d3c2", PED = "#c9785a", RD = "#e8736b", INK = "#23232b";
const txt = (x, y, t, s = 18, a = "middle", w = 700, f = INK) => `<text x="${x}" y="${y}" font-family="Helvetica,Arial,sans-serif" font-size="${s}" font-weight="${w}" fill="${f}" text-anchor="${a}">${t}</text>`;
const circ = (x, y, r, f, s = C.line, sw = 2) => ell(x, y, r, r, f, s, sw);
const arrow = (x1, y1, x2, y2, c = INK) => { const a = Math.atan2(y2 - y1, x2 - x1), h = 10; return line(x1, y1, x2, y2, c, 2.5) + path(`M${x2} ${y2} L${x2 - h * Math.cos(a - 0.45)} ${y2 - h * Math.sin(a - 0.45)} L${x2 - h * Math.cos(a + 0.45)} ${y2 - h * Math.sin(a + 0.45)}Z`, c, c, 1); };
const D = [];
const add = (l, s, t, f) => D.push([l, s, t, f]);

add("Sertoli cells and the mature sperm", "spermatozoon", "The spermatozoon", (on) => `
 ${path("M330 300 C420 300 470 280 560 300 S700 320 810 300", "none", "#8a5f59", 4)}${path("M330 300 L190 300", "none", "#8a5f59", 4)}
 ${ell(130, 300, 80, 54, BL, BLD, 3)}${path("M180 262 C226 270 226 330 180 338 C204 316 204 284 180 262Z", BLD, BLD, 2)}${ell(120, 300, 44, 36, LV, LVD, 2)}
 ${rect(190, 290, 22, 20, GD, GDD, 4, 2)}
 ${rect(212, 284, 118, 32, GD, GDD, 12, 2.5)}${[0, 1, 2, 3, 4, 5].map((i) => line(226 + i * 18, 286, 226 + i * 18, 314, GDD, 2)).join("")}
 ${callouts([["Acrosome", 160, 276, 120, 190, "middle"], ["Nucleus", 110, 300, 60, 400, "middle"], ["Neck", 200, 300, 260, 400, "middle"], ["Middle piece (mitochondria)", 270, 300, 330, 190, "start"], ["Principal piece", 450, 296, 450, 400, "middle"], ["End piece", 780, 304, 760, 400, "middle"]], on)}`);

add("Gametogenesis: oogenesis and chromosome errors", "oocyte-layers", "A secondary oocyte at ovulation", (on) => `
 ${[...Array(18)].map((_, i) => { const a = i / 18 * 6.283; return circ(450 + Math.cos(a) * 218, 320 + Math.sin(a) * 218, 24, PK, PKD, 2); }).join("")}
 ${circ(450, 320, 196, "#fdf0e4", PED, 3)}${circ(450, 320, 168, PE, PED, 2)}${circ(450, 320, 70, "#e9a98d", PED, 2)}${circ(430, 328, 26, LV, LVD, 2)}
 ${ell(655, 190, 28, 18, PE, PED, 2)}
 ${callouts([["Corona radiata", 232, 320, 60, 120, "start"], ["Zona pellucida", 275, 250, 40, 480, "start"], ["Perivitelline space", 640, 200, 700, 120, "start"], ["First polar body", 665, 190, 700, 60, "start"], ["Cytoplasm", 485, 360, 640, 480, "start"], ["Spindle (meiosis II)", 430, 328, 640, 540, "start"]], on)}`);

add("Gametogenesis: oogenesis and chromosome errors", "nondisjunction", "Non-disjunction in meiosis", (on) => {
  const chr = (x, y, c) => path(`M${x} ${y - 20} V${y + 20}`, "none", c, 9) + path(`M${x + 12} ${y - 20} V${y + 20}`, "none", c, 9);
  const row = (y, lab, xs, cs) => xs.map((x, i) => circ(x, y, 34, "#fff", C.line, 2.5) + chr(x - 8, y, cs[i])).join("");
  return `${txt(450, 90, "Error in meiosis I: both homologues go to one cell", 18)}
 ${circ(450, 170, 44, "#fff", C.line, 3)}${chr(430, 170, LVD)}${chr(462, 170, GRD)}
 ${arrow(430, 220, 300, 280)}${arrow(470, 220, 600, 280)}
 ${circ(300, 330, 50, "#fff", C.line, 3)}${chr(278, 330, LVD)}${chr(310, 330, GRD)}${circ(600, 330, 30, "#fff", C.line, 3)}
 ${arrow(300, 390, 210, 450)}${arrow(300, 390, 390, 450)}${arrow(600, 370, 600, 450)}
 ${circ(210, 490, 30, "#fff", C.line, 3)}${chr(204, 490, LVD)}${circ(390, 490, 30, "#fff", C.line, 3)}${chr(384, 490, GRD)}${circ(600, 490, 24, "#fff", C.line, 3)}
 ${callouts([["Both homologues to one pole", 295, 330, 70, 270, "start"], ["Gamete with extra chromosome (n+1)", 210, 520, 10, 575, "start"], ["Gamete missing a chromosome (n-1)", 600, 510, 890, 575, "end"], ["Fertilized: trisomy or monosomy", 390, 520, 560, 575, "start"]], on)}`;
});

add("Spermatogenesis", "seminiferous-tubule", "Wall of a seminiferous tubule", (on) => {
  let s = rect(60, 150, 780, 300, "#fff8ec", C.line, 18, 3) + rect(60, 150, 780, 300, "none", "#c9a57a", 18, 1);
  s += rect(120, 190, 660, 220, "#fdeaf1", PKD, 16, 3); s += rect(160, 230, 580, 140, "#fff", "#e9c6d3", 10, 1.5);
  const bm = (x) => circ(x, 210, 22, PK, PKD, 2) + circ(x, 210, 10, LVD, LVD, 1);
  [200, 330, 460, 590, 720].forEach((x) => (s += bm(x)));
  [260, 400, 530, 660].forEach((x) => (s += circ(x, 262, 20, "#e6ddfb", LVD, 2) + circ(x, 262, 9, LVD, LVD, 1)));
  [300, 430, 560].forEach((x) => (s += circ(x, 310, 15, "#cfe3fb", BLD, 2) + circ(x, 310, 6, BLD, BLD, 1)));
  [250, 370, 500, 620].forEach((x) => (s += circ(x, 345, 11, "#d9f0e0", GRD, 2)));
  [230, 330, 450, 570, 690].forEach((x) => (s += path(`M${x} 365 q10 -10 6 -26`, "none", GRD, 2.5)));
  s += path("M330 410 L350 330 L370 300 L390 330 L410 410Z", "#f8e2a0", GDD, 2);
  return s + callouts([["Basement membrane", 120, 300, 20, 60, "start"], ["Spermatogonium", 200, 210, 330, 100, "start"], ["Primary spermatocyte", 260, 262, 80, 520, "start"], ["Secondary spermatocyte", 430, 310, 380, 520, "start"], ["Spermatid", 500, 345, 670, 520, "start"], ["Spermatozoa in the lumen", 570, 352, 770, 480, "start"], ["Sertoli cell", 350, 330, 330, 560, "middle"]], on);
});

add("The ovarian cycle", "follicle-graafian", "A mature (Graafian) follicle", (on) => `
 ${circ(450, 320, 250, "#fdeff3", PKD, 3)}${circ(450, 320, 228, "#f6cfdc", PKD, 2)}${circ(450, 320, 200, "#fff0f5", PKD, 2)}${circ(450, 320, 150, "#cfe3fb", BLD, 2.5)}
 ${path("M450 320 C400 250 360 210 330 200", "none", PKD, 1)}
 ${circ(330, 190, 56, "#fff0f5", PKD, 2.5)}${circ(330, 190, 40, PE, PED, 2)}${circ(330, 190, 20, "#e9a98d", PED, 2)}${circ(325, 196, 8, LV, LVD, 1.5)}
 ${callouts([["Theca externa", 450, 92, 60, 60, "start"], ["Theca interna", 450, 114, 60, 120, "start"], ["Granulosa cells", 450, 140, 560, 60, "start"], ["Antrum (liquor folliculi)", 520, 330, 640, 420, "start"], ["Cumulus oophorus", 360, 150, 640, 130, "start"], ["Oocyte with zona pellucida", 330, 190, 60, 480, "start"]], on)}`);

add("The ovarian cycle", "follicle-sequence", "Follicle development and the corpus luteum", (on) => {
  const st = (x, y, k) => {
    if (k === 0) return circ(x, y, 14, PE, PED, 2) + circ(x, y, 24, "none", PKD, 1.5);
    if (k === 1) return circ(x, y, 34, "#fff0f5", PKD, 2) + circ(x, y, 18, PE, PED, 2);
    if (k === 2) return circ(x, y, 44, "#fdeff3", PKD, 2) + circ(x - 8, y - 8, 14, PE, PED, 2) + circ(x + 12, y + 10, 10, "#cfe3fb", BLD, 1.5) + circ(x + 20, y - 6, 8, "#cfe3fb", BLD, 1.5);
    if (k === 3) return circ(x, y, 62, "#fdeff3", PKD, 2) + circ(x, y, 42, "#cfe3fb", BLD, 2) + circ(x - 26, y - 26, 12, PE, PED, 2);
    if (k === 4) return circ(x, y, 56, "#f8e2a0", GDD, 2.5) + circ(x, y, 20, "#fff4c8", GDD, 1.5);
    return circ(x, y, 24, "#eee", "#999", 2);
  };
  let s = ""; const xs = [90, 235, 390, 560, 730]; [0, 1, 2, 3, 4].forEach((k, i) => { s += st(xs[i], 310, k); if (i < 4) s += arrow(xs[i] + 70, 310, xs[i + 1] - 70, 310); });
  s += txt(480, 520, "Follicular phase (days 1 to 14)", 18, "middle", 700, PED) + txt(730, 520, "Luteal phase", 18, "middle", 700, GDD);
  return s + callouts([["Primordial follicle", 90, 310, 100, 150, "middle"], ["Primary follicle", 235, 310, 235, 450, "middle"], ["Secondary follicle", 390, 310, 390, 150, "middle"], ["Mature follicle", 560, 330, 560, 450, "middle"], ["Corpus luteum", 730, 310, 730, 150, "middle"]], on);
});

add("Phases of the uterine cycle", "endometrium-layers", "Layers of the endometrium", (on) => `
 ${rect(80, 100, 740, 90, "#f3c8b8", PED, 6, 3)}
 ${rect(80, 190, 740, 150, "#fbe3ea", PKD, 0, 3)}${[0, 1, 2, 3, 4, 5, 6].map((i) => path(`M${150 + i * 105} 200 q-14 40 10 80 q14 30 -6 50`, "none", PKD, 2.5)).join("")}
 ${rect(80, 340, 740, 60, "#e9b8c8", PKD, 0, 3)}${rect(80, 400, 740, 110, "#d6a3b8", "#9a5774", 0, 3)}
 ${[0, 1, 2].map((i) => path(`M${200 + i * 230} 510 C${190 + i * 230} 400 ${230 + i * 230} 330 ${200 + i * 230} 220 s30 -40 10 -80`, "none", RD, 3)).join("")}
 ${callouts([["Compact layer", 90, 140, 840, 130, "end"], ["Spongy layer (glands)", 150, 260, 840, 260, "end"], ["Basal layer", 120, 370, 840, 375, "end"], ["Myometrium", 130, 450, 840, 470, "end"], ["Spiral artery", 205, 400, 40, 560, "start"]], on)}
 ${txt(450, 70, "Functional layer = compact + spongy; it is shed in menstruation", 16)}`);

add("Hormonal control, menarche and menopause", "cycle-hormones", "Hormones and the 28-day cycle", (on) => {
  const X = (d) => 90 + d * 26, Y = (v) => 440 - v * 3.2;
  const curve = (pts, c) => path(pts.map(([d, v], i) => `${i ? "L" : "M"}${X(d)} ${Y(v)}`).join(" "), "none", c, 4);
  let s = rect(X(0), 80, X(5) - X(0), 360, "#f9d9d9", "none", 0, 0) + rect(X(5), 80, X(14) - X(5), 360, "#e1eefc", "none", 0, 0) + rect(X(14), 80, X(28) - X(14), 360, "#fff2cf", "none", 0, 0);
  s += line(90, 440, 820, 440, INK, 2.5) + line(90, 80, 90, 440, INK, 2.5) + line(X(14), 80, X(14), 440, "#999", 2, "6 6");
  s += txt(X(2.5), 100, "Menses", 15, "middle", 700, "#a33") + txt(X(9.5), 100, "Proliferative", 15, "middle", 700, BLD) + txt(X(21), 100, "Secretory", 15, "middle", 700, GDD);
  s += curve([[0, 12], [6, 14], [11, 30], [13, 60], [14, 36], [16, 30], [21, 45], [24, 30], [28, 10]], "#d94a8c");
  s += curve([[0, 5], [12, 5], [13, 8], [14, 6], [16, 38], [21, 70], [24, 40], [28, 5]], "#1a8f5a");
  s += curve([[0, 20], [4, 28], [9, 14], [13, 30], [14, 95], [15, 20], [28, 6]], "#e07a1a");
  s += curve([[0, 12], [5, 22], [10, 16], [13, 22], [14, 55], [15, 14], [28, 8]], "#2f6fb3");
  for (const d of [0, 7, 14, 21, 28]) s += txt(X(d), 465, d, 15) ;
  s += txt(450, 495, "Day of cycle", 16) ;
  return s + callouts([["Oestrogen", X(13), Y(60), 240, 130, "end"], ["Progesterone", X(21), Y(70), 680, 130, "start"], ["LH surge", X(14), Y(95), 470, 130, "start"], ["FSH", X(5), Y(22), 130, 520, "end"], ["Ovulation", X(14), 440, 560, 545, "middle"]], on);
});

add("Fertilization", "acrosome-reaction", "Sperm penetrating the egg", (on) => `
 ${circ(450, 470, 280, "#fdf0e4", PED, 3)}${circ(450, 470, 240, PE, PED, 2.5)}${[...Array(14)].map((_, i) => { const a = Math.PI + (i + 0.5) / 14 * Math.PI; return circ(450 + Math.cos(a) * 320, 470 + Math.sin(a) * 320, 22, PK, PKD, 2); }).join("")}
 ${circ(450, 470, 150, "#e9a98d", PED, 2)}${[...Array(10)].map((_, i) => circ(450 + Math.cos(Math.PI + (i + 0.5) / 10 * Math.PI) * 142, 470 + Math.sin(Math.PI + (i + 0.5) / 10 * Math.PI) * 142, 4, GDD, GDD, 1)).join("")}
 ${ell(450, 240, 30, 20, BL, BLD, 2.5)}${path("M437 224 C462 218 462 262 437 256", BLD, BLD, 1)}${path("M450 260 C455 300 445 330 450 360", "none", "#8a5f59", 3)}
 ${ell(600, 150, 30, 20, BL, BLD, 2.5, -30)}${path("M620 120 C640 90 660 90 690 70", "none", "#8a5f59", 3)}
 ${callouts([["Corona radiata", 120, 330, 30, 300, "start"], ["Zona pellucida", 232, 400, 30, 360, "start"], ["Sperm head: acrosome reaction", 450, 235, 640, 250, "start"], ["Cortical granules", 322, 430, 30, 420, "start"], ["Oocyte plasma membrane", 305, 500, 30, 480, "start"], ["Second polar body / meiosis II", 450, 470, 560, 480, "start"]], on)}`);

add("Cleavage and the morula", "cleavage-stages", "Cleavage from zygote to morula", (on) => {
  const blast = (x, y, r, n) => { let s = circ(x, y, r + 14, "#fdf0e4", PED, 2); const pos = { 1: [[0, 0, r * .85]], 2: [[-r * .45, 0, r * .5], [r * .45, 0, r * .5]], 4: [[-r * .45, -r * .45, r * .45], [r * .45, -r * .45, r * .45], [-r * .45, r * .45, r * .45], [r * .45, r * .45, r * .45]], 8: [] }[n] ?? []; for (const [dx, dy, rr] of pos) s += circ(x + dx, y + dy, rr, PK, PKD, 2); if (n === 16) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; s += circ(x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .6, r * .24, PK, PKD, 1.5); } if (n === 16) s += circ(x, y, r * .3, PK, PKD, 1.5); if (n === 8) for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; s += circ(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .27, PK, PKD, 1.5); } if (n === 8) s += circ(x, y, r * .27, PK, PKD, 1.5); return s; };
  const xs = [95, 270, 450, 630, 800];
  return [1, 2, 4, 8, 16].map((n, i) => blast(xs[i], 310, 60, n) + (i < 4 ? arrow(xs[i] + 80, 310, xs[i + 1] - 80, 310) : "")).join("") + callouts([["Zygote (day 1)", 95, 380, 95, 450, "middle"], ["2 cells (day 1 to 2)", 270, 380, 270, 510, "middle"], ["4 cells (day 2)", 450, 380, 450, 450, "middle"], ["8 cells: compaction (day 3)", 630, 380, 600, 510, "middle"], ["Morula (day 3 to 4)", 800, 380, 800, 450, "middle"]], on);
});

add("The blastocyst and week 1 clinical points", "blastocyst", "The blastocyst (about day 5)", (on) => `
 ${circ(450, 320, 230, "#fdf0e4", PED, 3)}${circ(450, 320, 212, "#fff", C.line, 1)}
 ${[...Array(34)].map((_, i) => { const a = i / 34 * 6.283; return circ(450 + Math.cos(a) * 200, 320 + Math.sin(a) * 200, 13, PK, PKD, 2); }).join("")}
 ${[0, 1, 2, 3, 4, 5].map((i) => circ(365 + (i % 3) * 38, 235 + Math.floor(i / 3) * 40, 20, "#cfe3fb", BLD, 2)).join("")}
 ${callouts([["Trophoblast (outer cell mass)", 640, 226, 700, 100, "start"], ["Embryoblast (inner cell mass)", 400, 255, 40, 100, "start"], ["Blastocoele (blastocyst cavity)", 530, 360, 640, 500, "start"], ["Zona pellucida (lost about day 5)", 232, 380, 30, 500, "start"]], on)}`);

add("Implantation", "implantation-day7", "Implantation (about day 7 to 9)", (on) => `
 ${rect(40, 360, 820, 200, "#f6d8d0", PED, 0, 3)}${path("M40 360 C250 360 280 300 450 300 S650 360 860 360", "#fbe9e4", PED, 3)}
 ${path("M40 300 H860", "none", "#ccc", 1)}${txt(450, 70, "Uterine cavity", 18)}
 ${circ(450, 330, 110, "#fbe3ea", PKD, 3)}${[...Array(14)].map((_, i) => { const a = Math.PI + i / 14 * Math.PI; return circ(450 + Math.cos(a) * 128, 330 + Math.sin(a) * 128, 12, PK, PKD, 1); }).join("")}
 ${circ(450, 345, 70, "#cfe3fb", BLD, 2)}${ell(450, 305, 40, 20, LV, LVD, 2)}
 ${[...Array(10)].map((_, i) => path(`M${355 + i * 20} ${415 + (i % 3) * 8} q8 24 -6 44`, "none", PKD, 4)).join("")}
 ${callouts([["Embryoblast", 450, 305, 140, 190, "start"], ["Syncytiotrophoblast (invades)", 380, 410, 40, 260, "start"], ["Cytotrophoblast", 420, 272, 640, 190, "start"], ["Endometrial stroma", 700, 450, 740, 520, "middle"], ["Blastocyst cavity", 450, 355, 640, 260, "start"]], on)}`);

add("The bilaminar disc and chorionic villi", "bilaminar-disc", "The bilaminar embryonic disc (week 2)", (on) => `
 ${circ(450, 320, 260, "#f8f3fd", LVD, 2.5)}${circ(450, 320, 232, "#fdfaf1", GDD, 1.5)}
 ${rect(300, 300, 300, 24, "#cfe3fb", BLD, 6, 2.5)}${rect(300, 324, 300, 24, GD, GDD, 6, 2.5)}
 ${path("M310 300 C320 190 580 190 590 300", "#eef7ff", BLD, 2.5)}${path("M310 348 C330 480 570 480 590 348", "#fff4d0", GDD, 2.5)}
 ${callouts([["Amniotic cavity", 450, 245, 120, 90, "middle"], ["Epiblast", 450, 310, 40, 215, "start"], ["Hypoblast", 450, 336, 40, 420, "start"], ["Primary (definitive) yolk sac", 450, 420, 40, 540, "start"], ["Cytotrophoblast", 223, 320, 40, 130, "start"], ["Extraembryonic mesoderm", 690, 280, 700, 150, "start"], ["Syncytiotrophoblast", 215, 400, 40, 340, "start"]], on)}`);

add("Clinical embryology of implantation", "ectopic-sites", "Sites of ectopic implantation", (on) => `
 ${path("M450 540 L450 440", "none", PKD, 30)}${path("M370 440 C360 380 340 330 340 250 C340 190 400 150 450 190 C500 150 560 190 560 250 C560 330 540 380 530 440 Z", "#fbe3ea", PKD, 3)}
 ${path("M360 250 C300 250 250 240 200 200 C170 180 150 190 140 220", "none", PKD, 20)}${path("M540 250 C600 250 650 240 700 200 C730 180 750 190 760 220", "none", PKD, 20)}
 ${ell(130, 270, 40, 28, "#e9dff8", LVD, 2.5)}${ell(770, 270, 40, 28, "#e9dff8", LVD, 2.5)}
 ${circ(220, 210, 11, GD, GDD, 2)}${circ(300, 245, 9, GD, GDD, 2)}${circ(130, 270, 9, GD, GDD, 2)}${circ(450, 458, 9, GD, GDD, 2)}${circ(640, 240, 10, "#ddd", "#777", 2)}
 ${callouts([["Ampulla (about 80%)", 220, 210, 100, 100, "start"], ["Isthmus", 300, 245, 270, 140, "middle"], ["Ovary", 130, 270, 90, 380, "start"], ["Cervix", 450, 458, 580, 500, "start"], ["Normal implantation: fundus of the uterus", 450, 215, 480, 90, "start"]], on)}`);

add("Gastrulation and the primitive streak", "primitive-streak", "Dorsal view of the embryonic disc (day 16)", (on) => `
 ${ell(450, 320, 180, 250, "#eef7ff", BLD, 3)}${path("M450 210 V470", "none", RD, 16)}${circ(450, 205, 18, RD, "#9a2a22", 2)}
 ${path("M450 215 V460", "none", "#fff", 5)}${ell(450, 130, 38, 22, "#e6ddfb", LVD, 2)}${circ(450, 505, 18, GD, GDD, 2)}
 ${[0, 1, 2, 3, 4].map((i) => arrow(340 + (i < 3 ? 0 : 0), 250 + i * 40, 420, 250 + i * 40, "#2f6fb3")).join("")}${[0, 1, 2, 3, 4].map((i) => arrow(560, 250 + i * 40, 480, 250 + i * 40, "#2f6fb3")).join("")}
 ${callouts([["Prechordal plate", 450, 130, 700, 80, "start"], ["Primitive node", 450, 205, 700, 190, "start"], ["Primitive streak and groove", 450, 330, 700, 330, "start"], ["Cloacal membrane", 450, 505, 700, 520, "start"], ["Epiblast cells migrate inwards", 380, 290, 40, 330, "start"], ["Cranial end", 330, 150, 40, 120, "start"], ["Caudal end", 330, 480, 40, 500, "start"]], on)}`);

add("Germ layers and their derivatives", "germ-layers", "Germ layers and what they become", (on) => `
 ${rect(60, 130, 500, 90, "#cfe3fb", BLD, 40, 3)}${rect(60, 250, 500, 90, "#f8c3bd", RD, 40, 3)}${rect(60, 370, 500, 90, GD, GDD, 40, 3)}
 ${txt(310, 185, "Ectoderm", 26, "middle", 800)}${txt(310, 305, "Mesoderm", 26, "middle", 800)}${txt(310, 425, "Endoderm", 26, "middle", 800)}
 ${on ? [["Epidermis, hair, nails, glands of skin", 175], ["Brain, spinal cord, neural crest, retina", 205], ["Muscle, bone, cartilage, connective tissue", 275], ["Heart, blood, kidneys, gonads, spleen", 305], ["Lining of gut, respiratory tract, bladder", 395], ["Liver, pancreas, thyroid, tonsils", 425]].map(([t, y]) => txt(600, y, t, 16, "start", 700) + line(562, y - 6, 592, y - 6, INK, 2)).join("") : ""}`);

add("Notochord and neurulation", "neurulation", "Neurulation in cross-section", (on) => {
  const stage = (x, k) => {
    let s = "";
    const top = k === 0 ? `M${x - 110} 250 C${x - 60} 250 ${x - 40} 250 ${x} 250 S${x + 60} 250 ${x + 110} 250` : k === 1 ? `M${x - 110} 250 C${x - 80} 250 ${x - 70} 220 ${x - 50} 195 C${x - 30} 230 ${x - 20} 250 ${x} 255 C${x + 20} 250 ${x + 30} 230 ${x + 50} 195 C${x + 70} 220 ${x + 80} 250 ${x + 110} 250` : `M${x - 110} 250 C${x - 60} 250 ${x - 40} 230 ${x - 36} 215 M${x + 110} 250 C${x + 60} 250 ${x + 40} 230 ${x + 36} 215`;
    s += rect(x - 110, 262, 220, 22, "#f8e2a0", GDD, 4, 2) + path(top, "none", BLD, 8);
    if (k === 2) s += circ(x, 185, 30, "#fff", LVD, 4) + circ(x - 32, 214, 9, LV, LVD, 2) + circ(x + 32, 214, 9, LV, LVD, 2);
    s += circ(x, 316, 14, "#e6ddfb", LVD, 3) + rect(x - 110, 284, 220, 12, "#f8e2a0", GDD, 4, 2);
    return s;
  };
  return stage(150, 0) + stage(450, 1) + stage(750, 2) + arrow(268, 270, 330, 270) + arrow(568, 270, 630, 270) + callouts([["Neural plate", 150, 250, 150, 130, "middle"], ["Neural fold and groove", 450, 220, 450, 130, "middle"], ["Neural tube", 750, 185, 750, 110, "middle"], ["Neural crest", 718, 214, 880, 220, "end"], ["Notochord", 450, 316, 450, 430, "middle"], ["Day 18", 150, 370, 150, 480, "middle"], ["Day 21", 450, 370, 450, 480, "middle"], ["Day 25 to 27", 750, 370, 750, 480, "middle"]], on);
});

add("Neural tube defects", "spina-bifida", "Types of spina bifida", (on) => {
  const panel = (x, k) => {
    let s = rect(x - 90, 120, 180, 380, "#fbe3ea", PKD, 40, 2.5);
    s += rect(x - 36, 330, 72, 40, "#fff", C.line, 6, 2) + rect(x - 18, 170, 36, 160, "#e6ddfb", LVD, 14, 2.5);
    s += rect(x - 48, 200, 30, 24, "#f8e2a0", GDD, 4, 2) + rect(x + 18, 200, 30, 24, "#f8e2a0", GDD, 4, 2) + rect(x - 48, 240, 30, 24, "#f8e2a0", GDD, 4, 2) + rect(x + 18, 240, 30, 24, "#f8e2a0", GDD, 4, 2);
    if (k === 1) s += circ(x, 300, 48, "#cfe3fb", BLD, 3);
    if (k === 2) { s += circ(x, 300, 52, "#cfe3fb", BLD, 3) + path(`M${x} 270 q14 14 0 30 q-14 14 0 30`, "none", LVD, 8); }
    return s;
  };
  return panel(150, 0) + panel(450, 1) + panel(750, 2) + callouts([["Occulta", 150, 220, 150, 85, "middle"], ["Meningocele", 440, 300, 450, 85, "middle"], ["Myelomeningocele", 750, 300, 750, 85, "middle"], ["Vertebral arch defect", 168, 222, 150, 540, "middle"], ["CSF-filled sac", 450, 300, 450, 540, "middle"], ["Neural tissue in sac", 750, 300, 750, 540, "middle"]], on);
});

add("Divisions of the mesoderm", "mesoderm-divisions", "Mesoderm in the trilaminar disc (cross-section, day 20)", (on) => `
 ${path("M60 250 H840", "none", BLD, 10)}${path("M60 430 H840", "none", GDD, 10)}
 ${rect(60, 262, 780, 160, "#fde8e5", RD, 0, 2)}
 ${rect(60, 262, 220, 160, "#f5b5ad", RD, 0, 2)}${rect(620, 262, 220, 160, "#f5b5ad", RD, 0, 2)}${rect(280, 262, 70, 160, "#f0a79d", RD, 0, 2)}${rect(550, 262, 70, 160, "#f0a79d", RD, 0, 2)}
 ${circ(450, 342, 22, "#e6ddfb", LVD, 3)}${ell(450, 232, 50, 22, "#cfe3fb", BLD, 3)}
 ${path("M130 342 H260", "none", "#fff", 6)}${path("M640 342 H770", "none", "#fff", 6)}
 ${callouts([["Ectoderm", 160, 248, 30, 150, "start"], ["Neural plate", 450, 220, 450, 120, "middle"], ["Paraxial mesoderm", 316, 330, 316, 520, "middle"], ["Intermediate mesoderm", 585, 330, 585, 520, "middle"], ["Lateral plate mesoderm", 710, 420, 860, 480, "end"], ["Intraembryonic coelom", 200, 342, 30, 480, "start"], ["Notochord", 450, 342, 450, 560, "middle"], ["Endoderm", 160, 430, 30, 560, "start"]], on)}`);

add("Somites and their derivatives", "somite-derivatives", "A somite and its derivatives", (on) => `
 ${circ(450, 250, 60, "#e6ddfb", LVD, 3)}${txt(450, 255, "Neural tube", 14, "middle", 700, LVD)}${circ(450, 360, 24, "#f8e2a0", GDD, 3)}
 ${path("M550 230 C650 230 700 280 700 340 C700 420 640 450 560 440 C520 420 520 330 550 230Z", "#fde8e5", RD, 3)}
 ${path("M560 245 C640 250 685 285 690 340", "#cfe3fb", BLD, 3)}${path("M580 280 C640 285 668 310 670 340", "#f8c3bd", RD, 3)}${circ(610, 380, 40, "#e9e4d0", "#8a7a4a", 3)}
 ${callouts([["Dermatome → dermis", 640, 270, 600, 170, "start"], ["Myotome → skeletal muscle", 630, 310, 730, 250, "start"], ["Sclerotome → vertebrae, ribs", 610, 385, 730, 400, "start"], ["Neural tube", 450, 250, 150, 160, "start"], ["Notochord → nucleus pulposus", 450, 360, 100, 470, "start"]], on)}`);

add("Folding of the embryo", "folding-sagittal", "Sagittal section of a 4-week embryo", (on) => `
 ${path("M200 300 C200 200 330 160 450 160 C600 160 720 200 720 300 C720 420 600 470 450 470 C330 470 200 420 200 300Z", "#eef7ff", BLD, 3)}
 ${path("M250 280 C250 220 330 200 450 200 C560 200 650 230 660 290", "#e6ddfb", LVD, 14)}${path("M235 330 C300 330 360 340 450 340 S620 335 690 330", "none", GDD, 10)}
 ${circ(290, 270, 26, RD, "#9a2a22", 3)}${path("M690 330 C720 380 700 420 650 440", "none", GDD, 8)}${path("M700 300 C760 320 790 380 760 430", "none", "#8a5f59", 10)}
 ${ell(370, 410, 90, 36, GD, GDD, 3)}
 ${callouts([["Neural tube", 450, 205, 140, 90, "start"], ["Heart", 290, 270, 80, 170, "start"], ["Foregut", 260, 332, 70, 270, "start"], ["Midgut (open to yolk sac)", 450, 342, 340, 535, "start"], ["Hindgut", 640, 335, 740, 240, "start"], ["Connecting stalk / cord", 765, 390, 810, 470, "end"], ["Yolk sac", 370, 410, 150, 540, "middle"], ["Amnion", 205, 380, 40, 440, "start"]], on)}`);

add("Timeline of weeks 3 and 4", "timeline-3-4", "Timeline of weeks 3 and 4", (on) => {
  const ev = [[15, "Primitive streak"], [18, "Neural plate"], [20, "First somites"], [22, "Heart beats"], [25, "Anterior neuropore closes"], [27, "Posterior neuropore closes"], [28, "Limb buds appear"]];
  const X = (d) => 70 + (d - 14) * 52;
  let s = line(60, 300, 840, 300, INK, 5) + rect(X(15) - 4, 292, X(21) - X(15), 16, GD, GDD, 4, 2) + rect(X(22), 292, X(28) - X(22), 16, "#cfe3fb", BLD, 4, 2);
  for (let d = 15; d <= 28; d++) s += line(X(d), 290, X(d), 310, INK, 1.5) + txt(X(d), 330, d, 12, "middle", 400);
  s += txt(X(18), 360, "Week 3", 18, "middle", 800, GDD) + txt(X(25), 360, "Week 4", 18, "middle", 800, BLD);
  return s + (on ? ev.map(([d, t], i) => { const y = i % 2 ? 450 : 170; return line(X(d), 296, X(d), y + (i % 2 ? -22 : 10), "#777", 1.5) + txt(X(d), y + (i % 2 ? 0 : -2), `Day ${d}`, 14, "middle", 800) + txt(X(d), y + (i % 2 ? 22 : 20), t, 14, "middle", 600); }).join("") : "");
});

add("The fetal period by trimester", "trimesters-bar", "Fetal milestones across pregnancy", (on) => {
  const X = (w) => 60 + w * 19.5;
  let s = rect(X(0), 160, X(2) - X(0), 50, "#e6ddfb", LVD, 0, 2) + rect(X(2), 160, X(8) - X(2), 50, "#f8c3bd", RD, 0, 2) + rect(X(8), 160, X(38) - X(8), 50, "#cfe3fb", BLD, 0, 2);
  s += rect(X(0), 240, X(13) - X(0), 40, GD, GDD, 0, 2) + rect(X(13), 240, X(27) - X(13), 40, "#d9f0e0", GRD, 0, 2) + rect(X(27), 240, X(38) - X(27), 40, "#fbe3ea", PKD, 0, 2);
  s += on ? txt(X(1), 192, "Pre", 13) + txt(X(5), 192, "Embryonic", 14) + txt(X(23), 192, "Fetal period", 18) + txt(X(6.5), 266, "1st", 16) + txt(X(20), 266, "2nd trimester", 16) + txt(X(32.5), 266, "3rd trimester", 16) : "";
  for (let w = 0; w <= 38; w += 4) s += line(X(w), 296, X(w), 310, INK, 1.5) + txt(X(w), 328, w, 13, "middle", 400);
  s += txt(450, 360, "Weeks after fertilization", 14, "middle", 400);
  const ev = [[8, "End of embryonic period"], [12, "Genitalia recognisable"], [18, "Quickening"], [22, "Viability begins"], [34, "Lungs mature"], [38, "Term"]];
  return s + (on ? ev.map(([w, t], i) => { const y = 400 + (i % 2) * 70; return line(X(w), 300, X(w), y - 12, "#777", 1.5) + txt(X(w), y + 4, t, 14, "middle", 700); }).join("") : "");
});

add("Fetal membranes", "membranes-embryo", "Embryo, membranes and cavities (week 8)", (on) => `
 ${circ(450, 300, 235, "#fff7e3", GDD, 3)}${circ(450, 300, 192, "#eef7ff", BLD, 3)}
 ${path("M360 330 C340 260 400 210 450 230 C510 210 570 260 540 330 C520 380 380 380 360 330Z", PE, PED, 3)}
 ${ell(350, 460, 54, 26, GD, GDD, 3)}${path("M410 380 C390 420 380 440 372 446", "none", "#8a5f59", 8)}${path("M440 380 C460 420 480 470 470 520", "none", "#8a5f59", 14)}
 ${[...Array(20)].map((_, i) => { const a = i / 20 * 6.283; return path(`M${450 + Math.cos(a) * 235} ${300 + Math.sin(a) * 235} l${Math.cos(a) * 20} ${Math.sin(a) * 20}`, "none", RD, 4); }).join("")}
 ${callouts([["Fetus", 450, 290, 450, 70, "middle"], ["Amnion and amniotic cavity", 540, 215, 640, 150, "start"], ["Chorion (with villi)", 615, 135, 640, 90, "start"], ["Chorionic cavity (extraembryonic coelom)", 640, 330, 600, 400, "start"], ["Yolk sac", 350, 460, 90, 520, "start"], ["Umbilical cord", 460, 470, 560, 520, "start"]], on)}`);

add("The placenta: structure and function", "placenta-structure", "Structure of the mature placenta", (on) => `
 ${rect(60, 90, 780, 40, "#f1d6a8", GDD, 8, 3)}
 ${rect(60, 130, 780, 330, "#f9c9c4", RD, 0, 2)}${rect(60, 450, 780, 40, "#d6a3b8", "#9a5774", 8, 3)}
 ${[0, 1, 2, 3, 4].map((i) => path(`M${150 + i * 150} 130 V250 M${150 + i * 150} 200 H${90 + i * 150} V300 M${150 + i * 150} 200 H${210 + i * 150} V300`, "none", "#d94a4a", 12)).join("")}
 ${[0, 1, 2, 3].map((i) => rect(212 + i * 150, 130, 12, 330, "#f8e9d8", "#b38a65", 2, 2)).join("")}
 ${path("M120 450 C130 380 100 330 130 270", "none", RD, 7)}${path("M780 450 C770 400 800 350 770 300", "none", "#2f6fb3", 7)}
 ${path("M450 60 V90", "none", RD, 10)}${path("M480 60 V90", "none", "#2f6fb3", 10)}
 ${callouts([["Chorionic plate", 300, 110, 60, 50, "start"], ["Chorionic villus (fetal capillaries)", 600, 260, 660, 70, "start"], ["Intervillous space (maternal blood)", 400, 380, 50, 545, "start"], ["Placental septum", 218, 300, 360, 545, "start"], ["Decidua basalis", 450, 470, 640, 545, "start"], ["Spiral artery", 125, 330, 20, 330, "start"], ["Umbilical vessels", 465, 75, 540, 40, "start"]], on)}`);

add("Placental abnormalities", "placenta-praevia", "Placenta praevia", (on) => {
  const u = (x, k) => {
    let s = path(`M${x - 130} 120 C${x - 150} 200 ${x - 120} 320 ${x - 70} 380 L${x - 40} 450 H${x + 40} L${x + 70} 380 C${x + 120} 320 ${x + 150} 200 ${x + 130} 120 C${x + 80} 90 ${x - 80} 90 ${x - 130} 120Z`, "#fbe3ea", PKD, 3);
    s += rect(x - 14, 380, 28, 70, "#e9b8c8", PKD, 4, 2);
    const pl = [`M${x - 110} 130 C${x - 130} 180 ${x - 110} 230 ${x - 90} 260`, `M${x - 90} 330 C${x - 70} 360 ${x - 30} 385 ${x + 5} 385`, `M${x - 100} 300 C${x - 60} 350 ${x - 10} 380 ${x + 30} 380`, `M${x - 70} 380 C${x - 40} 395 ${x + 40} 395 ${x + 70} 380`][k];
    return s + path(pl, "none", RD, 22);
  };
  return [0, 1, 2, 3].map((k) => u(120 + k * 220, k)).join("") + callouts([["Normal (upper segment)", 40, 210, 120, 80, "middle"], ["Low-lying / marginal", 160, 380, 340, 80, "middle"], ["Partial", 130, 385, 560, 80, "middle"], ["Complete: covers internal os", 220, 385, 780, 80, "middle"], ["Internal os", 800, 400, 800, 520, "middle"], ["Cervix", 560, 440, 560, 520, "middle"]], on);
});

add("Umbilical cord and fetal circulation", "umbilical-cord", "Cross-section of the umbilical cord", (on) => `
 ${circ(450, 320, 230, "#fff7e3", GDD, 3)}${circ(450, 320, 214, "#f8f0d8", "#d9c78a", 2)}
 ${circ(370, 280, 42, "#f8c3bd", RD, 3)}${circ(370, 280, 14, "#fff", RD, 2)}${circ(530, 280, 42, "#f8c3bd", RD, 3)}${circ(530, 280, 14, "#fff", RD, 2)}${circ(450, 395, 64, "#cfe3fb", BLD, 3)}${circ(450, 395, 28, "#fff", BLD, 2)}
 ${callouts([["Umbilical artery (deoxygenated blood)", 370, 255, 60, 110, "start"], ["Umbilical artery", 530, 255, 700, 110, "start"], ["Umbilical vein (oxygenated blood)", 450, 395, 520, 540, "start"], ["Wharton's jelly", 300, 360, 40, 360, "start"], ["Amnion (outer covering)", 668, 280, 700, 200, "start"]], on)}`);

add("Umbilical cord and fetal circulation", "fetal-circulation", "Fetal circulation in outline", (on) => {
  const box = (x, y, w, t, f = "#fff", s = C.line) => rect(x, y, w, 46, f, s, 12, 2.5) + txt(x + w / 2, y + 29, t, 16);
  return box(40, 270, 150, "Placenta", "#f8c3bd", RD) + box(260, 270, 150, "Ductus venosus", "#cfe3fb", BLD) + box(480, 270, 130, "Right atrium", "#f9d9d9", RD) + box(690, 120, 160, "Left atrium", "#f9d9d9", RD) + box(690, 270, 160, "Left ventricle → aorta", "#f9d9d9", RD) + box(480, 400, 130, "Right ventricle", "#f9d9d9", RD) + box(660, 400, 190, "Pulmonary trunk", "#e1eefc", BLD) + box(300, 440, 140, "Lungs (little flow)", "#eee") + box(40, 440, 190, "Internal iliac → umbilical arteries", "#e1eefc", BLD)
    + arrow(190, 293, 260, 293) + arrow(410, 293, 480, 293) + arrow(610, 280, 690, 150, "#d94a4a") + arrow(770, 166, 770, 270, "#d94a4a") + arrow(545, 316, 545, 400) + arrow(610, 423, 660, 423) + arrow(760, 400, 780, 316, "#7b55b5") + arrow(150, 440, 100, 316, "#1a5fa3")
    + callouts([["Umbilical vein (O2-rich)", 120, 270, 130, 230, "middle"], ["Foramen ovale", 650, 200, 640, 90, "end"], ["Ductus arteriosus", 780, 360, 880, 365, "end"], ["Ductus venosus bypasses the liver", 335, 270, 390, 180, "middle"]], on);
});

add("Twinning", "twin-types", "Types of twin placentation", (on) => {
  const panel = (x, k) => {
    let s = circ(x, 260, 110, "#fff7e3", GDD, 3);
    if (k === 0) { s += path(`M${x} 150 V370`, "none", RD, 5) + circ(x - 50, 260, 34, "#eef7ff", BLD, 2) + circ(x + 50, 260, 34, "#eef7ff", BLD, 2) + circ(x - 50, 260, 14, PE, PED, 2) + circ(x + 50, 260, 14, PE, PED, 2) + path(`M${x - 14} 170 C${x - 30} 210 ${x - 30} 310 ${x - 14} 350 M${x + 14} 170 C${x + 30} 210 ${x + 30} 310 ${x + 14} 350`, "none", "#888", 2); }
    if (k === 1) { s += circ(x - 36, 260, 34, "#eef7ff", BLD, 2) + circ(x + 36, 260, 34, "#eef7ff", BLD, 2) + circ(x - 36, 260, 14, PE, PED, 2) + circ(x + 36, 260, 14, PE, PED, 2) + line(x, 215, x, 305, "#888", 2); }
    if (k === 2) { s += circ(x, 260, 76, "#eef7ff", BLD, 2) + circ(x - 26, 260, 16, PE, PED, 2) + circ(x + 26, 260, 16, PE, PED, 2); }
    return s;
  };
  return [0, 1, 2].map((k) => panel(150 + k * 300, k)).join("") + [["Day 0 to 3", "Dichorionic diamniotic", "Separate placentas (or fused)"], ["Day 4 to 8", "Monochorionic diamniotic", "One shared placenta"], ["Day 8 to 13", "Monochorionic monoamniotic", "Shared sac: cord entanglement risk"]].map((r, k) => (on ? txt(150 + k * 300, 420, r[0], 17, "middle", 800, GDD) + txt(150 + k * 300, 450, r[1], 15) + txt(150 + k * 300, 476, r[2], 13, "middle", 400) : "")).join("") + (on ? txt(450, 70, "Monozygotic twins: timing of splitting decides the membranes", 17) : "");
});

add("Development of the limbs", "limb-stages", "Stages of limb development", (on) => {
  const x = [110, 320, 530, 740];
  let s = path("M85 230 C85 170 135 160 135 230 L135 300 L85 300Z", PE, PED, 3);
  s += path("M265 220 C260 160 380 160 375 220 L375 300 L265 300Z", PE, PED, 3) + path("M265 190 H375", "none", GDD, 6);
  s += path("M470 300 L470 190 C470 160 590 160 590 190 L590 300Z", PE, PED, 3) + [0, 1, 2, 3, 4].map((i) => line(490 + i * 25, 200, 490 + i * 25, 168, PED, 3)).join("");
  s += path("M680 300 L680 190 C680 150 800 150 800 190 L800 300Z", PE, PED, 3) + [0, 1, 2, 3, 4].map((i) => path(`M${695 + i * 24} 170 V${150 - (i % 2) * 6}`, "none", PED, 8)).join("");
  return s + [["Week 4", "Limb bud"], ["Week 5", "Hand plate"], ["Week 6", "Digital rays"], ["Week 8", "Digits free"]].map(([a, b], i) => txt(x[i], 345, a, 20, "middle", 800, GDD) + txt(x[i], 372, b, 13, "middle", 600)).join("").replace(/(<text[^>]*>)/g, (m) => on ? m : m.replace(/fill="[^"]*"/, 'fill="none"')) + callouts([["Apical ectodermal ridge (AER)", 320, 190, 320, 440, "middle"], ["Zone of polarizing activity", 135, 270, 140, 520, "middle"], ["Progress zone mesenchyme", 300, 235, 620, 520, "middle"]], on);
});

add("Teratology: principles and drugs", "critical-periods", "Critical periods of development", (on) => {
  const X = (w) => 200 + w * 22;
  const rows = [["CNS", 3, 16], ["Heart", 3, 8], ["Limbs", 4, 8], ["Eyes", 4, 10], ["Ears", 4, 16], ["Palate", 6, 12], ["Genitalia", 7, 16]];
  let s = rect(X(0), 100, X(2) - X(0), 400, "#eee", "none", 0, 0) + (on ? txt(X(1), 90, "All or none", 14) : "");
  rows.forEach(([n, a, b], i) => { const y = 120 + i * 55; s += rect(X(a), y, X(b) - X(a), 32, "#f6b4a8", RD, 6, 2) + rect(X(a), y, Math.min(X(b), X(8)) - X(a), 32, RD, RD, 6, 2); if (on) s += txt(180, y + 22, n, 16, "end"); });
  for (let w = 0; w <= 38; w += 4) s += line(X(w), 510, X(w), 520, INK, 1.5) + txt(X(w), 540, w, 13, "middle", 400);
  return s + (on ? txt(450, 570, "Weeks after fertilization (dark red = highly sensitive, light = less sensitive)", 14, "middle", 400) : "");
});

add("Teratogenic infections and TORCH", "torch-table", "TORCH infections and their effects", (on) => {
  const rows = [["Toxoplasma", "Hydrocephalus, chorioretinitis, intracranial calcification"], ["Other (syphilis, Zika)", "Syphilis: bone and tooth changes; Zika: microcephaly"], ["Rubella", "Cataract, deafness, patent ductus arteriosus"], ["Cytomegalovirus", "Microcephaly, periventricular calcification, deafness"], ["Herpes simplex", "Skin vesicles, encephalitis, usually acquired at birth"]];
  let s = ""; rows.forEach(([a, b], i) => { const y = 90 + i * 85; s += rect(40, y, 250, 64, [LV, "#f8e2a0", "#cfe3fb", "#d9f0e0", "#f8c3bd"][i], C.line, 14, 2.5) + rect(300, y, 560, 64, "#fff", C.line, 14, 2.5); if (on) s += txt(165, y + 40, a, 18) + txt(580, y + 40, b, 15, "middle", 600); });
  return s;
});

add("Developmental anomalies and clinical syndromes", "karyotype-syndromes", "Common chromosome syndromes", (on) => {
  const cols = [["Down syndrome", "Trisomy 21", "Hypotonia, flat face, heart defect, learning disability"], ["Edwards syndrome", "Trisomy 18", "Rocker-bottom feet, clenched fists, heart defects"], ["Patau syndrome", "Trisomy 13", "Cleft lip and palate, holoprosencephaly, polydactyly"], ["Turner syndrome", "45,X", "Short stature, webbed neck, streak ovaries"], ["Klinefelter syndrome", "47,XXY", "Tall, small testes, infertility, gynaecomastia"]];
  let s = ""; cols.forEach(([a, b, c], i) => { const x = 50 + i * 165; s += rect(x, 100, 150, 400, "#fff", C.line, 16, 2.5) + rect(x, 100, 150, 60, [LV, "#f8c3bd", "#cfe3fb", "#d9f0e0", "#f8e2a0"][i], C.line, 16, 2.5); if (on) { s += txt(x + 75, 136, a.split(" ")[0], 17) + txt(x + 75, 215, b, 24, "middle", 800); c.split(", ").forEach((w, k) => (s += txt(x + 75, 270 + k * 44, w, 13, "middle", 600))); } });
  return s;
});

module.exports = D;
