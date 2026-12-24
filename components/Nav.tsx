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
const PAID = new Set(["/atlas", "/library"]);
const Padlock = () => (<span className="absolute -right-1.5 -top-1 grid size-4 place-items-center rounded-full bg-gold" aria-hidden><svg width="10" height="10" viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="11" rx="3" fill="#111" /><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#111" strokeWidth="3.5" /></svg></span>);
export function Nav({ isStaff, locked = false }: { isStaff: boolean; locked?: boolean }) {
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
  // On wide screens the side menu stays tucked away until the three-line button opens it. The choice is remembered.
  const [side, setSide] = useState(false);
  useEffect(() => { try { setSide(localStorage.getItem("xs-side") === "1"); } catch { /* ignore */ } }, []);
  useEffect(() => { document.documentElement.toggleAttribute("data-side", side); return () => document.documentElement.removeAttribute("data-side"); }, [side]);
  const flip = () => setSide((v) => { try { localStorage.setItem("xs-side", v ? "0" : "1"); } catch { /* ignore */ } return !v; });
  const router = useRouter();
  useEffect(() => { items.forEach((i) => router.prefetch(i.href)); }, [router]);
  const active = (h: string) => path === h || (h === "/profile" && path.startsWith("/settings")) || path.startsWith(h + "/") || (h === "/learn" && (path.startsWith("/subjects") || path.startsWith("/lesson")));
  return (<>
    <button type="button" onClick={flip} aria-label={side ? "Close menu" : "Open menu"} aria-expanded={side} aria-controls="side-menu" className="side-btn hidden md:grid">
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg>
    </button>
    <aside id="side-menu" className="side-panel hidden md:flex fixed inset-y-0 left-0 w-64 flex-col gap-2 overflow-y-auto border-r-2 border-line bg-white p-4 pt-16">
      <Link href="/learn" className="flex items-center gap-2 mb-3 px-2"><Bee pose="welcome" size={44} /><Wordmark /></Link>
      <nav aria-label="Main" className="flex flex-col gap-1.5">
        {items.map((i) => (
          <Link key={i.href} href={i.href} prefetch aria-current={active(i.href) ? "page" : undefined}
            className={`side flex items-center gap-4 rounded-2xl border-2 px-4 py-2.5 font-black uppercase tracking-wide text-sm ${active(i.href) ? "is-active border-gold bg-gold-soft text-gold-deep" : "border-transparent text-muted hover:bg-snow"}`}>
            <span className="relative"><Icon name={i.icon} size={26} />{locked && PAID.has(i.href) && <Padlock />}</span>{i.label}
          </Link>))}
        {isStaff && <Link href="/admin" className="flex items-center gap-4 rounded-2xl border-2 border-transparent px-4 py-3 font-black uppercase tracking-wide text-sm text-muted hover:bg-snow"><Icon name="admin" size={28} />Admin</Link>}
      </nav>
    </aside>
    <nav aria-label="Main" className="md:hidden fixed z-30 inset-x-0 bottom-0 botbar pb-[calc(env(safe-area-inset-bottom)*0.3)]">
      <ul className="flex max-w-md mx-auto">
        {items.map((i) => { const on = active(i.href); return (
          <li key={i.href} className="flex-1">
            <Link href={i.href} prefetch onClick={() => setTap(i.href)} aria-label={i.label} aria-current={on ? "page" : undefined} className={`tab ${on ? "is-active" : ""}`}>
              <span className="tab-pip" aria-hidden /><span className="relative" style={{ color: i.color }}><Icon name={i.icon} size={30} />{locked && PAID.has(i.href) && <Padlock />}</span><span>{i.label}</span>
            </Link>
          </li>); })}
      </ul>
    </nav>
  </>);
}
