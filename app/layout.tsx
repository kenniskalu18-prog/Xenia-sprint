import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";
import { BRAND } from "@/lib/brand";

const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito", weight: ["500", "600", "700", "800", "900"], display: "swap" });
export const metadata: Metadata = { title: { default: `${BRAND.name} | ${BRAND.tagline}`, template: `%s | ${BRAND.name}` }, description: BRAND.tagline };
export const viewport: Viewport = { themeColor: "#FFC800", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={nunito.variable}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:p-3 focus:bg-white">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
