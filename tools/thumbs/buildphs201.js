// Line-art previews for PHS 201 (white background). node tools/thumbs/buildphs201.js -> private-assets/lessons/p-*.webp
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
const M = {
  fluids: () => `${drop(220, 260, 1.9)}${drop(420, 330, 1.1, PUL)}${p("M110 400 C160 370 230 430 290 400", "none", 5)}`,
  measure: () => `${flask()}${p("M330 160 H365 M330 200 H365 M330 240 H365", "none", 6)}${drop(470, 150, .5)}`,
  osm: () => `${r(110, 120, 380, 330, "#fff", 18)}${p("M300 120 V450", "none", 6).replace('stroke-width="6"', 'stroke-width="6" stroke-dasharray="14 12"')}${[[170, 190], [230, 300], [190, 380], [250, 220]].map(([a, b]) => c(a, b, 14, GD, 4)).join("")}${[[400, 220], [440, 330]].map(([a, b]) => c(a, b, 14, GD, 4)).join("")}${drop(380, 400, .5)}`,
  homeo: () => `${arrowloop()}`,
  homeoact: () => `${r(110, 120, 80, 340, "#fff", 40)}${c(150, 410, 48, RD, 7)}${p("M150 410 V200", "none", 14, RD)}${p("M230 160 H280 M230 230 H280 M230 300 H280", "none", 6)}${arrowloop().replace(/translate/, "translate")}`.replace(arrowloop(), `<g transform="translate(250 60) scale(.5)">${arrowloop()}</g>`),
  membrane: () => `${bilayer(120)}${channel(300, 150)}${c(160, 300, 14, TL, 4)}${c(440, 300, 14, RD, 4)}`,
  receptor: () => `${bilayer(150)}${p("M300 150 V90 M300 90 l-26 -22 M300 90 l26 -22", "none", 8)}${c(300, 60, 18, RD, 4)}${e(300, 400, 36, 50, GDL, 6)}${c(180, 480, 10, TL, 3)}${c(420, 480, 10, TL, 3)}`,
  organelle: () => `${cell(300, 300, 1.4)}`,
  junction: () => `${r(60, 140, 200, 320, PUL, 40)}${r(340, 140, 200, 320, PUL, 40)}${[170, 240, 310, 380].map((y) => p(`M260 ${y} H340`, "none", 10, GD)).join("")}`,
  geneprot: () => gene(),
  passive: () => `${bilayer(110)}${channel(300, 150)}${[[130, 60], [210, 40], [450, 60]].map(([a, b]) => c(a, b, 12, GD, 4)).join("")}${[[300, 130], [300, 220]].map(([a, b]) => c(a, b, 12, GD, 4)).join("")}${p("M300 520 V470 M300 470 l-14 18 M300 470 l14 18", "none", 8)}`,
  carrier: () => `${axes()}${p("M80 440 C160 160 260 140 520 130", "none", 10, PU)}${p("M80 440 L520 200", "none", 7, TL)}`,
  pump: () => pump(),
  volume: () => `${c(300, 300, 150, PUL, 8)}${p("M60 170 l70 0 M60 170 l24 -20 M60 170 l24 20 M540 430 h-70 M540 430 l-24 -20 M540 430 l-24 20", "none", 8)}${dots(300, 300, 8, 60, 12, GD)}`,
  neuron: () => neuron(120, 300, 1.15),
  axonal: () => `${p("M60 300 H540", "none", 70, PUL)}${p("M60 300 H540", "none", 6)}${[[150, 285, PU], [300, 315, GD], [440, 285, TL]].map(([a, b, f]) => c(a, b, 24, f, 5)).join("")}${p("M200 300 h60 M260 300 l-14 -14 M260 300 l-14 14", "none", 6)}`,
  sensory: () => `${p("M120 180 C120 100 220 100 220 180 V400 C220 470 120 470 120 400Z", GDL, 8)}${p("M220 300 H540", "none", 10)}${p("M120 300 H70", "none", 8)}${[0, 1, 2].map((i) => p(`M${70 - i * 0} ${250 + i * 50} H30`, "none", 5)).join("")}${c(540, 300, 20, PU, 6)}`,
  rmp: () => `${axes()}${p("M70 380 H530", "none", 5, PU).replace('stroke-width="5"', 'stroke-width="5" stroke-dasharray="12 10"')}${p("M120 380 H530", "none", 10, RD)}${p("M70 250 H110", "none", 6)}${c(130, 160, 40, PUL, 6)}${p("M130 140 v40 M110 160 h40", "none", 6)}`,
  channels: () => `${bilayer(130)}${r(250, 120, 100, 260, BLL, 16)}${r(272, 120, 56, 260, "#fff", 12, 4)}${c(300, 300, 14, GD, 4)}`,
  ap: () => `${axes()}${wave()}${p("M70 380 H530", "none", 3).replace('stroke-width="3"', 'stroke-width="3" stroke-dasharray="10 10"')}`,
  fibres: () => `${[0, 1, 2].map((i) => `${p(`M60 ${170 + i * 130} H540`, "none", 22 - i * 8, i === 0 ? PU : i === 1 ? GD : TL)}`).join("")}`,
  cardiacap: () => `${axes()}${p("M70 400 H120 L150 150 H400 C440 150 450 400 500 400 H530", "none", 10, RD)}`,
  injury: () => `${p("M60 300 H240", "none", 40, PUL)}${p("M60 300 H240", "none", 6)}${p("M360 300 H540", "none", 40, PUL)}${p("M360 300 H540", "none", 6)}${p("M250 270 l30 30 l-30 30 M350 270 l-30 30 l30 30", "none", 10, RD)}${p("M280 300 C300 260 320 340 340 300", "none", 6, GD)}`,
  ntx: () => `${[[170, 190], [420, 160], [300, 330], [180, 430], [440, 420]].map(([a, b], i) => c(a, b, 46, [PU, GD, TL, PK, BL][i], 7)).join("")}${[[170, 190], [420, 160], [300, 330], [180, 430], [440, 420]].map(([a, b]) => c(a, b, 14, "#fff", 4)).join("")}`,
  synprop: () => `${syn()}`,
  nmj: () => `${p("M60 130 H260 C320 130 320 210 260 210 H60", PU, 8)}${r(60, 330, 480, 130, RDL, 24)}${p("M110 170 C170 270 330 270 400 340", "none", 6)}${[200, 240, 280].map((x) => c(x, 215, 9, GD, 3)).join("")}`,
  blockers: () => `${p("M60 130 H260 C320 130 320 210 260 210 H60", PU, 8)}${r(60, 330, 480, 130, RDL, 24)}${p("M380 240 L520 360 M520 240 L380 360", "none", 18, RD)}`,
  skel: () => `${[0, 1, 2, 3, 4].map((i) => p(`M60 ${120 + i * 80} C200 ${90 + i * 80} 400 ${150 + i * 80} 540 ${120 + i * 80}`, "none", 40, i % 2 ? RDL : PKL)).join("")}${[0, 1, 2, 3, 4].map((i) => p(`M60 ${120 + i * 80} C200 ${90 + i * 80} 400 ${150 + i * 80} 540 ${120 + i * 80}`, "none", 5)).join("")}`,
  energy: () => `${e(300, 300, 220, 140, GDL, 8)}${p("M110 300 C160 200 200 400 260 300 S340 200 390 300 S440 380 490 300", "none", 8, RD)}${c(300, 300, 0, "none", 0)}${p("M320 120 L270 300 H330 L280 470", "none", 12, GD)}`,
  contraction: () => `${sarc()}`,
  mechanics: () => `${axes()}${p("M90 460 C140 440 190 150 260 130 S380 150 450 460", "none", 10, PU)}${p("M90 440 H520", "none", 3)}`,
  fatigue: () => `${heart(300, 280, 1.1)}${p("M80 470 H520", "none", 5)}`,
  smooth: () => `${e(300, 300, 240, 80, PKL, 8, -12)}${e(260, 280, 40, 14, PK, 5, -12)}${e(300, 200, 220, 60, PKL, 8, 14)}${e(300, 400, 220, 60, PKL, 8, 8)}`,
  spindle: () => `${e(300, 300, 220, 60, TLL, 8)}${p("M110 300 H490", "none", 5)}${p("M250 260 C300 220 350 340 400 300", "none", 8, RD)}${p("M80 300 H20 M520 300 H580", "none", 8)}`,
  emg: () => `${axes()}${p("M70 300 H110 L130 200 L160 400 L190 130 L220 450 L250 220 L280 330 L300 300 H360 L380 250 L400 350 L420 300 H530", "none", 8, RD)}`,
  reflexarc: () => reflex(),
  anspic: () => `${p("M300 70 V500", "none", 22, PUL)}${p("M300 70 V500", "none", 6)}${[130, 230, 330, 430].map((y, i) => p(`M300 ${y} H${i % 2 ? 130 : 470}`, "none", 8, i % 2 ? TL : RD) + c(i % 2 ? 130 : 470, y, 22, GD, 5)).join("")}${c(300, 70, 50, PU, 8)}`,
  anntx: () => `${syn()}${c(300, 265, 0, "none", 0)}`,
  symp: () => `${p("M300 70 V500", "none", 16, PUL)}${[120, 190, 260, 330, 400].map((y) => p(`M300 ${y} H${y % 140 ? 470 : 150}`, "none", 8, RD) + c(y % 140 ? 470 : 150, y, 22, RDL, 5)).join("")}${c(300, 70, 46, PU, 8)}`,
  ansorgans: () => `${eye().replace(/translate/, "translate")}`.replace(eye(), `<g transform="translate(0 -110) scale(.8)">${eye()}</g>${heart(300, 440, .7)}`),
  para: () => `${p("M300 70 V500", "none", 16, PUL)}${[130, 230, 330, 430].map((y) => p(`M300 ${y} H${y % 200 ? 150 : 450}`, "none", 8, TL) + c(y % 200 ? 150 : 450, y, 22, TLL, 5)).join("")}${c(300, 70, 46, PU, 8)}`,
  disorder: () => `${axes()}${p("M70 200 C200 200 260 400 330 400 S420 300 530 300", "none", 10, RD)}${p("M70 160 H530", "none", 4).replace('stroke-width="4"', 'stroke-width="4" stroke-dasharray="12 10"')}`,
  receptors: () => `${bilayer(150)}${[190, 410].map((x, i) => `${r(x - 30, 90, 60, 120, i ? TLL : RDL, 14)}`).join("")}${c(190, 60, 16, RD, 4)}${c(410, 60, 16, TL, 4)}`,
  genintro: () => `${helix(300, 300)}`,
  mendel: () => punnett(),
  biotech: () => `${helix(190, 300)}${p("M340 140 L520 460 M520 140 L340 460", "none", 14, GD)}${c(430, 300, 24, PU, 6)}`,
  cellcycle: () => `${c(300, 300, 190, PUL, 8)}${p("M300 110 V490 M110 300 H490", "none", 4)}${chrom(210, 220)}${chrom(390, 220, GD)}${chrom(300, 400, TL)}`,
  boss: () => `${neuron(80, 340, .9)}${heart(430, 150, .55)}${p("M70 100 H190 M70 130 H160", "none", 8)}${c(500, 450, 38, GD, 8)}${p("M488 450 l10 12 l18 -24", "none", 7)}`,
};
const L = { "Introduction to physiology and body fluids": "fluids", "Measurement of body fluid volumes": "measure", "Osmolarity, osmolality and shifts of body fluid": "osm", "Homeostasis and control systems": "homeo", "Homeostasis in action: temperature, glucose, pH and pressure": "homeoact", "The cell membrane": "membrane", "Membrane receptors and second messengers": "receptor", "Cell organelles and the cytoskeleton": "organelle", "Cell junctions and cell communication": "junction", "Gene expression and protein synthesis": "geneprot", "Passive transport: diffusion, osmosis and facilitated diffusion": "passive", "Carrier kinetics and the major membrane transporters": "carrier", "Active transport and the sodium pump": "pump", "Cell volume regulation and ion distribution": "volume", "The neuron and nerve fibres": "neuron", "Axonal transport, neurotrophins and metabolism of nerve": "axonal", "Sensory receptors and transduction": "sensory", "Excitability and the resting membrane potential": "rmp", "Ion channels": "channels", "The action potential and nerve conduction": "ap", "Properties of nerve fibres": "fibres", "Action potentials in cardiac and smooth muscle": "cardiacap", "Nerve injury, degeneration and regeneration": "injury", "Neurotransmitters and neuromodulators": "ntx", "Properties of synaptic transmission and plasticity": "synprop", "Synapses and the neuromuscular junction": "nmj", "Neuromuscular blockers and disorders of the junction": "blockers", "Skeletal muscle: classification and structure": "skel", "Muscle energetics and metabolism": "energy", "Skeletal muscle contraction": "contraction", "Mechanics of muscle contraction and motor units": "mechanics", "Muscle fatigue and cardiac muscle": "fatigue", "Smooth muscle": "smooth", "Muscle spindle, Golgi tendon organ and stretch reflex": "spindle", "Nerve conduction studies, EMG and muscle disorders": "emg", "Reflexes and the reflex arc": "reflexarc", "Organisation of the autonomic nervous system": "anspic", "Autonomic neurotransmitter synthesis, release and removal": "anntx", "The sympathetic division": "symp", "Autonomic control of the eye, heart and blood vessels": "ansorgans", "The parasympathetic division": "para", "Autonomic disorders and function tests": "disorder", "Autonomic receptors and drugs": "receptors", "Introduction to human genetics": "genintro", "Mendelian genetics and patterns of inheritance": "mendel", "Biotechnology and the human genome": "biotech", "The cell cycle, mitosis and meiosis": "cellcycle", "Final Boss: Introductory Physiology & ANS": "boss" };
(async () => {
  const out = path.join(__dirname, "../../private-assets/lessons"); const tmp = path.join(process.env.TMPDIR || "/tmp", "thumbsp201"); fs.mkdirSync(tmp, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 600, height: 600 } }); const map = {};
  for (const [title, key] of Object.entries(L)) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600"><rect width="600" height="600" fill="#fff"/>${M[key]()}</svg>`;
    await pg.setContent(`<body style="margin:0;background:#fff">${svg}</body>`); const png = path.join(tmp, `p-${key}.png`); await pg.screenshot({ path: png });
    execFileSync("python3", ["-c", `from PIL import Image;Image.open(${JSON.stringify(png)}).convert("RGB").save(${JSON.stringify(path.join(out, `p-${key}.webp`))},quality=88)`]); map[title] = `p-${key}`;
  }
  fs.writeFileSync(path.join(__dirname, "mapphs201.json"), JSON.stringify(map, null, 1)); await b.close();
  execFileSync("python3", ["-c", `from PIL import Image
import glob
fs=sorted(glob.glob(${JSON.stringify(tmp)}+"/p-*.png"));W=8;im=Image.new("RGB",(W*200,((len(fs)+W-1)//W)*200),"white")
for i,f in enumerate(fs): im.paste(Image.open(f).resize((200,200)),((i%W)*200,(i//W)*200))
im.save(${JSON.stringify(tmp)}+"/sheet.png")`]);
})();
