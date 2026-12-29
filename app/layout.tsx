import { PlayGuard } from "@/components/PlayGuard";
import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";
import { BRAND } from "@/lib/brand";
import { Splash } from "@/components/Splash";
import { STARTUP } from "@/lib/startup";
import RegisterSW from "@/components/RegisterSW";
import { DesktopControls } from "@/components/DesktopControls";
import { ImageZoom } from "@/components/ImageZoom";
import NoPageZoom from "@/components/NoPageZoom";
import { SafeStrip } from "@/components/SafeStrip";
import { StudySoundKeeper } from "@/components/StudySound";
import { SCREEN_LOCK } from "@/lib/screenLock";

const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito", weight: ["500", "600", "700", "800", "900"], display: "swap" });
export const metadata: Metadata = { title: { default: `${BRAND.name} | ${BRAND.tagline}`, template: `%s | ${BRAND.name}` }, description: BRAND.tagline, metadataBase: new URL("https://xeniasprint.com"), icons: { icon: [{ url: "/icons/favicon-64.png", sizes: "64x64", type: "image/png" }, { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }], apple: "/icons/apple-touch-icon.png" }, openGraph: { title: BRAND.name, description: BRAND.tagline, siteName: BRAND.name, type: "website", images: [{ url: "/og-cover-v3.jpg", width: 1200, height: 630, alt: "Xenia Sprint: keep the mind buzzing, at xeniasprint.com" }] }, twitter: { card: "summary_large_image", title: BRAND.name, description: BRAND.tagline, images: ["/og-cover-v3.jpg"] }, appleWebApp: { capable: true, title: "Xenia Sprint", statusBarStyle: "black-translucent" }, other: { "mobile-web-app-capable": "yes" } };
export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1, maximumScale: 1, minimumScale: 1, userScalable: false, viewportFit: "cover", interactiveWidget: "resizes-content" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={nunito.variable} suppressHydrationWarning>
      <head><style dangerouslySetInnerHTML={{ __html: "body{visibility:hidden}" }} /><script dangerouslySetInnerHTML={{ __html: SCREEN_LOCK }} /><link rel="preload" as="image" href="/mascot/wave-body.webp" /><link rel="preload" as="image" href="/mascot/wave-hand.webp" />{STARTUP.map(([w, h, d]) => <link key={`${w}${h}${d}`} rel="apple-touch-startup-image" media={`(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${d}) and (orientation: portrait)`} href={`/splash/ios-${w * d}x${h * d}.png`} />)}<script dangerouslySetInnerHTML={{ __html: `["gesturestart","gesturechange","touchmove"].forEach(function(n){document.addEventListener(n,function(e){if((n!=="touchmove"||e.touches.length>1)&&e.cancelable)e.preventDefault()},{passive:false,capture:true})});try{if(document.referrer.indexOf("android-app://com.xeniasprint.app")===0)sessionStorage.setItem("xs-play","1");if(sessionStorage.getItem("xs-play"))document.documentElement.dataset.play="1"}catch(e){}try{if(sessionStorage.getItem("xs-splash"))document.documentElement.dataset.seen="1"}catch(e){}try{var t=localStorage.getItem("xs-theme");if(t==="dark"||t==="black")document.documentElement.dataset.theme="dark"}catch(e){}` }} /></head>
      <body>
        <Splash />
        <SafeStrip />
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:p-3 focus:bg-white">Skip to content</a>
        <StudySoundKeeper />
        {children}
        <RegisterSW />
        <PlayGuard />
        <DesktopControls />
        <ImageZoom />
        <NoPageZoom />
        <script dangerouslySetInnerHTML={{ __html: `var w=function(){if(getComputedStyle(document.body).visibility!=="hidden")return;var k="xs-css";if(!sessionStorage.getItem(k)){sessionStorage.setItem(k,"1");(window.caches?caches.delete("xs-pages-v1"):Promise.resolve()).then(function(){location.reload()})}else{var b=document.createElement("button");b.textContent="TAP TO RELOAD";b.style.cssText="visibility:visible;position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);background:#FFC800;border:0;border-radius:16px;padding:14px 28px;font-weight:800;z-index:2147483647";b.onclick=function(){location.reload()};document.body.appendChild(b)}};setTimeout(w,4000);["copy","cut","dragstart"].forEach(function(n){document.addEventListener(n,function(e){var t=e.target&&e.target.nodeType===1?e.target:e.target&&e.target.parentElement;if(t&&t.closest("input,textarea,[contenteditable=true]"))return;e.preventDefault()},true)});document.addEventListener("visibilitychange",function(){document.documentElement.classList.toggle("xs-away",document.hidden)});` }} />
        <script dangerouslySetInnerHTML={{ __html: `document.addEventListener("contextmenu",function(e){var t=e.target;if(t&&t.closest&&t.closest("input,textarea,[contenteditable=true]"))return;e.preventDefault()},true);["copy","cut","selectstart","dragstart"].forEach(function(n){document.addEventListener(n,function(e){var t=e.target;t=t&&t.nodeType===3?t.parentElement:t;if(t&&t.closest&&t.closest("input,textarea,[contenteditable=true]"))return;e.preventDefault()},true)})` }} />
      </body>
    </html>
  );
}
