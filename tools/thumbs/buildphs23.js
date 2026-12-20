// Line-art previews for PHS 203 and PHS 205 (white background). node tools/thumbs/buildphs201.js -> private-assets/lessons/p-*.webp
const { chromium } = require("playwright"); const fs = require("fs"); const path = require("path"); const { execFileSync } = require("child_process");
const O = "#5B4A8A", PU = "#CDBDF5", PUL = "#EAE2FC", GD = "#F3C556", GDL = "#FBEBB8", TL = "#62BDB4", TLL = "#CDEDE9", BL = "#74A9EA", BLL = "#D3E5FB", RD = "#E8736B", RDL = "#F9D2CF", PK = "#F6A9BD", PKL = "#FBD9E2";
const S = (w = 6) => `stroke="${O}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const c = (x, y, r, f, w = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${S(w)}/>`;
const e = (x, y, rx, ry, f, w = 6, r = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" transform="rotate(${r} ${x} ${y})" ${S(w)}/>`;
const p = (d, f = "none", w = 6, col) => `<path d="${d}" fill="${f}" ${col ? `stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"` : S(w)}/>`;
const r = (x, y, w, h, f, rx = 10, sw = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${S(sw)}/>`;
const dots = (cx, cy, n, R, rr, f) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283; return c(cx + Math.cos(a) * R, cy + Math.sin(a) * R, rr, f, 4); }).join("");
const axes = () => p("M70 480 V90 M70 480 H530", "none", 6);
const cell = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${e(0, 0, 200, 170, PUL, 8)}${e(-20, -10, 70, 58, PU, 6)}${c(-20, -10, 20, GD, 4)}${e(90, 60, 40, 22, TLL, 5, 20)}${e(-100, 70, 36, 20, BLL, 5, -20)}${e(70, -70, 30, 18, PKL, 5, 30)}</g>`;
const bilayer = (y0 = 200) => { let s = ""; for (let i = 0; i < 9; i++) { const x = 70 + i * 55; s += c(x, y0, 20, GD, 5) + p(`M${x - 6} ${y0 + 20} v50 M${x + 6} ${y0 + 20} v50`, "none", 5) + c(x, y0 + 190, 20, GD, 5) + p(`M${x - 6} ${y0 + 170} v-50 M${x + 6} ${y0 + 170} v-50`, "none", 5); } return s; };
const channel = (x, y0 = 180) => `${r(x - 28, y0 - 25, 22, 240, BLL, 8)}${r(x + 6, y0 - 25, 22, 240, BLL, 8)}`;
const neuron = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${[[-90, -80], [-100, 0], [-80, 90], [10, -110], [60, 100]].map(([a, b]) => p(`M0 0 L${a} ${b} M${a} ${b} l-20 -20 M${a} ${b} l-22 20`, "none", 8)).join("")}${c(0, 0, 60, PU, 8)}${c(0, 0, 22, GD, 5)}${p("M60 0 H300", "none", 12)}${[0, 1, 2].map((i) => r(100 + i * 70, -22, 50, 44, GDL, 18, 6)).join("")}${p("M300 0 l40 -30 M300 0 l45 5 M300 0 l35 35", "none", 8)}</g>`;
const syn = () => `${p("M40 150 H240 C300 150 300 220 240 220 H40", PU, 8)}${p("M560 380 H360 C300 380 300 310 360 310 H560", GDL, 8)}${dots(300, 265, 8, 0, 0, "none")}${[[270, 240], [300, 255], [330, 235], [285, 285], [320, 290]].map(([a, b]) => c(a, b, 9, RD, 3)).join("")}${c(200, 185, 22, PKL, 4)}${c(150, 190, 20, PKL, 4)}${r(380, 330, 40, 40, TL, 8, 4)}`;
const sarc = () => `${[0, 1, 2, 3, 4].map((i) => r(70 + i * 110, 120, 20, 340, GD, 6, 6)).join("")}${[0, 1, 2, 3].map((i) => `${r(90 + i * 110, 200, 90, 28, PU, 12)}${r(90 + i * 110, 350, 90, 28, PU, 12)}${r(120 + i * 110, 270, 90, 36, RDL, 14)}`).join("")}`;
const heart = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${p("M0 130 C-200 20 -120 -150 0 -60 C120 -150 200 20 0 130Z", RDL, 9)}${p("M-10 -60 V70 M-70 -20 C-40 20 -40 40 -20 70", "none", 6)}</g>`;
const bars = () => [0, 1, 2, 3].map((i) => r(100 + i * 110, 480 - (120 + i * 70), 70, 120 + i * 70, i % 2 ? BLL : PU, 8)).join("");
const wave = (col = RD, y = 300) => p(`M70 ${y + 80} H150 C190 ${y + 80} 200 ${y - 180} 250 ${y - 180} S310 ${y + 120} 360 ${y + 120} S400 ${y + 80} 530 ${y + 80}`, "none", 10, col);
const drop = (x, y, s = 1, f = BLL) => `<g transform="translate(${x} ${y}) scale(${s})">${p("M0 -80 C60 -10 70 30 40 70 C10 100 -40 100 -60 60 C-80 20 -40 -30 0 -80Z", f, 7)}</g>`;
const helix = (x, y) => `<g transform="translate(${x} ${y})">${p("M-60 -200 C80 -120 -80 -60 60 0 S-80 120 60 200", "none", 12, PU)}${p("M60 -200 C-80 -120 80 -60 -60 0 S80 120 -60 200", "none", 12, GD)}${[-160, -100, -40, 20, 80, 140].map((t) => p(`M-40 ${t} H40`, "none", 5)).join("")}</g>`;
const eye = () => `${p("M60 300 C160 170 440 170 540 300 C440 430 160 430 60 300Z", "#fff", 9)}${c(300, 300, 80, TLL, 8)}${c(300, 300, 36, O, 4)}`;
const flask = () => `${p("M240 90 H360 M260 90 V220 L140 440 C120 480 150 500 180 500 H420 C450 500 480 480 460 440 L340 220 V90", "none", 9)}${p("M175 400 H425 L460 440 C480 480 450 500 420 500 H180 C150 500 120 480 140 440Z", PUL, 6)}`;
const target = () => `${c(300, 300, 200, PUL, 8)}${c(300, 300, 130, BLL, 7)}${c(300, 300, 60, GD, 7)}`;
const arrowloop = () => `${p("M150 220 C150 120 450 120 450 220", "none", 10)}${p("M450 220 l-26 -30 M450 220 l30 -26", "none", 10)}${p("M450 380 C450 480 150 480 150 380", "none", 10)}${p("M150 380 l26 30 M150 380 l-30 26", "none", 10)}${r(220, 260, 160, 80, GDL, 16)}`;
const pump = () => `${bilayer(130)}${e(300, 300, 70, 100, PU, 8)}${c(240, 190, 18, GD, 4)}${c(360, 190, 18, GD, 4)}${c(270, 440, 14, RD, 4)}${c(330, 440, 14, RD, 4)}${c(300, 480, 14, RD, 4)}`;
const sph = () => `${e(300, 300, 160, 130, PUL, 8)}${p("M180 300 C220 250 260 350 300 300 S380 250 420 300", "none", 8)}`;
const reflex = () => `${p("M80 460 C80 300 140 120 300 120 S520 300 520 460", "none", 10)}${c(300, 120, 28, PU, 6)}${r(40, 440, 100, 60, GDL, 14)}${r(460, 440, 100, 60, RDL, 14)}`;
const gene = () => `${helix(180, 300)}${p("M300 300 H430", "none", 8)}${p("M410 280 l30 20 l-30 20", "none", 8)}${c(480, 300, 50, PKL, 6)}${c(480, 300, 18, GD, 4)}`;
const punnett = () => `${r(140, 140, 150, 150, PUL, 8)}${r(290, 140, 150, 150, GDL, 8)}${r(140, 290, 150, 150, GDL, 8)}${r(290, 290, 150, 150, TLL, 8)}${c(215, 215, 24, PU, 5)}${c(365, 215, 24, GD, 5)}${c(215, 365, 24, GD, 5)}${c(365, 365, 24, TL, 5)}`;
const chrom = (x, y, f = PU) => `<g transform="translate(${x} ${y})">${p("M-16 -90 C-34 -40 -34 40 -16 90", "none", 24, f)}${p("M16 -90 C34 -40 34 40 16 90", "none", 24, f)}${c(0, 0, 10, GD, 4)}</g>`;
const rbc = (x, y, s = 1, f = RDL) => `<g transform="translate(${x} ${y}) scale(${s})">${e(0, 0, 70, 70, f, 7)}${e(0, 0, 28, 28, "#fff", 5)}</g>`;
const wbc = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${c(0, 0, 62, PUL, 7)}${e(-14, -8, 28, 22, PU, 5)}${e(20, 16, 22, 18, PU, 5)}</g>`;
const plt = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${e(0, 0, 40, 22, GDL, 6, 20)}${c(-10, -2, 5, GD, 3)}${c(12, 4, 5, GD, 3)}</g>`;
const vessel = (y = 300, h = 110, f = RDL) => `${p(`M40 ${y - h / 2} H560`, "none", 8)}${p(`M40 ${y + h / 2} H560`, "none", 8)}<rect x="44" y="${y - h / 2 + 4}" width="512" height="${h - 8}" fill="${f}"/>`;
const ecg = (col = RD) => `${p("M40 320 H150 L175 270 L200 320 H250 L270 360 L300 100 L330 430 L355 320 H410 C440 250 480 250 500 320 H570", "none", 10, col)}`;
const gauge = () => `${p("M110 400 A190 190 0 1 1 490 400", "none", 14)}${p("M300 380 L400 250", "none", 14, RD)}${c(300, 385, 20, GD, 6)}${p("M120 430 H480", "none", 8)}`;
const tube = (f, lvl = 0.5) => `${p("M230 80 V440 C230 500 370 500 370 440 V80", "#fff", 9)}<rect x="236" y="${80 + 360 * (1 - lvl)}" width="128" height="${360 * lvl + 20}" fill="${f}"/>${p("M230 80 V440 C230 500 370 500 370 440 V80", "none", 9)}`;
const ab = () => `${p("M300 90 V300 M300 300 L190 470 M300 300 L410 470", "none", 16)}${c(300, 90, 0, "none", 0)}`;
const chain = () => `${[0, 1, 2, 3].map((i) => r(70 + i * 130, 240, 100, 110, [PUL, BLL, GDL, RDL][i], 20)).join("")}${[0, 1, 2].map((i) => p(`M${170 + i * 130} 295 H${200 + i * 130} m-12 -12 l12 12 l-12 12`, "none", 8)).join("")}`;
const fibrin = () => `${[0, 1, 2, 3, 4].map((i) => p(`M${60 + i * 20} 60 L${540 - i * 30} 540`, "none", 6, i % 2 ? PU : GD)).join("")}${[0, 1, 2, 3].map((i) => p(`M${80 + i * 100} 520 L${380 + i * 40} 80`, "none", 6, TL)).join("")}${rbc(300, 300, .6)}${rbc(200, 200, .5)}${rbc(420, 410, .5)}`;
const cap = () => `${p("M40 300 C200 300 200 180 300 180 S400 300 560 300", "none", 36, RDL)}${p("M40 300 C200 300 200 180 300 180 S400 300 560 300", "none", 6)}${[[240, 215], [300, 180]].map(([a, b]) => rbc(a, b, .32)).join("")}${drop(300, 440, .6)}${p("M300 380 V300 M284 330 l16 -20 l16 20", "none", 6)}`;
const lymph = () => `${c(300, 300, 120, PUL, 8)}${[[-60, -30], [40, -50], [0, 40], [60, 50], [-50, 60]].map(([a, b]) => c(300 + a, 300 + b, 14, PU, 4)).join("")}${p("M60 300 H180 M420 300 H540", "none", 12)}${p("M130 270 l30 30 l-30 30", "none", 8)}`;
const marrow = () => `${r(180, 60, 240, 480, GDL, 120)}${[[300, 180], [260, 300], [340, 380], [280, 450], [330, 240]].map(([a, b]) => c(a, b, 30, [RDL, PUL, BLL, PKL, RDL][a % 4], 6)).join("")}`;
const oxy = () => `${axes()}${p("M80 450 C180 440 220 140 300 130 S420 120 520 120", "none", 10, RD)}${p("M80 450 C200 440 280 150 400 130 S480 120 520 120", "none", 6, PU).replace('stroke-width="6"', 'stroke-width="6" stroke-dasharray="12 10"')}`;
const shield = () => `${p("M300 70 C400 110 480 110 480 190 C480 330 400 460 300 530 C200 460 120 330 120 190 C120 110 200 110 300 70Z", PUL, 9)}${p("M240 300 l45 50 l85 -110", "none", 18, TL)}`;
const bug = () => `${c(300, 300, 70, RDL, 8)}${[0, 60, 120, 180, 240, 300].map((a) => p(`M${300 + Math.cos(a / 57.3) * 70} ${300 + Math.sin(a / 57.3) * 70} L${300 + Math.cos(a / 57.3) * 120} ${300 + Math.sin(a / 57.3) * 120}`, "none", 8)).join("")}${c(300, 300, 18, GD, 4)}`;
const bandage = () => `${r(100, 230, 400, 140, GDL, 70)}${r(250, 230, 100, 140, "#fff", 4)}${[0, 1, 2].map((i) => c(270 + i * 30, 270, 6, PU, 3) + c(270 + i * 30, 330, 6, PU, 3)).join("")}`;
const bag = () => `${p("M200 130 H400 V420 C400 480 200 480 200 420Z", RDL, 9)}${p("M300 80 V130", "none", 10)}${p("M300 480 V540", "none", 8)}${drop(300, 310, .8, RD)}`;
const person = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${c(0, -120, 36, GDL, 7)}${p("M0 -84 V60 M-70 -40 H70 M0 60 L-50 170 M0 60 L50 170", "none", 14)}</g>`;
const brain = () => `${p("M130 330 C80 250 140 120 250 130 C300 70 400 90 430 160 C520 170 540 290 470 340 C470 420 380 460 330 430 C280 470 170 430 130 330Z", PKL, 9)}${p("M300 130 C290 220 330 260 300 330 M200 220 C250 230 260 290 220 330 M380 220 C340 250 360 300 400 320", "none", 6)}`;
const lung = () => `${p("M270 130 C150 130 100 330 130 470 C200 500 270 450 270 380Z", PKL, 9)}${p("M330 130 C450 130 500 330 470 470 C400 500 330 450 330 380Z", PKL, 9)}${p("M300 70 V240 M300 240 L240 300 M300 240 L360 300", "none", 9)}`;
const sun = () => `${c(300, 300, 80, GDL, 8)}${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => p(`M${300 + Math.cos(a / 57.3) * 110} ${300 + Math.sin(a / 57.3) * 110} L${300 + Math.cos(a / 57.3) * 160} ${300 + Math.sin(a / 57.3) * 160}`, "none", 10, GD)).join("")}`;
const M = {
  hrtstruct: () => `${heart(300, 290, 1.35)}${p("M260 100 V180 M340 100 V180", "none", 14, BL)}`,
  hrtmuscle: () => `${[0, 1, 2].map((i) => p(`M60 ${170 + i * 130} H540`, "none", 70, RDL)).join("")}${[200, 330, 450].map((x) => p(`M${x} 110 V490`, "none", 10, PU)).join("")}`,
  hrtelec: () => `${axes()}${p("M70 400 H110 L140 150 H360 C420 150 440 400 500 400 H530", "none", 10, RD)}${p("M110 400 L140 150", "none", 0)}`,
  hrtconduct: () => `${heart(300, 290, 1.3)}${c(380, 170, 22, GD, 6)}${p("M380 190 C350 240 320 270 300 330 M300 330 L230 430 M300 330 L370 430", "none", 8, GD)}`,
  ecgbasic: () => ecg(),
  arrhy: () => `${p("M40 320 H150 L175 270 L200 320 H230 L250 340 L270 120 L290 450 L310 200 L330 400 L350 150 L370 420 L400 320 H570", "none", 10, RD)}`,
  cycle: () => `${p("M300 90 C460 90 520 260 480 380 C440 500 300 520 220 470", "none", 14, RD)}${p("M220 470 C100 400 90 200 180 140 C220 110 260 90 300 90", "none", 14, BL)}${heart(300, 300, .6)}`,
  co: () => `${heart(300, 270, 1)}${r(150, 450, 300, 60, GDL, 14)}${p("M180 480 H420", "none", 8)}`,
  vessels: () => `${vessel(200, 90)}${vessel(400, 90, BLL)}${c(300, 300, 0, "none", 0)}`,
  haemodyn: () => `${p("M40 220 H200 C260 220 260 300 340 300 H560 M40 400 H200 C260 400 260 330 340 330 H560", "none", 10, BL)}${p("M110 160 l-30 30 M110 160 l-30 -30", "none", 0)}${p("M60 130 H500 m-26 -22 l26 22 l-26 22", "none", 10, RD)}`,
  bp: () => gauge(),
  venous: () => `${vessel(300, 120, BLL)}${[0, 1].map((i) => p(`M${200 + i * 200} 250 L${240 + i * 200} 300 L${200 + i * 200} 350`, "none", 8, GD)).join("")}`,
  capillary: () => cap(),
  coronary: () => `${heart(300, 300, 1.2)}${p("M300 170 C240 190 180 230 170 310 M300 170 C360 190 420 230 430 300", "none", 10, GD)}`,
  exercise: () => `${person(300, 260, 1)}${p("M110 120 H190 M90 160 H160", "none", 8)}${heart(480, 130, .4)}`,
  shock: () => `${drop(300, 270, 2.2, RDL)}${p("M120 480 C200 440 400 520 480 480", "none", 6)}`,
  fluid: () => `${drop(220, 260, 1.7)}${drop(420, 340, 1.2, PUL)}${c(300, 480, 0, "none", 0)}`,
  bloodcomp: () => `${tube(RDL, .55)}${tube(RDL, 0).replace(/<rect[^>]*\/>/, "")}${p("M236 300 H364", "none", 6)}${p("M236 250 H364", "none", 6, GD)}`,
  plasma: () => `${tube(GDL, .8)}${p("M236 160 H364", "none", 6)}${c(300, 300, 0, "none", 0)}`,
  lymph: () => lymph(),
  marrow: () => marrow(),
  rbc: () => `${rbc(300, 300, 2.2)}${rbc(110, 140, .7, PKL)}${rbc(500, 470, .7, PKL)}`,
  hb: () => `${[[240, 240], [360, 240], [240, 360], [360, 360]].map(([a, b], i) => c(a, b, 62, [PU, BL, PU, BL][i] === PU ? PUL : BLL, 8) + c(a, b, 16, RD, 4)).join("")}`,
  oxy: () => oxy(),
  iron: () => `${rbc(300, 300, 1.6)}${p("M60 90 L140 90 L110 160 Z", GDL, 7)}${c(500, 500, 38, GD, 8)}`,
  bili: () => `${rbc(160, 220, 1)}${p("M240 220 H360 m-24 -22 l24 22 l-24 22", "none", 10)}${r(380, 150, 150, 150, GDL, 24)}${p("M300 400 C300 520 380 520 380 400", GDL, 8)}`,
  anaemia: () => `${rbc(180, 220, .9)}${rbc(400, 200, .5, PKL)}${rbc(300, 420, .5, PKL)}${p("M300 120 V160 M280 140 H320", "none", 0)}${p("M110 500 H490", "none", 8)}`,
  polyc: () => `${[[150, 160], [300, 130], [450, 170], [200, 300], [380, 290], [140, 440], [300, 440], [470, 430], [260, 220]].map(([a, b]) => rbc(a, b, .6)).join("")}`,
  wbc: () => `${wbc(300, 300, 2)}${wbc(130, 130, .6)}${wbc(480, 470, .6)}`,
  phago: () => `${wbc(220, 300, 1.8)}${bug().replace(/<g/g, "<g").replace(/\s/, " ")}`.replace(bug(), `<g transform="translate(200 -10) scale(.55)">${bug()}</g>`),
  inflam: () => `${bandage()}${p("M80 160 l30 -30 M520 450 l-30 30 M100 460 l30 30 M510 150 l-30 -30", "none", 8, RD)}`,
  immune: () => shield(),
  lymphoc: () => `${wbc(220, 300, 1.4)}${p("M330 220 L450 130 M330 300 L470 300 M330 380 L450 470", "none", 10)}${[[470, 120], [490, 300], [470, 480]].map(([a, b]) => c(a, b, 22, GD, 5)).join("")}`,
  allergy: () => `${c(300, 300, 110, PKL, 8)}${[0, 40, 80, 120, 160, 200, 240, 280, 320].map((a) => p(`M${300 + Math.cos(a / 57.3) * 110} ${300 + Math.sin(a / 57.3) * 110} L${300 + Math.cos(a / 57.3) * 160} ${300 + Math.sin(a / 57.3) * 160}`, "none", 8, GD)).join("")}${c(300, 300, 36, RD, 6)}`,
  platelet: () => `${plt(200, 220, 2)}${plt(400, 220, 1.6)}${plt(300, 400, 2)}${p("M60 520 H540", "none", 8)}`,
  clot: () => fibrin(),
  cascade: () => chain(),
  lysis: () => `${fibrin().replace(/stroke-width="6"/g, 'stroke-width="3"')}${p("M80 80 L520 520 M520 80 L80 520", "none", 14, TL)}`,
  abo: () => `${rbc(190, 240, 1.4)}${rbc(410, 240, 1.4, BLL)}${[["A", 190], ["B", 410]].map(([t, x]) => `<text x="${x}" y="260" font-family="Arial" font-weight="800" font-size="60" text-anchor="middle" fill="${O}">${t}</text>`).join("")}${p("M300 440 m-40 0 h80", "none", 0)}${p("M120 460 H480", "none", 8)}`,
  transfusion: () => bag(),
  spleen: () => `${p("M160 160 C260 100 420 140 440 280 C450 400 360 480 250 440 C190 410 130 260 160 160Z", PKL, 9)}${p("M200 200 C260 190 350 220 380 300", "none", 6)}`,
  bossc: () => `${heart(180, 300, .8)}${drop(410, 190, 1, RDL)}${rbc(440, 430, .6)}${c(500, 90, 38, GD, 8)}${p("M488 90 l10 12 l18 -24", "none", 7)}`,
};
const L = JSON.parse(fs.readFileSync(path.join(__dirname, "mapphs23.src.json"), "utf8"));
(async () => {
  const out = path.join(__dirname, "../../private-assets/lessons"); const tmp = path.join(process.env.TMPDIR || "/tmp", "thumbsp23"); fs.mkdirSync(tmp, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 600, height: 600 } }); const map = {};
  for (const [title, key] of Object.entries(L)) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600"><rect width="600" height="600" fill="#fff"/>${M[key]()}</svg>`;
    await pg.setContent(`<body style="margin:0;background:#fff">${svg}</body>`); const png = path.join(tmp, `p-${key}.png`); await pg.screenshot({ path: png });
    execFileSync("python3", ["-c", `from PIL import Image;Image.open(${JSON.stringify(png)}).convert("RGB").save(${JSON.stringify(path.join(out, `p-${key}.webp`))},quality=88)`]);
    map[title] = `p-${key}`;
  }
  fs.writeFileSync(path.join(__dirname, "mapphs23.json"), JSON.stringify(map, null, 1)); await b.close();
  execFileSync("python3", ["-c", `from PIL import Image
import glob
fs=sorted(glob.glob(${JSON.stringify(tmp)}+"/p-*.png"));W=8;im=Image.new("RGB",(W*200,((len(fs)+W-1)//W)*200),"white")
for i,f in enumerate(fs): im.paste(Image.open(f).resize((200,200)),((i%W)*200,(i//W)*200))
im.save(${JSON.stringify(tmp)}+"/sheet.png")`]);
})();
