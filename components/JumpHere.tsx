"use client";
import { useRouter } from "next/navigation";

/** Switches the subject picture in the top bar to the next module, then shows its path. */
export function JumpHere({ moduleId, slug, code }: { moduleId: string; slug: string; code: string }) {
  const r = useRouter();
  const go = () => {
    document.cookie = `xs_mod=${moduleId}; path=/; max-age=31536000; samesite=lax`;
    document.cookie = `xs_learn=${slug}.1; path=/; max-age=31536000; samesite=lax`;
    r.push(`/learn?c=${slug}&m=${moduleId}`); r.refresh(); window.scrollTo({ top: 0 });
  };
  return <button type="button" onClick={go} className="btn btn-gold w-full mt-2" aria-label={`Jump to ${code}`}>JUMP HERE</button>;
}
