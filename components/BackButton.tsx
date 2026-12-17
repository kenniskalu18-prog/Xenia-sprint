"use client";
import { useRouter } from "next/navigation";
export function BackButton() {
  const r = useRouter();
  return <button type="button" onClick={() => (history.length > 1 ? r.back() : r.push("/library"))} aria-label="Back" className="h-10 w-10 rounded-full border-2 border-line bg-white flex items-center justify-center shrink-0"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M15 5l-7 7 7 7" /></svg></button>;
}
