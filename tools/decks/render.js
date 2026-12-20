const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const decks = [...require("./decks.js"), ...require("./decks2.js"), ...require("./decks3.js"), ...require("./decks4.js"), ...require("./decks5.js"), ...require("./decks6.js"), ...require("./decks7.js"), ...require("./decks8.js"), ...require("./decks9.js"), ...require("./decks10.js"), ...require("./decks11.js"), ...require("./decks205.js")]; const EX = require("./extra.js"), MORE = require("./more.js"), PR = require("./prose.js"); for (const d of decks) { if (/^(ll-|hip-|ilium|ischium|pubis|femur|leg-|tibia|fibula|patella|foot-|anterior-thigh|gluteal|posterior-thigh|knee-|popliteal|lumbar|sacral|ankle|arches|sole)/.test(d.slug) && !d.slides[0].img) d.slides[0].img = d.img; d.slides.push(...(EX[d.slug] || []), ...(MORE[d.slug] || [])); const pr = (PR[d.slug] || []).map((x, i) => ({ ...x, img: undefined })); d.slides.unshift(...pr); }
const ROOT = "/home/user/Xenia-sprint", IMG = ROOT + "/private-assets/lessons", OUT = ROOT + "/public/own";
fs.mkdirSync(OUT, { recursive: true });
const font = (pkg, file, fam, w) => `@font-face{font-family:'${fam}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`/tmp/claude-0/s/894595572115/scratchpad/fonts/node_modules/@fontsource/${pkg}/files/${file}`).toString("base64")}) format('woff2')}`;
const FONTS = font("caveat", "caveat-latin-700-normal.woff2", "Caveat", 700) + font("caveat", "caveat-latin-600-normal.woff2", "Caveat", 600) + font("patrick-hand", "patrick-hand-latin-400-normal.woff2", "Patrick", 400) + font("kalam", "kalam-latin-700-normal.woff2", "Kalam", 700);
const TONES = { purple: ["#5b21b6", "#ede9fe"], teal: ["#0f766e", "#ccfbf1"], orange: ["#c2410c", "#ffedd5"], blue: ["#1d4ed8", "#dbeafe"], green: ["#15803d", "#dcfce7"], red: ["#b91c1c", "#fee2e2"] };
const WM = { purple: '#f0ebf9', teal: '#e8f6f2', orange: '#faf0e3', blue: '#e9f0fb', green: '#e9f6ec', red: '#faebe9' };
const BOX = { yellow: ["#fff3b0", "#a16207"], mint: ["#d6f5e3", "#166534"], lav: ["#e6defa", "#5b21b6"], peach: ["#ffe0cc", "#9a3412"] };
const imgs = {};
const src = (n) => (imgs[n] ??= "data:image/webp;base64," + fs.readFileSync(`${IMG}/${n}.webp`).toString("base64"));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const PAPER = 'data:image/png;base64,' + fs.readFileSync(__dirname + '/paper.png').toString('base64');
const CSS = `${FONTS}
*{box-sizing:border-box;margin:0}
@page{size:1280px 720px;margin:0}
body{font-family:'Patrick',cursive;color:#23232b}
.s{position:relative;width:1280px;height:720px;overflow:hidden;page-break-after:always;break-after:page;background:#fffdf5 url(${PAPER}) 0 0/1280px 720px no-repeat}
.wm{z-index:0;position:absolute;left:300px;top:210px;font:700 330px 'Caveat';color:var(--w);transform:rotate(-16deg);pointer-events:none}
.sig{z-index:2;position:absolute;right:46px;bottom:26px;font:700 40px 'Caveat';color:var(--c);transform:rotate(-4deg)}
.sig:after{content:"";display:block;height:5px;border-radius:5px;background:var(--l);transform:rotate(-1.5deg);margin-top:-4px}
.foot{position:absolute;left:104px;bottom:24px;font:400 20px 'Patrick';color:#7b7b88}
.pg{position:absolute;right:210px;bottom:24px;font:700 20px 'Kalam';color:#7b7b88}
.in{z-index:1;position:absolute;left:104px;right:56px;top:40px;bottom:86px;display:flex;gap:36px}
.col{flex:1;min-width:0;display:flex;flex-direction:column;gap:18px}
h1{font:700 64px/1.12 'Caveat';color:var(--c);display:block;transform:rotate(-.8deg)}
h1 span{box-shadow:inset 0 -.34em 0 #ffe27a;box-decoration-break:clone;-webkit-box-decoration-break:clone;padding:0 8px}
.big li{font-size:33px;line-height:1.25}.big ul{gap:16px}
ul{list-style:none;display:flex;flex-direction:column;gap:11px}
li{font-size:27px;line-height:1.22;padding-left:34px;position:relative}
li:before{content:"";position:absolute;left:4px;top:9px;width:15px;height:15px;border-radius:50%;background:var(--c);opacity:.85;box-shadow:3px 3px 0 var(--l)}
table{border-collapse:separate;border-spacing:0;width:100%;font-size:23px;line-height:1.16;border:3px solid #2b2b36;border-radius:14px;overflow:hidden;background:#fffefa}
th{background:var(--c);color:#fff;font:700 28px 'Caveat';padding:7px 12px;text-align:left}
td{padding:8px 12px;border-top:2px solid #2b2b36;border-left:2px dashed #b4b4be;vertical-align:top}
td:first-child{border-left:0;font-weight:400;color:var(--c);font-size:25px}
tr:nth-child(even) td{background:var(--l)}
.roomy{font-size:27px}.roomy th{font-size:32px;padding:10px 14px}.roomy td{padding:13px 14px}.roomy td:first-child{font-size:29px}
.sm li{font-size:24px;line-height:1.16}.sm .big li{font-size:26px}.sm ul{gap:8px}.sm table{font-size:21px}.sm td{padding:6px 10px}.sm .box span{font-size:21px}.xs li{font-size:21px;line-height:1.12}.xs .big li{font-size:23px}.xs ul{gap:6px}.xs table{font-size:19px}.xs td{padding:5px 9px}.xs .box span{font-size:19px}.xs .box{padding:8px 14px}.xs h1{font-size:54px}
.prose p{font-size:29px;line-height:1.3;margin-bottom:14px}.sm .prose p{font-size:25px;line-height:1.26;margin-bottom:10px}.xs .prose p{font-size:22px;line-height:1.22;margin-bottom:8px}
.boxes{display:flex;gap:16px;margin-top:auto}
.box{flex:1;border-radius:10px;padding:12px 16px 14px;box-shadow:4px 5px 0 #d9d5c8;transform:rotate(-.6deg);border:2px solid #d9d5c8}
.box:nth-child(2){transform:rotate(.7deg)}
.box b{display:block;font:700 30px 'Caveat';margin-bottom:2px}
.box span{font-size:23px;line-height:1.2;display:block}
.fig{width:430px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}
.pic{position:relative;background:#fff;padding:12px 12px 14px;border:2px solid #ddd;box-shadow:5px 7px 0 #d9d5c8;transform:rotate(1.4deg);max-width:430px}
.pic img{display:block;max-width:406px;max-height:430px;object-fit:contain}
.pic:before{content:"";position:absolute;left:50%;top:-16px;width:110px;height:30px;margin-left:-55px;background:#ffe27a;transform:rotate(-3deg)}
.cap{font:600 30px 'Caveat';color:#555;text-align:center;line-height:1}
.cover .in{align-items:center}
.cover h1{font-size:104px;line-height:.98}
.cover .sub{font:600 44px 'Caveat';color:#555;margin-top:6px}
.chip{display:inline-block;align-self:flex-start;font:700 30px 'Caveat';color:#fff;background:var(--c);padding:2px 20px;border-radius:30px;transform:rotate(-1.5deg)}
.cover .fig{width:520px}.cover .pic img{max-width:490px;max-height:470px}
.by{font:700 38px 'Caveat';color:var(--c);margin-top:14px}
.bee{position:absolute;left:104px;bottom:60px;width:0}
`;
function slideHtml(d, s, i, n, cover) {
  const [c, l] = TONES[d.tone]; const st = `--c:${c};--l:${l};--w:${WM[d.tone]}`;
  const tail = `<div class="wm">Kennis</div><div class="sig">Kennis</div><div class="foot">${esc(d.module)} · ${esc(d.topic)}</div><div class="pg">${i + 1} / ${n}</div>`;
  if (cover) return `<section class="s cover" style="${st}"><div class="in"><div class="col" style="gap:20px"><span class="chip">${esc(d.module)} · ${esc(d.topic)}</span><h1${d.title.length > 28 ? ' style="font-size:78px"' : ""}><span>${esc(d.title)}</span></h1><div class="sub">${esc(d.sub)}</div><div class="by">Study notes by Kennis</div></div><div class="fig"><div class="pic"><img src="${src(d.img)}"></div></div></div>${tail}</section>`;
  const body = [];
  body.push(`<h1><span>${esc(s.title)}</span></h1>`);
  if (s.prose) body.push(`<div class="prose">${s.prose.map((x) => `<p>${esc(x)}</p>`).join("")}</div>`);
  if (s.bullets) body.push(`<ul>${s.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`);
  if (s.table) body.push(`<table${s.table.rows.length <= 4 && !s.img ? ' class="roomy"' : ''}><tr>${s.table.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr>${s.table.rows.map((r) => `<tr>${r.map((x) => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</table>`);
  if (s.boxes) body.push(`<div class="boxes">${s.boxes.map((b) => { const [bg, fg] = BOX[b.tone]; return `<div class="box" style="background:${bg};color:#2a2a33"><b style="color:${fg}">${esc(b.t)}</b><span>${esc(b.x)}</span></div>`; }).join("")}</div>`);
  const fig = s.img ? `<div class="fig"><div class="pic"><img src="${src(s.img)}"></div>${s.caption ? `<div class="cap">${esc(s.caption)}</div>` : ""}</div>` : "";
  return `<section class="s" style="${st}"><div class="in"><div class="col${!s.table && !s.img ? " big" : ""}">${body.join("")}</div>${fig}</div>${tail}</section>`;
}
(async () => {
  const b = await chromium.launch(); const only = process.argv[2];
  for (const d of decks) {
    if (only && !d.slug.startsWith(only)) continue;
    const n = d.slides.length + 1;
    const html = `<!doctype html><meta charset=utf-8><style>${CSS}</style><body>${[slideHtml(d, null, 0, n, true), ...d.slides.map((s, i) => slideHtml(d, s, i + 1, n, false))].join("")}</body>`;
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    await p.setContent(html, { waitUntil: "load" }); await p.evaluate(() => document.fonts.ready);
    const over = () => p.evaluate(() => [...document.querySelectorAll(".s")].map((s, i) => { const top = s.getBoundingClientRect().top; const lim = top + 637; return [...s.querySelectorAll(".col > *,.fig > *")].some((e) => e.getBoundingClientRect().bottom > lim) ? i : -1; }).filter((i) => i >= 0));
    for (const cls of ["sm", "xs"]) { const o = await over(); if (!o.length) break; await p.evaluate(([o, cls]) => { const ss = document.querySelectorAll(".s"); o.forEach((i) => { ss[i].classList.remove("sm"); ss[i].classList.add(cls); }); }, [o, cls]); }
    // flag any slide whose content overflows its area
    const bad = await p.evaluate(() => [...document.querySelectorAll(".s")].map((s, i) => { const top = s.getBoundingClientRect().top; const lim = top + 637; return [...s.querySelectorAll(".col > *,.fig > *")].some((e) => e.getBoundingClientRect().bottom > lim) ? i + 1 : 0; }).filter(Boolean));
    if (bad.length) console.log("OVERFLOW", d.slug, bad.join(","));
    await p.pdf({ path: `${OUT}/${d.slug}-v3.pdf`, width: "1280px", height: "720px", printBackground: true });
    await (await p.$(".s")).screenshot({ path: `${OUT}/${d.slug}-v3.jpg`, type: "jpeg", quality: 82 });
    if (process.env.SHOTS) { const els = await p.$$(".s"); for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: `${process.env.SHOTS}/${d.slug}-${i + 1}.png` }); }
    await p.close();
  }
  await b.close();
})();
