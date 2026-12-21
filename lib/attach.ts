import { OWN_DECKS, OWN_KEY, BOOKS, BOOK_WORDS, BOOK_PAGES, HISTO_BOOKS, HISTO_EXTRACTS, pageText, DEAD_TITLE } from "@/lib/ownSlides";

export type Study = { id: string; title: string; kind?: string; note?: string; curated?: boolean; [k: string]: unknown };

const STOP = new Set("the and for with of to in on a an anatomy upper limb clinical muscles muscle class slides slide textbook notes handwritten lecture basic pages page ellis singh vishram thorax".split(" "));
const stems = (t: string) => new Set((t.toLowerCase().match(/[a-z]{3,}/g) ?? []).filter((w) => !STOP.has(w)).map((w) => w.slice(0, 5)));
const overlap = (a: string, b: string) => { const y = stems(b); let n = 0; for (const w of stems(a)) if (y.has(w)) n++; return n; };
const GENERIC_BOOK = /^vishram singh:/i;

/**
 * Study material for one section. A section whose stored slides carry `curated: true` was matched by hand to its own topic,
 * so nothing is added to it automatically. Otherwise each deck is shown once per lesson, in the section whose title it fits best,
 * and decks that fit no section of the lesson are dropped. Textbook pages are attached only when the topic names this section.
 */
function shape(l: Study[]): Study[] {
  const seen = new Set<string>(); const u = l.filter((y) => { const k = `${y.id}|${y.title}`; if (seen.has(k)) return false; seen.add(k); return true; });
  const own = (y: Study) => y.id.startsWith("own-");
  const cls = u.filter((y) => y.kind !== "textbook" && !own(y)).slice(0, 2);
  const notes = u.filter((y) => y.kind !== "textbook" && own(y)).sort((a, b) => Number(a.id.startsWith("own-auto-")) - Number(b.id.startsWith("own-auto-"))).slice(0, 3);
  const books = u.filter((y) => y.kind === "textbook").slice(0, 2);
  return [...cls, ...notes, ...books];
}
export function studyFor(code: string | undefined, lessonTitle: string, titles: string[], i: number, stored: Study[], blocked: Set<string>): Study[] {
  return shape(studyRaw(code, lessonTitle, titles, i, stored, blocked));
}
function studyRaw(code: string | undefined, lessonTitle: string, titles: string[], i: number, stored: Study[], blocked: Set<string>): Study[] {
  const keep = stored.filter((y) => !blocked.has(y.id) && !DEAD_TITLE.test(y.title) && !GENERIC_BOOK.test(y.title) && !(y.kind === "textbook" && y.x && !y.r && !y.s));
  if (stored.some((y) => y.curated)) return keep;
  const bks = code ? BOOKS[code] ?? [] : [];
  const decks = OWN_DECKS.filter((o) => o.module === code && OWN_KEY[o.topic]?.test(lessonTitle));
  const title = titles[i];
  // A deck or textbook topic that names no section is spread over the lesson's sections in turn, so one section is not left carrying them all.
  const spread = () => { let k = 0; return (re: RegExp) => { if (!re.test(lessonTitle) || titles.some((t) => re.test(t))) return false; return i === Math.min(k++, titles.length - 1); }; };
  const orphan = spread();
  const orphanP = spread();
  const text = (y: Study) => `${y.title} ${y.note ?? ""}`;
  const best = (y: Study) => { let b = 0, bs = 0; titles.forEach((t, k) => { const sc = overlap(text(y), t); if (sc > bs) { bs = sc; b = k; } }); return { b, bs }; };
  const mine = decks.filter((o) => { const re = OWN_KEY[o.topic]; return re.test(title) || orphan(re); }).map((o) => ({ id: o.id, title: o.title, kind: "slides", note: `Handwritten notes: ${o.sub}` }))
    .filter((y) => { const { b, bs } = best(y); return bs === 0 ? i === 0 : b === i; });
  const here = keep.filter((y) => y.kind !== "textbook" && !mine.some((m) => m.id === y.id)).filter((y) => { if (y.s === true) return true; const { b, bs } = best(y); return bs > 0 && b === i; });
  const near = (t: string) => { const w = [...stems(t)]; return w.length > 0 && overlap(t, lessonTitle) / w.length >= 0.5; };
  const pages = bks.filter((bk) => !blocked.has(bk.id)).flatMap((bk) => Object.entries(BOOK_WORDS).filter(([t]) => !!BOOK_PAGES[bk.id]?.[t]).filter(([t]) => OWN_KEY[t]?.test(title) || (near(t) && orphanP(OWN_KEY[t] ?? /^$/))).map(([t, w]) => ({ id: bk.id, title: `${t}: ${bk.name}`, kind: "textbook", note: pageText(BOOK_PAGES[bk.id]?.[t]) ? `${pageText(BOOK_PAGES[bk.id]?.[t])} of ${bk.name}` : `Textbook pages from ${bk.name}`, x: w.join(","), n: bk.name, r: BOOK_PAGES[bk.id]?.[t]?.join("-") })));
  // ANA 203: spread the lesson's textbook pages over its sections, so each stretch of the map has pages to read.
  const hx = code === "ANA 203" ? (HISTO_EXTRACTS[lessonTitle] ?? []).map(([b, label, a, z, w]) => ({ id: HISTO_BOOKS[b].id, title: label, kind: "textbook", note: `${pageText([a, z])} of ${HISTO_BOOKS[b].name}`, x: w, n: HISTO_BOOKS[b].name, r: `${a}-${z}` })).filter((_, xi, all) => Math.min(xi, titles.length - 1) === i && all.length > 0) : [];
  const pages2 = code === "ANA 203" ? hx : pages;
  const books = keep.filter((y) => y.kind === "textbook" && (y.s === true || (best(y).bs > 0 && best(y).b === i)));
  return [...mine, ...here, ...pages2, ...books];
}

type Vid = { id: string; title: string; channel?: string };
/**
 * Videos for one lesson, spread over its sections so none is crowded while another has none.
 * A video stays where it was put while that section has room; the overflow goes to the section whose title fits it best, then to the lightest one.
 */
export function spreadVideos<T extends { title: string; videos: Vid[] }>(sections: T[]): T[] {
  const s = sections.length; if (s < 2) return sections;
  const seen = new Set<string>(); const all: { v: Vid; from: number }[] = [];
  sections.forEach((x, k) => { for (const v of x.videos) if (!seen.has(v.id)) { seen.add(v.id); all.push({ v, from: k }); } });
  const cap = Math.max(2, Math.ceil(all.length / s));
  const load = new Array(s).fill(0) as number[]; const out: Vid[][] = sections.map(() => []);
  const over: { v: Vid; from: number }[] = [];
  for (const a of all) { if (load[a.from] < cap) { out[a.from].push(a.v); load[a.from]++; } else over.push(a); }
  for (const a of over) {
    let b = -1, bs = -1;
    sections.forEach((x, k) => { if (load[k] >= cap) return; const sc = overlap(a.v.title, x.title) * 10 - load[k]; if (sc > bs) { bs = sc; b = k; } });
    if (b < 0) b = load.indexOf(Math.min(...load));
    out[b].push(a.v); load[b]++;
  }
  return sections.map((x, k) => ({ ...x, videos: out[k] }));
}
