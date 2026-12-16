export function ProgressBar({ value, max = 100, label }: { value: number; max?: number; label: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="h-4 rounded-full bg-line overflow-hidden">
      <div className="h-full rounded-full bg-gold transition-all relative" style={{ width: `${pct}%` }}><span className="absolute inset-x-2 top-1 h-1 rounded-full bg-white/40" /></div>
    </div>
  );
}
export function Stat({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <div className="card text-center">
      <div className="text-2xl font-black">{value}</div>
      <div className="text-xs font-extrabold text-muted uppercase tracking-wide">{label}</div>
      {hint && <div className="text-xs text-muted mt-1">{hint}</div>}
    </div>
  );
}
export function Notice({ kind = "info", children }: { kind?: "info" | "ok" | "bad"; children: React.ReactNode }) {
  const c = kind === "ok" ? "bg-ok-soft text-ok-dark" : kind === "bad" ? "bg-bad-soft text-bad-dark" : "bg-gold-soft text-gold-deep";
  return <div role={kind === "bad" ? "alert" : "status"} className={`rounded-2xl px-4 py-3 text-sm font-bold ${c}`}>{children}</div>;
}
export function Md({ text }: { text: string }) {
  // Minimal, safe markdown: headings, bullets, quotes, bold. No raw HTML is ever rendered.
  const inline = (s: string) => s.split(/(\*\*[^*]+\*\*)/g).map((p, i) => (p.startsWith("**") ? <strong key={i}>{p.slice(2, -2)}</strong> : p));
  const out: React.ReactNode[] = []; let list: string[] = [];
  const flush = () => { if (list.length) { out.push(<ul key={out.length}>{list.map((l, i) => <li key={i}>{inline(l)}</li>)}</ul>); list = []; } };
  text.split("\n").forEach((line) => {
    if (line.startsWith("- ")) return void list.push(line.slice(2));
    flush();
    if (line.startsWith("## ")) out.push(<h2 key={out.length}>{line.slice(3)}</h2>);
    else if (line.startsWith("> ")) out.push(<blockquote key={out.length}>{inline(line.slice(2))}</blockquote>);
    else if (line.trim()) out.push(<p key={out.length}>{inline(line)}</p>);
  });
  flush();
  return <div className="prose-lesson">{out}</div>;
}
