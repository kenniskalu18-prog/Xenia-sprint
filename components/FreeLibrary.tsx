import Link from "next/link";
import { Padlock } from "@/components/Padlock";
import { BackButton } from "@/components/BackButton";

export type FreeData = { topics: { name: string; items: { kind: "slides" | "video"; id: string | null; title: string | null }[] }[]; books: string[] };

const Locked = ({ label }: { label: string }) => (<Link href="/plans" className="flex min-h-14 items-center gap-3 rounded-2xl border-2 border-line bg-snow px-3 py-2 text-muted" aria-label={`${label}, locked`}>
  <Padlock /><span className="min-w-0 flex-1 text-sm font-black">{label}</span></Link>);

/** The library without a plan: the first slide and first video of the module open; everything else is padlocked and unnamed. */
export function FreeLibrary({ code, title, data, books }: { code: string; title: string; data: FreeData | null; books: string[] }) {
  const back = encodeURIComponent(`/library/${code}`);
  const allBooks = Array.from(new Set([...books, ...(data?.books ?? [])]));
  return (<div className="max-w-xl mx-auto space-y-3">
    <div className="flex items-center gap-3"><BackButton fallback="/library" /><h1 className="min-w-0 text-2xl font-black leading-tight">{code} · {title}</h1></div>
    <Link data-noplay href="/plans" className="flex items-center justify-between gap-3 rounded-2xl border-2 border-gold bg-gold-soft px-3 py-2"><span className="text-sm font-black">A plan opens the whole library</span><span className="rounded-xl bg-gold px-3 py-1 text-xs font-black text-black">SEE PLANS</span></Link>
    {(data?.topics ?? []).map((t, i) => (
      <details key={t.name} open={i === 0} className="card">
        <summary className="flex cursor-pointer items-center justify-between gap-3 font-black"><span className="min-w-0">{t.name}</span>{!t.items.some((x) => x.id) && <Padlock s={18} />}</summary>
        <div className="mt-3 space-y-2">{t.items.map((x, n) => x.id
          ? <Link key={x.id} href={`/view?k=${x.kind}&id=${encodeURIComponent(x.id)}&b=${back}`} className="flex min-h-14 items-center gap-3 rounded-2xl border-2 border-gold bg-paper px-3 py-2">
              <span className="min-w-0 flex-1 text-sm font-black">{x.title}</span><span className="rounded-xl bg-gold px-3 py-1 text-xs font-black text-black">{x.kind === "video" ? "WATCH" : "OPEN"}</span></Link>
          : <Locked key={n} label={x.kind === "video" ? "Video" : "Slides"} />)}</div>
      </details>))}
    {allBooks.length > 0 && <section className="space-y-2" aria-label="Textbooks"><h2 className="pt-2 font-black">Textbooks</h2>{allBooks.map((b) => <Locked key={b} label={b} />)}</section>}
  </div>);
}
