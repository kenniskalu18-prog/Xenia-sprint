import { esc } from "@/lib/notes";
/** Plain, on-device tidy-up of dictated speech: headings, emphasis, key points and "do not forget" stickies. No AI service involved. */
export type Spoken = { html: string; stickies: string[] };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const punct = (t: string) => t.replace(/\b(full stop|period)\b/gi, ".").replace(/\bcomma\b/gi, ",").replace(/\bquestion mark\b/gi, "?").replace(/\s+([.,?])/g, "$1");
export function formatSpoken(raw: string, inline = false): Spoken {
  const out: string[] = []; const stickies: string[] = [];
  const parts = punct(raw).replace(/\bnew (line|paragraph)\b/gi, ". ").split(/(?<=[.?!])\s+/).map((x) => x.trim()).filter(Boolean);
  for (let part of parts) {
    part = part.replace(/[.]+$/, "");
    const l = part.toLowerCase(); let m: RegExpMatchArray | null;
    if ((m = l.match(/^(?:new )?(?:heading|title|topic)\b[:,]?\s*(.+)/))) { out.push(`<h3>${esc(cap(part.slice(part.length - m[1].length)))}</h3>`); continue; }
    if ((m = l.match(/^sub ?(?:heading|topic)\b[:,]?\s*(.+)/))) { out.push(`<p><b><u>${esc(cap(part.slice(part.length - m[1].length)))}</u></b></p>`); continue; }
    if ((m = l.match(/^(?:do not forget|don'?t forget|remember(?: that)?|note to self|reminder)\b[:,]?\s*(.*)/)) && m[1]) { stickies.push(cap(part.slice(part.length - m[1].length))); continue; }
    if ((m = l.match(/^(?:important|key point|must know|high yield|very important)\b[:,]?\s*(.+)/))) { out.push(`<p><b><mark>${esc(cap(part.slice(part.length - m[1].length)))}.</mark></b></p>`); continue; }
    if ((m = l.match(/^(?:bullet|next point|point)\b[:,]?\s*(.+)/))) { out.push(`<p>&bull; ${esc(cap(part.slice(part.length - m[1].length)))}.</p>`); continue; }
    let h = esc(cap(part));
    h = h.replace(/\b(is called|are called|known as|defined as|termed)\s+([A-Za-z][\w -]{2,40}?)(?=[,;]|$| which| that| and )/gi, (_a, k, v) => `${k} <b>${v}</b>`);
    if (/^(for example|e\.g\.|such as|in other words)/i.test(part)) h = `<i>${h}</i>`;
    if (/\b(always|never|only|must|all or none)\b/i.test(part)) h = h.replace(/\b(always|never|only|must)\b/i, (w) => `<u>${w}</u>`);
    out.push(inline ? `${h}. ` : `<p>${h}.</p>`);
  }
  return { html: out.join(""), stickies };
}
