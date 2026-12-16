import Link from "next/link";
import { Bee } from "@/components/Bee";
import { Wordmark } from "@/components/Brand";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main id="main" className="min-h-dvh grid place-items-center p-4">
      <div className="w-full max-w-sm card space-y-5 p-6">
        <Link href="/" className="flex items-center gap-3"><Bee pose="welcome" size={56} /><Wordmark /></Link>
        {children}
        <p className="text-xs text-muted text-center">By continuing you agree to the <Link className="underline" href="/terms">terms</Link> and <Link className="underline" href="/privacy">privacy notice</Link>.</p>
      </div>
    </main>
  );
}
