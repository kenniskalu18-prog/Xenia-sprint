import Link from "next/link";
import { requireUser } from "@/lib/session";
import { Icon } from "@/components/Icons";
import { OwnTextLinks } from "@/components/OwnTextLinks";
import { FlashBuilder, type FlashLesson } from "@/components/FlashBuilder";
import { themeFor } from "@/lib/theme";

export const metadata = { title: "Flashcards" };

export default async function FlashcardsPage({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const sp = await searchParams;
  const { sb } = await requireUser();
  const { data: mods } = await sb.from("modules").select("id,code,title,position,course:courses(slug)").order("position");
  const list = (mods ?? []).filter((m) => /^[A-Z]{3} \d/.test(m.code as string));
  const codes = list.map((m) => m.code as string);
  const { data: rows } = await sb.rpc("flash_counts", { p_modules: codes });
  const lessons: FlashLesson[] = ((rows as { module_code: string; lesson_id: string; title: string; lpos: number; total: number; with_img: number; no_img: number }[] | null) ?? []).map((r) => ({ module: r.module_code, id: r.lesson_id, title: r.title, position: r.lpos, total: r.total, img: r.with_img, text: r.no_img }));
  const have = new Set(lessons.map((l) => l.module));
  const first = sp.m && have.has(sp.m) ? sp.m : "";
  const shownMods = list.filter((m) => have.has(m.code as string) && (!first || m.code === first)).map((m) => ({ code: m.code as string, title: m.title as string }));
  const cur = list.find((m) => m.code === first);
  const course = (cur?.course as unknown as { slug?: string } | null)?.slug;
  return (<div className="themed space-y-5" style={themeFor(course)}>
    <Link href={cur ? `/learn?c=${encodeURIComponent(course ?? "")}&m=${cur.id}` : "/library"} className="text-sm font-black text-info">‹ Back</Link>
    <header className="bz-hero">
      <span className="bz-hero-ic" aria-hidden><Icon name="cards" size={30} /></span>
      <div><div className="bz-kicker">{cur ? cur.code : "All modules"}</div><h1 className="text-3xl">Flashcards</h1><p>{cur ? `Practise the ${cur.code} flashcards. Choose the parts, the kind of card and how many.` : "Build your own deck. Choose the modules, the parts, the kind of card and how many."}</p></div>
    </header>
    <OwnTextLinks cards />
    <FlashBuilder mods={shownMods} lessons={lessons} first={first} />
  </div>);
}
