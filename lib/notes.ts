const OK_TAGS = new Set(["B", "STRONG", "I", "EM", "U", "MARK", "BR", "P", "DIV", "UL", "OL", "LI", "H3", "BLOCKQUOTE", "SPAN", "SMALL"]);
/** Keeps only simple formatting tags; strips scripts, attributes and everything else. */
export function cleanHtml(html: string): string {
  if (typeof document === "undefined") return "";
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, "text/html");
  const walk = (n: Node): string => {
    if (n.nodeType === 3) return (n.textContent ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    if (n.nodeType !== 1) return "";
    const el = n as Element; const inner = Array.from(el.childNodes).map(walk).join("");
    if (!OK_TAGS.has(el.tagName)) return el.tagName === "SCRIPT" || el.tagName === "STYLE" ? "" : inner;
    if (el.tagName === "SPAN" && el.classList.contains("isn")) {
      const c = (el.getAttribute("data-c") ?? "yellow").replace(/[^a-z]/g, "").slice(0, 10) || "yellow";
      const tx = (el.getAttribute("data-t") ?? "").slice(0, 400).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      const num = (k: string) => { const v = parseFloat(el.getAttribute(k) ?? ""); return Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v * 10) / 10)) : null; };
      const x = num("data-x"), y = num("data-y");
      return `<span class="isn" data-c="${c}" data-t="${tx}"${x !== null && y !== null ? ` data-x="${x}" data-y="${y}"` : ""}>&#8203;</span>`;
    }
    const t = el.tagName.toLowerCase(); return t === "br" ? "<br>" : `<${t}>${inner}</${t}>`;
  };
  return Array.from(doc.body.childNodes).map(walk).join("");
}
export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export const NOTE_COLORS: Record<string, { bg: string; edge: string }> = {
  blue: { bg: "#DDEEFF", edge: "#1CB0F6" }, green: { bg: "#DDF7CB", edge: "#58CC02" }, orange: { bg: "#FFE7C7", edge: "#FF9600" },
  purple: { bg: "#EADDFF", edge: "#8B5CF6" }, pink: { bg: "#FFD9EC", edge: "#EC4899" }, yellow: { bg: "#FFF3B0", edge: "#E6B800" },
};

/** Text of every inline sticky in a page's html, for quizzes and previews. */
export const stickyList = (html: string) => Array.from(html.matchAll(/<span class="isn" data-c="([a-z]*)" data-t="([^"]*)"[^>]*>/g)).map((m) => ({ color: m[1], text: m[2].replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&") }));
export const stickyHtml = (text: string, color = "yellow") => `<span class="isn" data-c="${color}" data-t="${esc(text).replace(/"/g, "&quot;")}" contenteditable="false">&#8203;</span>`;


export type Sticky = { c: string; t: string; x: number; y: number };
/** Splits a page's saved html into its writing and its pasted stickies (each with a place on the page, in percent). */
export function splitStickies(html: string): { text: string; stickies: Sticky[] } {
  if (typeof document === "undefined") return { text: html, stickies: [] };
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, "text/html"); const stickies: Sticky[] = [];
  doc.querySelectorAll("span.isn").forEach((el, i) => {
    const x = parseFloat(el.getAttribute("data-x") ?? ""), y = parseFloat(el.getAttribute("data-y") ?? "");
    stickies.push({ c: el.getAttribute("data-c") ?? "yellow", t: el.getAttribute("data-t") ?? "", x: Number.isFinite(x) ? x : 74, y: Number.isFinite(y) ? y : 3 + (i % 8) * 11 }); el.remove();
  });
  return { text: doc.body.innerHTML, stickies };
}
export const joinStickies = (text: string, list: Sticky[]) => text + list.map((s) => `<span class="isn" data-c="${s.c.replace(/[^a-z]/g, "")}" data-t="${esc(s.t).replace(/"/g, "&quot;")}" data-x="${Math.round(s.x * 10) / 10}" data-y="${Math.round(s.y * 10) / 10}">&#8203;</span>`).join("");
