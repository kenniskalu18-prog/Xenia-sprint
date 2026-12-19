"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

/** General (everyone) and Class boards. Lives in the Compete layout so it stays put while the boards below load. */
export function CompeteTabs({ inClass }: { inClass: boolean }) {
  const path = usePathname() ?? "";
  const on = path.startsWith("/compete/class") ? "class" : "general";
  const t = (id: "general" | "class", label: string, href: string) => (
    <Link href={href} replace scroll={false} aria-current={on === id ? "page" : undefined} className="flex-1 text-center rounded-xl py-2 font-black text-sm uppercase tracking-wide"
      style={on === id ? { background: "var(--color-paper)", color: "var(--color-ink)", boxShadow: "0 1px 0 var(--color-line)" } : { color: "var(--color-muted)" }}>{label}</Link>);
  return (<div className="sticky top-0 z-20 -mx-4 px-4 pt-2 pb-2" style={{ background: "var(--page-bg)" }}><nav aria-label="Leaderboards" className="flex gap-1 rounded-2xl bg-snow p-1">{t("general", "General", "/compete")}{t("class", inClass ? "My class" : "Classes", "/compete/class")}</nav></div>);
}
