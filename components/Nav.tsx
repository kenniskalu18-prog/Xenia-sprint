"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Wordmark } from "@/components/Brand";
import { Bee } from "@/components/Bee";
import { Icon, type IconName } from "@/components/Icons";


const items: { href: string; label: string; icon: IconName; color: string }[] = [
  { href: "/learn", label: "Learn", icon: "learn", color: "#FF9600" },
  { href: "/compete", label: "Compete", icon: "compete", color: "#FFC800" },
  { href: "/friends", label: "Friends", icon: "friends", color: "#FF4B91" },
  { href: "/atlas", label: "Atlas", icon: "atlas", color: "#1CB0F6" },
  { href: "/planner", label: "Plan & Notes", icon: "planner", color: "#58CC02" },
  { href: "/library", label: "Library and Quiz", icon: "library", color: "#A560FF" },
];
export function Nav({ isStaff }: { isStaff: boolean }) {
  const real = usePathname();
  const [tap, setTap] = useState<string | null>(null);
  const path = tap ?? real;
  useEffect(() => { setTap(null); }, [real]);
  // While the on-screen keyboard is up the bottom bar would sit on top of it, so it steps aside.
  useEffect(() => {
    const typing = () => { const a = document.activeElement as HTMLElement | null; if (!a) return false; if (a.isContentEditable) return true; if (a.tagName === "TEXTAREA") return true; return a.tagName === "INPUT" && !/^(checkbox|radio|button|submit|range|file|color)$/.test((a as HTMLInputElement).type); };
    const chk = () => document.documentElement.toggleAttribute("data-kb", typing());
    const out = () => setTimeout(chk, 150);
    document.addEventListener("focusin", chk); document.addEventListener("focusout", out);
    return () => { document.removeEventListener("focusin", chk); document.removeEventListener("focusout", out); document.documentElement.removeAttribute("data-kb"); };
  }, []);
  const router = useRouter();
  useEffect(() => { items.forEach((i) => router.prefetch(i.href)); }, [router]);
  const active = (h: string) => path === h || (h === "/profile" && path.startsWith("/settings")) || path.startsWith(h + "/") || (h === "/learn" && (path.startsWith("/subjects") || path.startsWith("/lesson")));
  return (<>
    <aside className="hidden md:flex fixed inset-y-0 left-0 w-64 flex-col gap-2 border-r-2 border-line bg-white p-4">
      <Link href="/learn" className="flex items-center gap-2 mb-5 px-2"><Bee pose="welcome" size={44} /><Wordmark /></Link>
      <nav aria-label="Main" className="flex flex-col gap-1.5">
        {items.map((i) => (
          <Link key={i.href} href={i.href} prefetch aria-current={active(i.href) ? "page" : undefined}
            className={`side flex items-center gap-4 rounded-2xl border-2 px-4 py-2.5 font-black uppercase tracking-wide text-sm ${active(i.href) ? "is-active border-gold bg-gold-soft text-gold-deep" : "border-transparent text-muted hover:bg-snow"}`}>
            <Icon name={i.icon} size={26} />{i.label}
          </Link>))}
        {isStaff && <Link href="/admin" className="flex items-center gap-4 rounded-2xl border-2 border-transparent px-4 py-3 font-black uppercase tracking-wide text-sm text-muted hover:bg-snow"><Icon name="admin" size={28} />Admin</Link>}
      </nav>
    </aside>
    <nav aria-label="Main" className="md:hidden fixed z-30 inset-x-0 bottom-0 botbar pb-[calc(env(safe-area-inset-bottom)*0.3)]">
      <ul className="flex max-w-md mx-auto">
        {items.map((i) => { const on = active(i.href); return (
          <li key={i.href} className="flex-1">
            <Link href={i.href} prefetch onClick={() => setTap(i.href)} aria-label={i.label} aria-current={on ? "page" : undefined} className={`tab ${on ? "is-active" : ""}`}>
              <span className="tab-pip" aria-hidden /><span style={{ color: i.color }}><Icon name={i.icon} size={30} /></span><span>{i.label}</span>
            </Link>
          </li>); })}
      </ul>
    </nav>
  </>);
}
