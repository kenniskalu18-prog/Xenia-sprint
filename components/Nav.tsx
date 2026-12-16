"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wordmark } from "@/components/Brand";
import { Bee } from "@/components/Bee";

const items = [
  { href: "/home", label: "Home", icon: "M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" },
  { href: "/learn", label: "Learn", icon: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM8 7h7M8 11h7" },
  { href: "/compete", label: "Compete", icon: "M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3" },
  { href: "/achievements", label: "Badges", icon: "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.5 14l-1.5 7 5-3 5 3-1.5-7" },
  { href: "/profile", label: "Profile", icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0" },
];
export function Nav({ isStaff }: { isStaff: boolean }) {
  const path = usePathname();
  const active = (h: string) => path === h || path.startsWith(h + "/") || (h === "/learn" && path.startsWith("/lesson"));
  return (<>
    <aside className="hidden md:flex fixed inset-y-0 left-0 w-56 flex-col gap-1 border-r border-line bg-white p-4">
      <Link href="/home" className="flex items-center gap-2 mb-4"><Bee pose="welcome" size={40} /><Wordmark /></Link>
      <nav aria-label="Main" className="flex flex-col gap-1">
        {items.map((i) => (
          <Link key={i.href} href={i.href} aria-current={active(i.href) ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 font-bold ${active(i.href) ? "bg-gold-soft text-ink border border-gold" : "text-muted hover:bg-paper"}`}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={i.icon} /></svg>{i.label}
          </Link>))}
        {isStaff && <Link href="/admin" className="mt-4 rounded-xl px-3 py-2.5 font-bold border-2 border-ink text-center">Admin console</Link>}
      </nav>
    </aside>
    <nav aria-label="Main" className="md:hidden fixed bottom-0 inset-x-0 z-20 grid grid-cols-5 border-t border-line bg-white pb-[env(safe-area-inset-bottom)]">
      {items.map((i) => (
        <Link key={i.href} href={i.href} aria-current={active(i.href) ? "page" : undefined}
          className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-bold ${active(i.href) ? "text-ink" : "text-muted"}`}>
          <span className={`rounded-full px-4 py-1 ${active(i.href) ? "bg-gold" : ""}`}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={i.icon} /></svg></span>{i.label}
        </Link>))}
    </nav>
  </>);
}
