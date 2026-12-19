import Link from "next/link";

/** General (everyone) and Class boards, side by side at the top of Compete. */
export function CompeteTabs({ on, inClass }: { on: "general" | "class"; inClass: boolean }) {
  const t = (id: "general" | "class", label: string, href: string) => (
    <Link href={href} aria-current={on === id ? "page" : undefined} className="flex-1 text-center rounded-xl py-2 font-black text-sm uppercase tracking-wide"
      style={on === id ? { background: "var(--color-paper)", color: "var(--color-ink)", boxShadow: "0 1px 0 var(--color-line)" } : { color: "var(--color-muted)" }}>{label}</Link>);
  return (<nav aria-label="Leaderboards" className="flex gap-1 rounded-2xl bg-snow p-1">{t("general", "General", "/compete")}{t("class", inClass ? "My class" : "Classes", "/compete/class")}</nav>);
}
