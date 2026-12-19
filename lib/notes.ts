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
    const t = el.tagName.toLowerCase(); return t === "br" ? "<br>" : `<${t}>${inner}</${t}>`;
  };
  return Array.from(doc.body.childNodes).map(walk).join("");
}
export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export const NOTE_COLORS: Record<string, { bg: string; edge: string }> = {
  blue: { bg: "#DDEEFF", edge: "#1CB0F6" }, green: { bg: "#DDF7CB", edge: "#58CC02" }, orange: { bg: "#FFE7C7", edge: "#FF9600" },
  purple: { bg: "#EADDFF", edge: "#8B5CF6" }, pink: { bg: "#FFD9EC", edge: "#EC4899" }, yellow: { bg: "#FFF3B0", edge: "#E6B800" },
};
