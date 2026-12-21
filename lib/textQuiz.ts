/** Turns pasted text into practice questions and flashcards, in the browser, with no outside service.
 *  Questions are fill-in-the-blank: a key term is taken out of a sentence and offered among other terms from the same text. */
export type GenQ = { id: string; stem: string; options: { id: string; text: string }[]; ok: string; ex: string };
export type GenCard = { front: string; back: string };

const STOP = new Set("about above after again against also among because been before being below between both but can could did does doing down during each either else for from further had has have having her here hers him his how into its itself just may might more most much must not now off once only other our out over own same she should some such than that the their them then there these they this those through too under until upon very was were what when where which while who whom why will with within without would you your yours and are any all one two three four five six seven eight nine ten per via use used using called known often usually generally".split(" "));
const ABBR = /\b(e\.g|i\.e|etc|vs|fig|dr|prof|approx|cf)\.$/i;

function rng(seed: number) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function hash(t: string) { let h = 2166136261; for (let i = 0; i < Math.min(t.length, 4000); i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

export function sentences(text: string, loose = false): string[] {
  const clean = text.replace(/\r/g, "\n").replace(/[ \t]+/g, " ").replace(/\u00a0/g, " ");
  const out: string[] = [];
  for (const line of clean.split(/\n+/)) {
    const t = line.trim().replace(/^[-*•\d.)\s]+(?=[A-Za-z])/, "");
    if (!t) continue;
    let cur = "";
    for (const part of t.split(/(?<=[.!?])\s+(?=[A-Z0-9(])/)) {
      cur = cur ? `${cur} ${part}` : part;
      if (ABBR.test(cur)) continue;
      out.push(cur.trim()); cur = "";
    }
    if (cur) out.push(cur.trim());
  }
  return out.filter((x) => (loose ? goodLoose(x) : good(x)));
}

const VERB = /\b(is|are|was|were|be|been|has|have|had|can|may|must|will|lies|lie|passes|pass|arises|arise|supplies|supply|forms|form|contains|contain|connects|connect|attaches|attach|inserts|insert|originates|originate|runs|run|divides|divide|drains|drain|joins|join|covers|cover|receives|receive|gives|give|causes|cause|produces|produce|helps|help|allows|allow|carries|carry|leads|lead|extends|extend|begins|begin|ends|end|separates|crosses|cross|enters|enter|leaves|leave|becomes|become|includes|include|consists|consist|occurs|occur|supports|support|flexes|moves|holds|protects|surrounds|located|found|called|known|divided|attached|supplied|innervated|derived|means|refers|stores|lines|relates|depends|controls|regulates|increases|decreases|binds|converts|releases|transmits|detects|prevents|results|involves|bounded|situated|formed|composed|made)\b/i;
const INSTRUCTION = /^(draw|label|describe|list|explain|identify|name|try|write|review|note|remember|self-?test|tip|exercise|question|answer|read|study|use|compare|discuss|define|state|outline|revise)\b|from memory|self-?test|tip:|\b(your|you)\b|\?$/i;
function titleCase(t: string) { const w = t.replace(/[^A-Za-z\s'-]/g, "").split(/\s+/).filter(Boolean); return w.length >= 2 && w.filter((x) => /^[A-Z]/.test(x)).length / w.length >= 0.6; }
function good(s: string) {
  const n = s.split(" ").length;
  if (s.length < 40 || s.length > 300 || n < 7 || n > 45) return false;
  if (INSTRUCTION.test(s) || titleCase(s) || !VERB.test(s)) return false;
  if (!/^[A-Z0-9(]/.test(s)) return false;
  return /[a-z]{3}/.test(s);
}

function goodLoose(s: string) {
  const n = s.split(" ").length;
  if (s.length < 28 || s.length > 400 || n < 5 || n > 60) return false;
  if (/\?$/.test(s) || /^(draw|label|self-?test|tip|exercise)\b/i.test(s) || titleCase(s)) return false;
  return /[a-z]{3}/.test(s) && /^[A-Z0-9(]/.test(s);
}

/** Candidate key terms in a sentence: capitalised phrases (not the first word), hyphenated words, numbers with units, and long words. */
function terms(s: string, ctx: { lower: Set<string>; caps: Map<string, number> }): string[] {
  const found = new Set<string>();
  const words = s.replace(/[“”"]/g, "").split(/\s+/);
  for (let i = 0; i < words.length; i++) {
    const w = words[i].replace(/^[("']+|[)"',;:.!?]+$/g, "");
    if (!w) continue;
    const lw = w.toLowerCase();
    if (STOP.has(lw) || VERB.test(lw) && lw.length < 12 && VERB.exec(lw)![0].length === lw.length) continue;
    if (/^[a-z]{5,}(ing|ed|ies|ens|ates|izes|ises|ents|ors|ys)$/.test(lw) && !ctx.caps.has(lw) && /(ing|ed|ies|ens|ates|izes|ises)$/.test(lw)) continue;
    if (/^\d+([.,]\d+)?(%|mm|cm|m|kg|g|mg|ml|l|hz|mmhg|years?|days?|hours?)?$/i.test(w) && /\d/.test(w)) { found.add(w); continue; }
    if (i > 0 && /^[A-Z]{2,6}$/.test(w)) { found.add(w); continue; }
    if (i > 0 && /^[A-Z][a-z]{3,}/.test(w)) { if (!ctx.lower.has(lw) && (ctx.caps.get(lw) ?? 0) < 3) continue; let p = w; let j = i + 1; while (j < words.length && /^[A-Z][a-z]+/.test(words[j].replace(/[,;:.]+$/, "")) && j - i < 3) { p += " " + words[j].replace(/[,;:.]+$/, ""); j++; } found.add(p); continue; }
    if (/^[a-z]+(-[a-z]+)+$/i.test(w) && w.length >= 7) { found.add(w); continue; }
    if (/^[A-Za-z]{7,}$/.test(w) && i > 0 && !/(ly|ed|ing|ates|ize|ise|ious|ful|less|ive|able|ible|ally|est)$/i.test(w)) found.add(w);
  }
  return [...found];
}

const kind = (t: string) => (/^\d/.test(t) ? "n" : /^[A-Z]/.test(t) ? "c" : "w");

/** Make up to `want` questions (and as many cards) from the text. It goes back over the text, taking a different key term from each sentence on every pass, and relaxes its rules when the strict ones run dry, so a count of 20, 50 or 100 is met whenever the text can carry it. */
export function buildFromText(text: string, want = 20): { qs: GenQ[]; cards: GenCard[] } {
  want = Math.max(1, Math.min(400, Math.round(want) || 20));
  const rand = rng(hash(text));
  const lower = new Set<string>(); const caps = new Map<string, number>();
  for (const m of text.matchAll(/[A-Za-z][A-Za-z-]+/g)) { const w = m[0]; const lw = w.toLowerCase(); if (w === lw) lower.add(lw); else if (/^[A-Z]/.test(w)) caps.set(lw, (caps.get(lw) ?? 0) + 1); }
  const qs: GenQ[] = []; const cards: GenCard[] = []; const seenStem = new Set<string>(); const seenCard = new Set<string>();
  const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // Words from the whole text to fall back on when a sentence's own kind has too few look-alikes.
  const words = [...new Set([...text.matchAll(/[A-Za-z][A-Za-z-]{5,}/g)].map((m) => m[0].toLowerCase()).filter((w) => !STOP.has(w)))];
  for (const loose of [false, true]) {
    if (qs.length >= want && cards.length >= want) break;
    const ss = sentences(text, loose);
    if (ss.length === 0) continue;
    const per = ss.map((x) => terms(x, { lower, caps }));
    const freq = new Map<string, number>(); for (const ts of per) for (const t of new Set(ts)) freq.set(t.toLowerCase(), (freq.get(t.toLowerCase()) ?? 0) + 1);
    const pool = new Map<string, string>(); for (const ts of per) for (const t of ts) if (!pool.has(t.toLowerCase())) pool.set(t.toLowerCase(), t);
    for (const w of words) if (!pool.has(w)) pool.set(w, w);
    const all = [...pool.values()];
    const order = ss.map((_, i) => i).sort(() => rand() - 0.5);
    const taken = ss.map(() => new Set<string>());
    // Up to 8 passes: each pass takes the next best term from every sentence.
    for (let pass = 0; pass < 8 && qs.length < want; pass++) {
      let made = 0;
      for (const i of order) {
        if (qs.length >= want && cards.length >= want) break;
        const s = ss[i];
        if (pass === 0) {
          const def = s.match(/^(?:The |A |An )?([A-Z][A-Za-z0-9 \-/()]{2,50}?) (?:is|are|refers to|means|is defined as|are defined as|consists of|consist of) (.{15,})$/);
          if (def && cards.length < want && !seenCard.has(s)) { seenCard.add(s); cards.push({ front: `What ${/ are /.test(s.slice(def[1].length, def[1].length + 6)) ? "are" : "is"} ${def[1]}?`, back: s }); }
        }
        if (qs.length >= want) continue;
        const ts = per[i].filter((t) => !taken[i].has(t.toLowerCase()) && s.toLowerCase().indexOf(t.toLowerCase()) > (pass === 0 ? 8 : 0));
        if (!ts.length) continue;
        const pick = ts.map((t) => ({ t, w: (kind(t) === "c" ? 3 : kind(t) === "n" ? 2 : 1) + t.length / 10 - (freq.get(t.toLowerCase()) ?? 1) * 0.4 + rand() })).sort((a, b) => b.w - a.w)[0].t;
        taken[i].add(pick.toLowerCase());
        const k = kind(pick);
        const cand = (same: boolean) => all.filter((t) => t.toLowerCase() !== pick.toLowerCase() && (!same || kind(t) === k) && !s.toLowerCase().includes(t.toLowerCase()));
        const near = [...cand(true).sort((a, b) => Math.abs(a.length - pick.length) - Math.abs(b.length - pick.length) + (rand() - 0.5) * 3).slice(0, 10), ...cand(false).sort(() => rand() - 0.5).slice(0, 10)];
        const dis: string[] = []; for (const d of near) { if (dis.length < 3 && !dis.some((x) => x.toLowerCase() === d.toLowerCase())) dis.push(d); }
        const stem = s.replace(new RegExp(esc(pick), "i"), "_____");
        if (stem === s || seenStem.has(stem)) continue;
        if (dis.length < 3) continue;
        seenStem.add(stem);
        if (cards.length < want && !seenCard.has(s)) { seenCard.add(s); cards.push({ front: stem, back: pick }); }
        const opts = [pick, ...dis].sort(() => rand() - 0.5);
        const id = `g${qs.length}`;
        qs.push({ id, stem: `Fill in the blank: ${stem}`, options: opts.map((t, j) => ({ id: `${id}o${j}`, text: t })), ok: `${id}o${opts.indexOf(pick)}`, ex: s });
        made++;
      }
      if (!made) break;
    }
  }
  return { qs, cards };
}

/** Plain text from a note's HTML. */
export function htmlToText(html: string): string {
  return html.replace(/<(br|\/p|\/div|\/li|\/h[1-6]|\/tr)\s*\/?>/gi, "\n").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
}
