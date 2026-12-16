"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wordmark } from "@/components/Brand";
import { Bee } from "@/components/Bee";
import { Icon } from "@/components/Icons";
import { NavIcon, type NavIconName } from "@/components/NavIcons";

const items: { href: string; label: string; icon: NavIconName }[] = [
  { href: "/learn", label: "Learn", icon: "learn" },
  { href: "/compete", label: "Compete", icon: "compete" },
  { href: "/achievements", label: "Badges", icon: "badges" },
  { href: "/profile", label: "Profile", icon: "profile" },
];
export function Nav({ isStaff }: { isStaff: boolean }) {
  const path = usePathname();
  const active = (h: string) => path === h || path.startsWith(h + "/") || (h === "/learn" && (path.startsWith("/subjects") || path.startsWith("/lesson")));
  return (<>
    <aside className="hidden md:flex fixed inset-y-0 left-0 w-64 flex-col gap-2 border-r-2 border-line bg-white p-4">
      <Link href="/learn" className="flex items-center gap-2 mb-5 px-2"><Bee pose="welcome" size={44} /><Wordmark /></Link>
      <nav aria-label="Main" className="flex flex-col gap-1.5">
        {items.map((i) => (
          <Link key={i.href} href={i.href} aria-current={active(i.href) ? "page" : undefined}
            className={`navitem side flex items-center gap-4 rounded-2xl border-2 px-4 py-2.5 font-black uppercase tracking-wide text-sm ${active(i.href) ? "is-active border-gold bg-gold-soft text-gold-deep" : "border-transparent text-muted hover:bg-snow"}`}>
            <NavIcon name={i.icon} size={32} />{i.label}
          </Link>))}
        {isStaff && <Link href="/admin" className="flex items-center gap-4 rounded-2xl border-2 border-transparent px-4 py-3 font-black uppercase tracking-wide text-sm text-muted hover:bg-snow"><Icon name="admin" size={28} />Admin</Link>}
      </nav>
    </aside>
    <nav aria-label="Main" className="md:hidden fixed z-30 inset-x-3 bottom-[max(.75rem,env(safe-area-inset-bottom))] mx-auto max-w-md">
      <ul className="floatnav flex items-center justify-between rounded-[28px] p-1.5">
        {items.map((i) => { const on = active(i.href); return (
          <li key={i.href} className="flex-1">
            <Link href={i.href} aria-label={i.label} aria-current={on ? "page" : undefined} className={`navitem tab ${on ? "is-active" : ""}`}>
              <span className="tab-ico"><NavIcon name={i.icon} size={30} /></span>
              <span className="tab-label">{i.label}</span>
            </Link>
          </li>); })}
      </ul>
    </nav>
  </>);
}
