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
export function studyFor(code: string | undefined, lessonTitle: string, titles: string[], i: number, stored: Study[], blocked: Set<string>): Study[] {
  const keep = stored.filter((y) => !blocked.has(y.id) && !DEAD_TITLE.test(y.title) && !GENERIC_BOOK.test(y.title) && !(y.kind === "textbook" && y.x && !y.r));
  if (stored.some((y) => y.curated)) return keep;
  const bks = code ? BOOKS[code] ?? [] : [];
  const decks = OWN_DECKS.filter((o) => o.module === code && OWN_KEY[o.topic]?.test(lessonTitle));
  const title = titles[i];
  const orphan = (re: RegExp) => i === 0 && re.test(lessonTitle) && !titles.some((t) => re.test(t));
  const text = (y: Study) => `${y.title} ${y.note ?? ""}`;
  const best = (y: Study) => { let b = 0, bs = 0; titles.forEach((t, k) => { const sc = overlap(text(y), t); if (sc > bs) { bs = sc; b = k; } }); return { b, bs }; };
  const mine = decks.filter((o) => { const re = OWN_KEY[o.topic]; return re.test(title) || orphan(re); }).map((o) => ({ id: o.id, title: o.title, kind: "slides", note: `Handwritten notes: ${o.sub}` }))
    .filter((y) => { const { b, bs } = best(y); return bs === 0 ? i === 0 : b === i; });
  const here = keep.filter((y) => y.kind !== "textbook" && !mine.some((m) => m.id === y.id)).filter((y) => { const { b, bs } = best(y); return bs > 0 && b === i; });
  const near = (t: string) => { const w = [...stems(t)]; return w.length > 0 && overlap(t, lessonTitle) / w.length >= 0.5; };
  const pages = bks.filter((bk) => !blocked.has(bk.id)).flatMap((bk) => Object.entries(BOOK_WORDS).filter(([t]) => !!BOOK_PAGES[bk.id]?.[t]).filter(([t]) => OWN_KEY[t]?.test(title) || (near(t) && orphan(OWN_KEY[t] ?? /^$/))).map(([t, w]) => ({ id: bk.id, title: `${t}: ${bk.name}`, kind: "textbook", note: pageText(BOOK_PAGES[bk.id]?.[t]) ? `${pageText(BOOK_PAGES[bk.id]?.[t])} of ${bk.name}` : `Textbook pages from ${bk.name}`, x: w.join(","), n: bk.name, r: BOOK_PAGES[bk.id]?.[t]?.join("-") })));
  // ANA 203: spread the lesson's textbook pages over its sections, so each stretch of the map has pages to read.
  const hx = code === "ANA 203" ? (HISTO_EXTRACTS[lessonTitle] ?? []).map(([b, label, a, z, w]) => ({ id: HISTO_BOOKS[b].id, title: label, kind: "textbook", note: `${pageText([a, z])} of ${HISTO_BOOKS[b].name}`, x: w, n: HISTO_BOOKS[b].name, r: `${a}-${z}` })).filter((_, xi, all) => Math.min(xi, titles.length - 1) === i && all.length > 0) : [];
  const pages2 = code === "ANA 203" ? hx : pages;
  const books = keep.filter((y) => y.kind === "textbook" && best(y).bs > 0 && best(y).b === i);
  return [...mine, ...here, ...pages2, ...books];
}
