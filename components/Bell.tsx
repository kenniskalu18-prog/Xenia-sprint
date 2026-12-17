import Link from "next/link";
export function Bell({ count }: { count: number }) {
  return (<Link href="/notifications" aria-label={count ? `${count} new notifications` : "Notifications"} className="relative inline-flex h-9 w-9 items-center justify-center rounded-full">
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10.3 20a2 2 0 0 0 3.4 0" /></svg>
    {count > 0 && <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E5484D] text-white text-[11px] font-black flex items-center justify-center">{count > 9 ? "9+" : count}</span>}
  </Link>);
}
