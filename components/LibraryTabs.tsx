import Link from "next/link";

/** Library and Quiz, side by side, like General and Class on the leaderboard. */
export function LibraryTabs({ on }: { on: "library" | "quiz" }) {
  const t = (id: "library" | "quiz", label: string, href: string) => (
    <Link href={href} replace scroll={false} aria-current={on === id ? "page" : undefined} className="flex-1 text-center rounded-xl py-2 font-black text-sm uppercase tracking-wide"
      style={on === id ? { background: "var(--color-paper)", color: "var(--color-ink)", boxShadow: "0 1px 0 var(--color-line)" } : { color: "var(--color-muted)" }}>{label}</Link>);
  return (<nav aria-label="Library sections" className="flex gap-1 rounded-2xl bg-snow p-1">{t("library", "Library", "/library")}{t("quiz", "Quiz", "/library?tab=quiz")}</nav>);
}
