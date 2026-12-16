import type { Metadata, Viewport } from "next";
import "./globals.css";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = { title: { default: `${BRAND.name} | ${BRAND.tagline}`, template: `%s | ${BRAND.name}` }, description: BRAND.tagline };
export const viewport: Viewport = { themeColor: "#D6AD18", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:p-3 focus:bg-white">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
