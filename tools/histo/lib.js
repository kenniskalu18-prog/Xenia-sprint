// Original schematic drawings for histology diagram cards. Every figure is drawn here from scratch (no copied images).
const C = { cell: "#f6cfdc", cell2: "#f9dfe8", line: "#a9456f", nuc: "#7b55b5", bm: "#2f6f8f", ct: "#efe6d0", ctline: "#b9a77a", ink: "#23232b", blue: "#8fc4e8", gold: "#f2c14e", green: "#8cc99a", grey: "#c9c9d1" };
const r1 = (n) => Math.round(n * 10) / 10;
const rect = (x, y, w, h, fill, stroke = C.line, rx = 0, sw = 2) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const ell = (cx, cy, rx, ry, fill, stroke = C.line, sw = 2) => `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const path = (d, fill = "none", stroke = C.line, sw = 2) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
const line = (x1, y1, x2, y2, stroke = C.line, sw = 2, dash = "") => `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${stroke}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ""} stroke-linecap="round"/>`;
const nuc = (cx, cy, rx, ry) => ell(cx, cy, rx, ry, C.nuc, "#4a2f7d", 1.5);

// connective tissue band with fibres and nuclei
const connective = (x, y, w, h) => { let s = rect(x, y, w, h, C.ct, "none", 0, 0); for (let i = 0; i < w / 26; i++) s += path(`M${x + i * 26 + 4} ${y + 10 + (i % 3) * 14} q18 ${8 - (i % 2) * 16} 38 ${(i % 3) * 5}`, "none", C.ctline, 1.5); for (let i = 0; i < w / 120; i++) s += ell(x + 40 + i * 120, y + h - 26 - (i % 2) * 14, 11, 5, "#8d79c0", "#5a4a8f", 1); return s; };
const bmLine = (x, y, w) => rect(x, y, w, 5, C.bm, "none", 2, 0);

// one flattened, cuboidal or columnar cell standing on baseline y (its base), left edge x
const cellShape = (type, x, base, w, h, nucY) => {
  let s = rect(x, base - h, w, h, C.cell, C.line, type === "squamous" ? 6 : 3);
  const ny = nucY ?? (type === "squamous" ? base - h / 2 : type === "cuboidal" ? base - h / 2 : base - h * 0.28);
  s += type === "squamous" ? nuc(x + w / 2, ny, Math.min(w * 0.38, 26), Math.max(h * 0.3, 4)) : type === "cuboidal" ? nuc(x + w / 2, ny, w * 0.28, h * 0.28) : nuc(x + w / 2, ny, w * 0.26, h * 0.17);
  return s;
};
const stripOf = (type, x, base, n, cw, ch) => { let s = ""; for (let i = 0; i < n; i++) s += cellShape(type, x + i * cw, base, cw, ch); return s; };
const microvilli = (x, top, w, n = 6, len = 12) => { let s = ""; for (let i = 0; i < n; i++) s += rect(x + (w / n) * i + 2, top - len, w / n - 4, len, C.cell2, C.line, 2, 1.5); return s; };
const cilia = (x, top, w, n = 4, len = 22) => { let s = ""; for (let i = 0; i < n; i++) { const cx = x + (w / n) * (i + 0.5); s += path(`M${cx} ${top} q${i % 2 ? 6 : -6} ${-len / 2} 0 ${-len}`, "none", C.line, 2.2); } return s; };
const goblet = (cx, base, h = 70, w = 32) => path(`M${cx - 6} ${base} L${cx - w / 2} ${base - h * 0.55} q${-4} ${-h * 0.4} ${w / 2 + 4} ${-h * 0.45} q${w / 2 + 4} ${h * 0.05} ${w / 2 + 4} ${h * 0.45} L${cx + 6} ${base} Z`, "#dfe8f6", "#5d7fb5", 2) + nuc(cx, base - 10, 7, 5);

// callout: dot on the structure, line to a text label placed at (lx, ly)
const callouts = (labels, on) => (on ? labels.map(([t, tx, ty, lx0, ly, anchor]) => {
  const w = t.length * 10.6; let a = anchor ?? (lx0 >= tx ? "start" : "end"); let lx = lx0;
  if (a === "start") lx = Math.min(lx, 886 - w); else if (a === "end") lx = Math.max(lx, 14 + w); else lx = Math.min(Math.max(lx, 14 + w / 2), 886 - w / 2);
  const ex = a === "start" ? lx - 6 : a === "end" ? lx + 6 : lx;
  return `<circle cx="${tx}" cy="${ty}" r="3.5" fill="${C.ink}"/>${line(tx, ty, ex, ly - (a === "middle" ? 24 : 6), C.ink, 1.5)}<text x="${r1(lx)}" y="${ly}" font-family="Helvetica,Arial,sans-serif" font-size="20" font-weight="600" fill="${C.ink}" text-anchor="${a}">${t}</text>`;
}).join("") : "");
const heading = (t, on) => (on ? `<text x="450" y="38" font-family="Helvetica,Arial,sans-serif" font-size="26" font-weight="700" fill="${C.ink}" text-anchor="middle">${t}</text>` : "");
const caption = (x, y, t) => `<text x="${x}" y="${y}" font-family="Helvetica,Arial,sans-serif" font-size="20" font-weight="700" fill="${C.ink}" text-anchor="middle">${t}</text>`;
const svg = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600" viewBox="0 0 900 600"><rect width="900" height="600" fill="#ffffff"/>${inner}</svg>`;

module.exports = { C, rect, ell, path, line, nuc, connective, bmLine, cellShape, stripOf, microvilli, cilia, goblet, callouts, heading, caption, svg };
