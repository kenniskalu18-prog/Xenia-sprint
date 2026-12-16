import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";
import { BRAND } from "@/lib/brand";
import RegisterSW from "@/components/RegisterSW";

const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito", weight: ["500", "600", "700", "800", "900"], display: "swap" });
export const metadata: Metadata = { title: { default: `${BRAND.name} | ${BRAND.tagline}`, template: `%s | ${BRAND.name}` }, description: BRAND.tagline, icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" }, appleWebApp: { capable: true, title: "Xenia", statusBarStyle: "default" } };
export const viewport: Viewport = { themeColor: "#FFC800", width: "device-width", initialScale: 1, maximumScale: 1, userScalable: false };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={nunito.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("xs-theme");if(t==="dark"||t==="black")document.documentElement.dataset.theme=t}catch(e){}` }} /></head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:p-3 focus:bg-white">Skip to content</a>
        {children}
        <RegisterSW />
      </body>
    </html>
  );
}
