import Link from "next/link";
import { Bee } from "@/components/Bee";
import { Wordmark } from "@/components/Brand";
import { Icon } from "@/components/Icons";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh flex flex-col">
      <header className="flex items-center justify-between px-4 h-16">
        <Link href="/" aria-label="Back to start" className="text-[#afafaf] p-2"><Icon name="close" size={26} /></Link>
        <span className="w-10" /><span className="w-10" />
      </header>
      <main id="main" className="flex-1 grid place-items-start sm:place-items-center px-5 pb-10">
        <div className="w-full max-w-[380px] space-y-5">
          <div className="flex flex-col items-center gap-3"><Bee pose="welcome" size={120} /><Wordmark height={44} /></div>
          {children}
          <p className="text-xs text-muted text-center font-semibold">By continuing you agree to the <Link className="underline" href="/terms">terms</Link> and <Link className="underline" href="/privacy">privacy notice</Link>.</p>
        </div>
      </main>
    </div>
  );
}
