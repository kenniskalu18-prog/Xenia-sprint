"use client";
import { useId } from "react";

export type NavIconName = "learn" | "compete" | "badges" | "profile";
/** Colourful, layered nav icons. Each one animates when its tab is active (see .navicon in globals.css). */
export function NavIcon({ name, size = 30 }: { name: NavIconName; size?: number }) {
  const id = useId().replace(/:/g, "");
  const g = (k: string) => `url(#${id}${k})`;
  const stops = (k: string, a: string, b: string) => (
    <linearGradient id={`${id}${k}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>);
  return (
    <svg className="navicon" width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <defs>
        {stops("a", "#C4A8FF", "#6A3FD6")}{stops("b", "#FFE680", "#F5A300")}{stops("c", "#FFA3AC", "#D93445")}{stops("d", "#9DBBFF", "#1D4FD6")}{stops("e", "#7BE495", "#1E9E5A")}
      </defs>
      {name === "learn" && (<g>
        <path d="M3 8.5c4.2-1.6 8.6-1.2 13 1.8v16.7c-4.4-2.8-8.8-3.2-13-1.6z" fill={g("a")} />
        <path d="M29 8.5c-4.2-1.6-8.6-1.2-13 1.8v16.7c4.4-2.8 8.8-3.2 13-1.6z" fill={g("d")} />
        <path d="M16 10.3v16.7" stroke="#fff" strokeOpacity=".55" strokeWidth="1.4" />
        <path d="M6 12.2c2-.5 4-.4 6 .3M6 16c2-.5 4-.4 6 .3M20 12.5c2-.7 4-.8 6-.3" stroke="#fff" strokeOpacity=".7" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        <path className="navspark" d="m16 1.4 1.3 2.7 2.9.4-2.1 2.1.5 2.9L16 8l-2.6 1.5.5-2.9-2.1-2.1 2.9-.4z" fill={g("b")} />
      </g>)}
      {name === "compete" && (<g>
        <path d="M9 6h14v7.5a7 7 0 0 1-14 0z" fill={g("b")} />
        <path d="M9 8H4.6v1.6a4.6 4.6 0 0 0 4.7 4.6M23 8h4.4v1.6a4.6 4.6 0 0 1-4.7 4.6" stroke="#F5A300" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <path d="M13.8 20.2h4.4v3.6h-4.4z" fill="#E08A00" />
        <rect x="9.6" y="23.4" width="12.8" height="4" rx="1.6" fill={g("c")} />
        <path d="M12 8.4c-.2 3 .4 5 1.9 6.6" stroke="#fff" strokeOpacity=".7" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        <path className="navspark" d="m16 8.2 1.1 2.3 2.5.3-1.8 1.8.4 2.5-2.2-1.2-2.2 1.2.4-2.5-1.8-1.8 2.5-.3z" fill="#fff" />
      </g>)}
      {name === "badges" && (<g>
        <path d="M10 15 6.6 28l5.2-2.4 2.7 3.8L16 18zM22 15l3.4 13-5.2-2.4-2.7 3.8L16 18z" fill={g("c")} />
        <circle cx="16" cy="12" r="9.6" fill={g("b")} />
        <circle cx="16" cy="12" r="6.6" fill="#FFF2B0" fillOpacity=".55" stroke="#F5A300" strokeWidth="1.2" />
        <path className="navspark" d="m16 6.6 1.7 3.5 3.8.5-2.8 2.7.7 3.8L16 15.2l-3.4 1.9.7-3.8-2.8-2.7 3.8-.5z" fill="#E08A00" />
        <path d="M9.6 8.6a8 8 0 0 1 4.6-3.4" stroke="#fff" strokeOpacity=".85" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      </g>)}
      {name === "profile" && (<g>
        <path d="M4 29c.6-6.4 5.6-10 12-10s11.4 3.6 12 10z" fill={g("e")} />
        <circle cx="16" cy="11" r="7.2" fill={g("b")} />
        <path d="M9.4 9.4c.4-4.2 3.2-6.4 6.6-6.4s6.2 2.2 6.6 6.4c-2.4-2.4-4.6-3-6.6-3s-4.2.6-6.6 3z" fill="#2A1C00" fillOpacity=".85" />
        <circle className="navblink" cx="13.2" cy="11.6" r="1.1" fill="#2A1C00" /><circle className="navblink" cx="18.8" cy="11.6" r="1.1" fill="#2A1C00" />
        <path d="M13.2 14.6c1.6 1.4 3.9 1.4 5.6 0" stroke="#2A1C00" strokeWidth="1.4" strokeLinecap="round" fill="none" />
        <circle cx="11.2" cy="14" r="1.3" fill="#FF8FA0" fillOpacity=".7" /><circle cx="20.8" cy="14" r="1.3" fill="#FF8FA0" fillOpacity=".7" />
      </g>)}
    </svg>
  );
}
