import { freeShelf } from "@/lib/freeBooks";
import { textbooksHidden } from "@/lib/textbookLock";
import Link from "next/link";
import { STUDY_PLAN } from "@/lib/studyPlan";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { freeNote } from "@/lib/freeNotes";
import { FreeLibrary, type FreeData } from "@/components/FreeLibrary";
import { LibraryView, type LibItem } from "@/components/LibraryView";
import type { DiagramGroup } from "@/components/DiagramDeck";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import path from "node:path";
import { blockedIds } from "@/lib/driveProbe";
import { OWN_DECKS, OWN_KEY, BOOKS, BOOK_WORDS, BOOK_PAGES, BOOK_SEARCH, HISTO_BOOKS, HISTO_EXTRACTS, HISTO_COVER, INTRO_EXTRACTS, pageText, DEAD_TITLE } from "@/lib/ownSlides";

export const metadata = { title: "Library" };
type Slide = { id: string; title: string; kind?: "slides" | "textbook"; note?: string; page?: number };
type Vid = { id: string; title: string; channel?: string };

// Real illustrations for lessons that have no picture of their own (the library otherwise shows a plain coloured tile).
const LESSON_ART_BASE: Record<string, string> = {"Body fluid compartments":"/art/bf.jpg","Clinical Level: Body fluids, plasma and red cells":"/art/bf.jpg","Anaemia and sickle cell disease":"/art/ane.jpg","Introduction to physiology and body fluids":"/art/bf.jpg","Electrolytes of the body fluids":"/art/bf.jpg","Measurement of body fluid volumes":"/art/bf.jpg","Osmolarity, osmolality and shifts of body fluid":"/art/bf.jpg","Clinical Level: Body fluids and homeostasis":"/art/bf.jpg","Homeostasis and control systems":"/art/org.jpg","Homeostasis in action: temperature, glucose, pH and pressure":"/art/org.jpg","The cell membrane":"/art/pas.jpg","Membrane lipids, proteins and permeability":"/art/car.jpg","Membrane receptors and second messengers":"/art/car.jpg","Passive transport: diffusion, osmosis and facilitated diffusion":"/art/pas.jpg","Osmosis, tonicity and intravenous fluids":"/art/pas.jpg","Carrier kinetics and the major membrane transporters":"/art/car.jpg","Active transport and the sodium pump":"/art/act.jpg","Clinical Level: The cell membrane and transport":"/art/act.jpg","Introduction to human genetics":"/art/gen.jpg","DNA structure, replication and repair":"/art/bio.jpg","Mendelian genetics and patterns of inheritance":"/art/gen.jpg","Biotechnology and the human genome":"/art/bio.jpg","Apoptosis, necrosis and cell ageing":"/art/apo.jpg","The cell cycle, mitosis and meiosis":"/art/cd.jpg","Clinical Level: Genetics and the cell cycle":"/art/gen.jpg","Organisation of the autonomic nervous system":"/art/ans.jpg","Autonomic neurotransmitter synthesis, release and removal":"/art/nt.jpg","The sympathetic division":"/art/ans.jpg","Autonomic control of the eye, heart and blood vessels":"/art/bp.jpg","The parasympathetic division":"/art/ans.jpg","Autonomic disorders and function tests":"/art/ans.jpg","Autonomic receptors and drugs":"/art/nt.jpg","Clinical Level: The autonomic nervous system":"/art/nt.jpg","Neurotransmitters and neuromodulators":"/art/nt.jpg","The heart: structure and two pumps":"/art/co.jpg","Cardiac muscle contraction and energetics":"/art/co.jpg","Electrical properties of the heart":"/art/ecg.jpg","Conduction system and nervous control of the heart":"/art/nt.jpg","The electrocardiogram (ECG)":"/art/ecg.jpg","Cardiac arrhythmias":"/art/ecg.jpg","The cardiac cycle and heart sounds":"/art/cyc.jpg","Cardiac output":"/art/co.jpg","Blood vessels, smooth muscle and endothelium":"/art/bp.jpg","Haemodynamics: flow, pressure and resistance":"/art/co.jpg","Arterial blood pressure and its control":"/art/bp.jpg","The venous system and venous return":"/art/bp.jpg","Capillary exchange and organ blood flow":"/art/bp.jpg","Coronary and cerebral circulation":"/art/co.jpg","Cardiovascular responses to exercise and posture":"/art/ans.jpg","Haemorrhage, circulatory shock and heart failure":"/art/bp.jpg"};
const LESSON_ART_201: Record<string, string> = {"Introduction to physiology and body fluids": "/art/p201-10.jpg", "Electrolytes of the body fluids": "/art/p201-12.jpg", "Measurement of body fluid volumes": "/art/p201-15.jpg", "Osmolarity, osmolality and shifts of body fluid": "/art/p201-17.jpg", "Homeostasis and control systems": "/art/p201-20.jpg", "Acid-base balance and buffers": "/art/p201-22.jpg", "Homeostasis in action: temperature, glucose, pH and pressure": "/art/p201-25.jpg", "Clinical Level: Body fluids and homeostasis": "/art/p201-27.jpg", "The cell membrane": "/art/p201-30.jpg", "Membrane lipids, proteins and permeability": "/art/p201-33.jpg", "Membrane receptors and second messengers": "/art/p201-35.jpg", "Cell organelles and the cytoskeleton": "/art/p201-40.jpg", "Cell junctions and cell communication": "/art/p201-45.jpg", "Gene expression and protein synthesis": "/art/p201-47.jpg", "Passive transport: diffusion, osmosis and facilitated diffusion": "/art/p201-50.jpg", "Osmosis, tonicity and intravenous fluids": "/art/p201-52.jpg", "Carrier kinetics and the major membrane transporters": "/art/p201-55.jpg", "Active transport and the sodium pump": "/art/p201-60.jpg", "Mitochondria, ATP and cellular energy": "/art/p201-62.jpg", "Cell volume regulation and ion distribution": "/art/p201-65.jpg", "Clinical Level: The cell membrane and transport": "/art/p201-67.jpg", "Introduction to human genetics": "/art/p201-200.jpg", "DNA structure, replication and repair": "/art/p201-202.jpg", "Mendelian genetics and patterns of inheritance": "/art/p201-205.jpg", "Chromosomes, karyotypes and chromosomal disorders": "/art/p201-207.jpg", "Biotechnology and the human genome": "/art/p201-210.jpg", "Apoptosis, necrosis and cell ageing": "/art/p201-213.jpg", "The cell cycle, mitosis and meiosis": "/art/p201-215.jpg", "Clinical Level: Genetics and the cell cycle": "/art/p201-216.jpg"};
const LESSON_ART_201B: Record<string, string> = {"The neuron and nerve fibres": "/art/p201b-70.jpg", "Axonal transport, neurotrophins and metabolism of nerve": "/art/p201b-75.jpg", "Sensory receptors and transduction": "/art/p201b-77.jpg", "Excitability and the resting membrane potential": "/art/p201b-80.jpg", "Ion channels": "/art/p201b-85.jpg", "The action potential and nerve conduction": "/art/p201b-90.jpg", "Properties of nerve fibres": "/art/p201b-95.jpg", "Action potentials in cardiac and smooth muscle": "/art/p201b-97.jpg", "Nerve injury, degeneration and regeneration": "/art/p201b-100.jpg", "Clinical Level: Nerve and the action potential": "/art/p201b-101.jpg", "Neurotransmitters and neuromodulators": "/art/p201b-105.jpg", "Properties of synaptic transmission and plasticity": "/art/p201b-107.jpg", "Synapses and the neuromuscular junction": "/art/p201b-110.jpg", "Neuromuscular blockers and disorders of the junction": "/art/p201b-115.jpg", "Clinical Level: Synapses and the neuromuscular junction": "/art/p201b-116.jpg", "Skeletal muscle: classification and structure": "/art/p201b-120.jpg", "Muscle energetics and metabolism": "/art/p201b-125.jpg", "Skeletal muscle contraction": "/art/p201b-130.jpg", "Mechanics of muscle contraction and motor units": "/art/p201b-135.jpg", "Muscle fatigue and cardiac muscle": "/art/p201b-137.jpg", "Smooth muscle": "/art/p201b-140.jpg", "Muscle spindle, Golgi tendon organ and stretch reflex": "/art/p201b-145.jpg", "Nerve conduction studies, EMG and muscle disorders": "/art/p201b-150.jpg", "Reflexes and the reflex arc": "/art/p201b-155.jpg", "Clinical Level: Muscle, reflexes and EMG": "/art/p201b-156.jpg", "Organisation of the autonomic nervous system": "/art/p201b-160.jpg", "Autonomic neurotransmitter synthesis, release and removal": "/art/p201b-165.jpg", "The sympathetic division": "/art/p201b-170.jpg", "Autonomic control of the eye, heart and blood vessels": "/art/p201b-175.jpg", "The parasympathetic division": "/art/p201b-180.jpg", "Autonomic disorders and function tests": "/art/p201b-185.jpg", "Autonomic receptors and drugs": "/art/p201b-190.jpg", "Clinical Level: The autonomic nervous system": "/art/p201b-191.jpg"};
const LESSON_ART_NEW: Record<string, string> = {"Valvular heart disease and murmurs":"/art/cyc.jpg","Ventricular function: the Frank-Starling law and pressure-volume loops":"/art/co.jpg","Baroreceptors and short-term control of blood pressure":"/art/bp.jpg","The renin-angiotensin-aldosterone system and long-term pressure control":"/art/bp.jpg","Measuring blood pressure, hypertension and hypotension":"/art/bp.jpg","Central venous pressure and the jugular venous pulse":"/art/cyc.jpg","Starling forces, oedema and lymph flow":"/art/bp.jpg","Local control of blood flow":"/art/bp.jpg","Ischaemic heart disease and myocardial infarction":"/art/ecg.jpg","Foetal circulation and congenital heart shunts":"/art/co.jpg","Thalassaemia and other haemoglobin disorders":"/art/ane.jpg","Leukaemias, lymphomas and bone marrow failure":"/art/ane.jpg","Laboratory tests of haemostasis and anticoagulant drugs":"/art/ane.jpg","Haemolytic disease of the newborn and Rhesus prophylaxis":"/art/ane.jpg"};
const LESSON_ART: Record<string, string> = { ...LESSON_ART_NEW, ...LESSON_ART_BASE, ...LESSON_ART_201, ...LESSON_ART_201B };
const PHS_BOOKS: { id: string; name: string; cov?: string }[] = [
  { id: "1CyBtTGfPA-uD5p82T3owYNBjksrNyNZq", name: "Guyton and Hall: Textbook of Medical Physiology", cov: "/books/guyton.jpg" },
  { id: "12BoI8SiMufQ8hT83zN2PKcYLsPfKi9IY", name: "Costanzo: Physiology", cov: "/covers/12BoI8SiMufQ8hT83zN2PKcYLsPfKi9IY.jpg" },
  { id: "1Zi0wjQ9zP3FwNaYxRnMaJBzbAJPgol-Y", name: "Sofola: Physiology" },
  { id: "1EpXHg7AtD5bebg6mQkRXUfT5LLBqnxnB", name: "Essentials of Physiology", cov: "/books/essentials.jpg" },
  { id: "1NhmwuWVxfw1npQM64Vm1-kkpSgQtvEHF", name: "Medical Physiology" },
  { id: "1RvQ_UzisYThhmhJGtajAi9wOCoC1409u", name: "Pocket Companion to Guyton and Hall" },
  { id: "1acPmwz7xj1ZYQ3inHnBzyPXXFlwHKi1P", name: "Ganong's Review of Medical Physiology" },
];

export default async function ModuleLibrary({ params }: { params: Promise<{ code: string }> }) {
  const code = decodeURIComponent((await params).code);
  const { sb, user } = await requireUser();
  const { data: mod } = await sb.from("modules").select("id,code,title").eq("code", code).maybeSingle();
  if (!mod) notFound();
  const noBooks = await textbooksHidden(sb);
  if ((await sb.rpc("has_access")).data === false) {
    const { data: free } = await sb.rpc("free_library", { p_code: code });
    return <FreeLibrary code={code} title={mod.title as string} data={free as FreeData | null} books={noBooks ? 0 : (BOOKS[code] ?? []).length} booksLocked={noBooks} note={freeNote(code)} />;
  }
  const { data: lessons } = await sb.from("lessons").select("id,title,position,thumb").eq("module_id", mod.id).eq("status", "published").order("position");
  const ids = (lessons ?? []).map((l) => l.id as string);
  const [{ data: secs }, { data: extra }] = await Promise.all([
    sb.from("lesson_sections").select("lesson_id,position,title,slides,videos").in("lesson_id", ids).order("position"),
    sb.from("library_items").select("kind,drive_id,title,topic,sort,keywords,blurb,channel").eq("module_code", code),
  ]);
  const les = new Map((lessons ?? []).map((l) => [l.id as string, l]));
  const drawn = (t?: string | null) => !!t && /^(e|p|fc)-/.test(t); // hand-drawn line pictures are not used as previews
  const cover = (lessons ?? []).find((l) => l.thumb && !drawn(l.thumb as string))?.thumb as string | undefined;
  const thumbed = (lessons ?? []).filter((l) => l.thumb && !drawn(l.thumb as string));
  // A topic with no lesson of its own still gets its own picture: a lesson that shares its words, else a steady pick, so no two tiles look alike.
  const fb = (t?: string | null, seed?: string) => {
    const hc = code === "ANA 203" && seed ? HISTO_COVER[seed] : undefined;
    if (hc) return `/hist/${hc}.jpg`;
    if (t && !drawn(t) && !/^mod-/.test(t)) return `/media/${t}`;
    // No real picture for this lesson: use its illustration if there is one, else the library draws a coloured tile with the topic as a watermark.
    return (seed && LESSON_ART[seed]) || "";
  };
  const map = new Map<string, LibItem>();
  const upsert = (it: LibItem) => { const ex = map.get(it.key); if (!ex) { map.set(it.key, it); return it; } if (!ex.where.includes(it.where)) ex.where += (ex.where ? "; " : "") + it.where; return ex; };
  for (const s of secs ?? []) {
    const l = les.get(s.lesson_id as string); if (!l) continue;
    for (const x of (s.slides as Slide[]) ?? []) {
      const kind = x.kind === "textbook" ? "textbook" : "slides";
      const it = upsert({ key: `${kind}-${x.id}`, kind, title: x.title, id: x.id, topic: l.title as string, sort: l.position as number, where: l.title as string, fallback: fb(l.thumb as string | null, l.title as string) });
      if (kind === "textbook" && x.page) { it.pages = [...(it.pages ?? []), { label: l.title as string, page: x.page }]; it.topic = "Textbooks"; it.sort = 0; }
    }
    for (const v of (s.videos as Vid[]) ?? []) upsert({ key: `video-${v.id}`, kind: "video", title: v.title, id: v.id, topic: l.title as string, sort: l.position as number, where: l.title as string, channel: v.channel, fallback: fb(l.thumb as string | null, l.title as string) });
  }
  const KEY = OWN_KEY;
  // Match a slide to the lesson it is about by its words, so it never lands under an unrelated lesson.
  const byWords = (title: string) => { for (const re of Object.values(KEY)) if (re.test(title)) { const l = (lessons ?? []).find((x) => re.test(x.title as string) && (!/bone/i.test(x.title as string) || re.source.includes("bone") || /clavicle|scapula|humer/.test(re.source))); if (l) return l; } return undefined; };
  for (const e of extra ?? []) {
    const k = `${e.kind}-${e.drive_id}`;
    if (e.kind === "textbook" && /^Harper: .*(newer|older) edition$/i.test(e.title as string)) continue; // duplicate Harper entries are hidden
    if (e.kind === "textbook") { const it = upsert({ key: k, kind: "textbook", title: e.title as string, id: e.drive_id as string, topic: "Textbooks", sort: 0, where: "", blurb: e.blurb as string, fallback: fb(null) }); it.blurb = it.blurb ?? (e.blurb as string); it.title = e.title as string; it.sort = e.sort as number; }
    else if (e.kind === "video") {
      if (map.has(k)) continue;
      // Anatomy: file each extra video under the lesson it belongs to, so a topic is never split in two.
      const sort = e.sort as number;
      const home = code.startsWith("ANA 201") && sort < 2000 ? (byWords(`${e.title}`) ?? [...(lessons ?? [])].filter((l) => (l.position as number) <= sort).pop()) : undefined;
      map.set(k, { key: `video-${e.drive_id}`, kind: "video", title: e.title as string, id: e.drive_id as string, topic: home ? (home.title as string) : (e.topic as string), sort: home ? (home.position as number) : sort, where: "", channel: (e.channel as string) ?? undefined, fallback: fb(home ? (home.thumb as string | null) : null, home ? (home.title as string) : (e.topic as string)) });
    }
    else if (!map.has(k)) {
      const sort = e.sort as number;
      // A slide goes under a lesson only when its words match that lesson; otherwise it keeps its own topic.
      const home = code.startsWith("ANA 201") && sort < 2000 ? (byWords(`${e.title}`) ?? [...(lessons ?? [])].filter((l) => (l.position as number) <= sort).pop()) : undefined;
      map.set(k, { key: k, kind: "slides", title: e.title as string, id: e.drive_id as string, topic: home ? (home.title as string) : (e.topic as string), sort: home ? (home.position as number) + 0.5 : sort, where: e.keywords as string, fallback: fb(home ? (home.thumb as string | null) : null, home ? (home.title as string) : (e.topic as string)) });
    }
  }
  // Own decks sit under the lesson they match, so reading order and colours stay as the lessons define them.
  let oi = 0;
  for (const o of OWN_DECKS) if (o.module === code) {
    const re = KEY[o.topic]; const home = re ? [...(lessons ?? [])].find((l) => re.test(l.title as string) && (!/bone/i.test(l.title as string) || /bone|clavicle|scapula|humer/.test(re.source))) : undefined;
    map.set(`slides-${o.id}`, { key: `slides-${o.id}`, kind: "slides", title: o.title, id: o.id, topic: home ? (home.title as string) : o.topic, sort: home ? (home.position as number) + 0.7 + (oi++) * 0.001 : o.sort, where: "", blurb: o.sub, fallback: fb(home ? (home.thumb as string | null) : null, home ? (home.title as string) : o.topic) });
  }
  // Textbook pages on each topic, found by searching the class textbook, shown beside the slides.
  const bkCount = new Map<string, number>();
  for (const [bi, bk] of (BOOKS[code] ?? []).entries()) for (const [topic, words] of Object.entries(BOOK_WORDS)) {
    const re = OWN_KEY[topic]; const home = re ? [...(lessons ?? [])].find((l) => re.test(l.title as string) && (!/bone/i.test(l.title as string) || /bone|clavicle|scapula|humer/.test(re.source))) : undefined;
    if (code === "ANA 203" || !home || (!BOOK_PAGES[bk.id]?.[topic] && !BOOK_SEARCH[bk.id]?.includes(topic))) continue;
    { const n = bkCount.get(home.id as string) ?? 0; if (n >= 2) continue; bkCount.set(home.id as string, n + 1); }
    map.set(`slides-bk-${bi}-${topic}`, { key: `slides-bk-${bi}-${topic}`, kind: "slides", title: `${topic}: ${bk.name}`, id: bk.id, topic: home.title as string, sort: (home.position as number) + 0.9 + bi * 0.01, where: "", blurb: pageText(BOOK_PAGES[bk.id]?.[topic]) ? `${pageText(BOOK_PAGES[bk.id]?.[topic])} of ${bk.name}` : `Textbook pages from ${bk.name}`, x: words.join(","), n: bk.name, r: BOOK_PAGES[bk.id]?.[topic]?.join("-") });
  }
  // PHS 201a/b and 203: every lesson gets pages from each physiology textbook, found by searching the book for the lesson's own words.
  if (code === "PHS 201a" || code === "PHS 201b" || code === "PHS 203" || code === "PHS 205") {
    const STOP = new Set(["and", "the", "of", "in", "to", "for", "with", "from", "its", "their", "how", "what", "that", "this", "into", "level", "final", "boss", "clinical", "start", "here"]);
    for (const l of lessons ?? []) {
      const t = l.title as string; if (/^final boss/i.test(t)) continue;
      const ws = [...new Set(t.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 3 && !STOP.has(w)))].slice(0, 3);
      if (!ws.length) continue;
      for (const [bi, bk] of PHS_BOOKS.slice(0, 2).entries()) {
        const key = `slides-phs-${bi}-${l.id}`;
        map.set(key, { key, kind: "slides", title: `${t}: ${bk.name}`, id: bk.id, topic: t, sort: (l.position as number) + 0.9 + bi * 0.01, where: "", blurb: `Textbook pages on ${t.toLowerCase()} from ${bk.name}`, x: ws.join(","), n: bk.name, fallback: "", art: fb(l.thumb as string | null, l.title as string) });
      }
    }
  }
  // Biochemistry: every lesson gets pages from three of the class textbooks, found by searching each book for the lesson's own words.
  if (/^BCH 20[1359]$/.test(code)) {
    const STOP = new Set(["and", "the", "of", "in", "to", "for", "with", "from", "its", "their", "how", "what", "that", "this", "into", "level", "final", "boss", "clinical", "start", "here", "introduction", "overview", "first"]);
    const BCH_BOOKS = [
      { id: "16W8jLlXcwR2Qk4_VTjd2SmrVb_oq4mT3", name: "Harper: Illustrated Biochemistry, 31st edition" },
      { id: "1YQR6clKM7gPUYhwyKi7BehYdgHXPblfG", name: "Lehninger: Principles of Biochemistry" },
      { id: "1zK1KDgBpTOadC9HayTTmUzDrnBxa9oXt", name: "Lippincott Illustrated Reviews: Biochemistry (Richard Harvey)" },
    ];
    for (const l of lessons ?? []) {
      const t = l.title as string; if (/^(final boss|clinical level)/i.test(t)) continue;
      const ws = [...new Set(t.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 3 && !STOP.has(w)))].slice(0, 3);
      if (!ws.length) continue;
      for (const [bi, bk] of BCH_BOOKS.slice(0, 2).entries()) {
        const key = `slides-bchx-${bi}-${l.id}`;
        map.set(key, { key, kind: "slides", title: `${t}: ${bk.name}`, id: bk.id, topic: t, sort: (l.position as number) + 0.9 + bi * 0.01, where: "", blurb: `Textbook pages on ${t.toLowerCase()} from ${bk.name}`, x: ws.join(","), n: bk.name, fallback: "", art: fb(l.thumb as string | null, l.title as string) });
      }
    }
  }
  // ANA 201a: the Introduction lesson also gets textbook pages that open at the right page.
  if (code === "ANA 201a") { const il = (lessons ?? []).find((l) => /^start here/i.test(l.title as string)); const bk = BOOKS[code]?.find((b) => BOOK_PAGES[b.id]?.["Introduction to the upper limb"]);
    if (il && bk) for (const [xi, [, label, a, z, w]] of INTRO_EXTRACTS.entries()) { const key = `slides-ix-${xi}`; map.set(key, { key, kind: "slides", title: label, id: bk.id, topic: il.title as string, sort: (il.position as number) + 0.9 + xi * 0.01, where: "", blurb: `${pageText([a, z])} of ${bk.name}`, x: w, n: bk.name, r: `${a}-${z}`, fallback: fb(il.thumb as string | null, il.title as string) }); } }
  // ANA 203: every lesson gets textbook pages that open straight at the right page.
  if (code === "ANA 203") for (const l of lessons ?? []) for (const [xi, [b, label, a, z, w]] of (HISTO_EXTRACTS[l.title as string] ?? []).entries()) {
    const bk = HISTO_BOOKS[b]; const key = `slides-hx-${l.id}-${xi}`;
    map.set(key, { key, kind: "slides", title: label, id: bk.id, topic: l.title as string, sort: (l.position as number) + 0.9 + xi * 0.01, where: "", blurb: `${pageText([a, z])} of ${bk.name}`, x: w, n: bk.name, r: `${a}-${z}`, fallback: fb(l.thumb as string | null, l.title as string) });
  }
  for (const [k, v] of [...map]) if (DEAD_TITLE.test(v.title)) map.delete(k);
  // Anything a learner could not open is left out.
  const blocked = await blockedIds([...map.values()].filter((i) => i.kind !== "video" && !i.id.startsWith("own-")).map((i) => i.id));
  for (const [k, v] of [...map]) if (v.kind !== "video" && !v.id.startsWith("own-") && blocked.has(v.id)) map.delete(k);
  const NO_COVER = new Set(["sc-54a4d092f3bf4e775c47","sc-838ab55cbb06e9dc8a08","sc-f2abb1e1eae25162150d","sc-6309949fff3cdbbcb85e","sc-b1d6558710c34d11d71a","sc-f9deb3011d22e5abf50f","sc-682ba5cd210de17ab11a","sc-3b7109328876b387db5e","sc-38c2476946dc80cb6c7b","sc-b25d0c3df35bb62a29e2","sc-52b7e99a496208b457c8","sc-dcfa2768624bbbea91da","sc-479453a37861ed7d4715"]);
  const covOf = (id: string) => { if (id.startsWith("own-")) return `/api/thumb/${id}`; const n = `sc-${createHash("md5").update(id).digest("hex").slice(0, 20)}`; if (NO_COVER.has(n)) return undefined; return ((process.env.XS_COVERS ?? "").split(",").includes(n) || existsSync(path.join(process.cwd(), "private-assets", "lessons", `${n}.webp`))) ? `/media/${n}` : undefined; };
  const rawItems = [...map.values()].map((i) => i.kind === "slides" ? { ...i, cov: covOf(i.id) } : i).map((i) => i.kind === "textbook" ? { ...i, topic: "Textbooks", pages: i.pages?.sort((a, b) => a.page - b.page) } : i);
  // Map order: a topic named like a lesson takes that lesson's place in the map, whatever number its file was stored with; past questions and revision always come last, on their own.
  const lessonByName = new Map((lessons ?? []).map((l) => [(l.title as string).toLowerCase(), l]));
  // A lesson with one of the coloured topic tiles shows that tile on its slides and cards too, so previews match the map.
  const tileOf = (topic: string) => { const t = (lessons ?? []).find((x) => (x.title as string).toLowerCase() === topic.toLowerCase())?.thumb as string | undefined; return t && /^bt-/.test(t) ? `/media/${t}` : undefined; };
  const items = rawItems.map((i0) => {
    // Slide and written slide previews of a topic are the topic's 3D picture. Books and videos keep their own covers.
    // Extra topics that are not lessons (introductions, revision) borrow the picture of the lesson nearest to them.
    const near = () => { const t = (lessons ?? []).filter((x) => /^bt-/.test((x.thumb as string) ?? "")).sort((x, y) => Math.abs((x.position as number) - i0.sort) - Math.abs((y.position as number) - i0.sort))[0]?.thumb; return t ? `/media/${t}` : undefined; };
    // Videos keep their own YouTube picture, so the video and channel are recognised at once.
    // In the list, slides and written notes show their own first page; the topic picture is kept for the topic's heading.
    const tile = i0.kind === "video" ? undefined : tileOf(i0.topic) ?? near();
    const i = tile ? { ...i0, tile } : i0;
    if (i.kind === "textbook") return i;
    if (i.sort >= 2000 && i.sort < 2700) return { ...i, topic: "Past questions and revision" };
    // Capitals are ignored: "Clinical level" written notes belong to the "Clinical Level" lesson on the map.
    const l = lessonByName.get(i.topic.toLowerCase());
    if (!l) return i;
    const p = l.position as number;
    return { ...i, topic: l.title as string, sort: Math.abs(i.sort - p) > 1 ? p + (i.sort - Math.floor(i.sort)) : i.sort };
  });
  const { data: dc } = await sb.from("diagram_cards").select("id,lesson_id,position,title,labeled,unlabeled").in("lesson_id", ids).order("position");
  const { data: fc } = await sb.rpc("flash_counts", { p_modules: [code] });
  const fcm = new Map(((fc as { lesson_id: string; with_img: number; no_img: number }[] | null) ?? []).map((r) => [r.lesson_id, r]));
  const { data: fci } = await sb.from("flashcards").select("lesson_id,image").in("lesson_id", ids).like("image", "fc-%");
  const realImg = new Map<string, string>(); for (const r of fci ?? []) if (!realImg.has(r.lesson_id as string)) realImg.set(r.lesson_id as string, r.image as string);
  const diagrams: DiagramGroup[] = [];
  // Anatomy card covers are the front page of the lesson's own hand-written deck, never the plain text title page.
  const deckCover = (title: string) => { if (!code.startsWith("ANA")) return undefined; const d = rawItems.find((x) => x.kind === "slides" && !x.x && x.topic === title && x.id.startsWith("own-") && !x.id.startsWith("own-auto-")); return d ? `/api/thumb/${d.id}` : undefined; };
  for (const l of lessons ?? []) {
    const cards = (dc ?? []).filter((c) => c.lesson_id === l.id).map((c) => ({ id: c.id as string, title: c.title as string, labeled: c.labeled as string, unlabeled: c.unlabeled as string }));
    const f = fcm.get(l.id as string);
    if (cards.length || f) diagrams.push({ lesson: l.title as string, sort: l.position as number, cards, lessonId: l.id as string, img: f?.with_img ?? 0, text: f?.no_img ?? 0, thumb: (/^bt-/.test((l.thumb as string) ?? "") ? `/media/${l.thumb}` : deckCover(l.title as string) ?? (code === "ANA 203" && /^(Clinical Level|Final Boss)/.test(l.title as string) && HISTO_COVER[l.title as string] ? `/hist/${HISTO_COVER[l.title as string]}.jpg` : realImg.get(l.id as string) && !drawn(realImg.get(l.id as string)) && !/^mod-/.test(realImg.get(l.id as string) as string) ? `/media/${realImg.get(l.id as string)}` : ((code === "PHS 201a" || code === "PHS 201b") && fb(l.thumb as string | null, l.title as string)) || (items.find((x) => x.kind === "slides" && x.topic === l.title && x.cov && !x.cov.startsWith("/api/thumb/own-auto-"))?.cov ?? (code === "ANA 203" && HISTO_COVER[l.title as string] ? `/hist/${HISTO_COVER[l.title as string]}.jpg` : fb(l.thumb as string | null, l.title as string))))) });
  }
  const { data: pr } = await sb.from("library_progress").select("item_key").eq("user_id", user.id);
  const done = (pr ?? []).map((r) => r.item_key as string);
  return (<>
    {STUDY_PLAN[code] && <Link href={`/plan/${encodeURIComponent(code)}`} className="card mb-3 flex items-center justify-between font-black"><span>Week-by-week study plan</span><span className="text-info">Open ›</span></Link>}
    <LibraryView items={noBooks ? [...items.filter((i) => i.kind !== "textbook" && !i.x), ...freeShelf(code).map((b, n): LibItem => ({ key: `free-${b.id}`, kind: "textbook", title: b.title, id: b.id, topic: "Textbooks", sort: n, where: "", blurb: "Free to read online" }))] : items} code={code} title={mod.title as string} diagrams={diagrams} done={done} />
  </>);
}
