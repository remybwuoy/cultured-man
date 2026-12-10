import type React from "react"
import type { Metadata, Viewport } from "next"
import { Montserrat, Urbanist } from "next/font/google"
import "./globals.css"
import { Header } from "@/components/site/header"
import { Footer } from "@/components/site/footer"
import { BackToTop } from "@/components/site/back-to-top"
import { PageTransition } from "@/components/motion/page-transition"
import { SmoothScroll } from "@/components/motion/smooth-scroll"
import { RevealController } from "@/components/motion/reveal-controller"
import { LazyCursor } from "@/components/motion/lazy-cursor"

const urbanist = Urbanist({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-urbanist", display: "swap" })
const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-montserrat", display: "swap" })

export const metadata: Metadata = {
  // Set NEXT_PUBLIC_SITE_URL to the live domain so share images get absolute URLs.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "The Cultured Man | Bespoke tailoring with African artistry",
    template: "%s | The Cultured Man",
  },
  description:
    "Luxury menswear and bespoke tailoring infused with African influences. Ceremonial suits, tuxedos and accessories made to measure for the modern gentleman.",
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F5F1EA" },
    { media: "(prefers-color-scheme: dark)", color: "#110F0D" },
  ],
}

/*
 * Runs before first paint: dark mode from the visitor's saved choice, else their system setting
 * (see components/site/theme-toggle.tsx), so the page never flashes the wrong theme.
 */
const themeBootScript = `(function(){try{var t=localStorage.getItem('cm-theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d){document.documentElement.classList.add('dark');document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.setAttribute('content','#110F0D')})}}catch(e){}})();`

/*
 * Runs before first paint: when motion is allowed, add `js-motion` so elements that are about
 * to animate start hidden (no flash). If the animation code has not taken over within a few
 * seconds (slow or failed JS), the class is removed again so the page is never left blank.
 */
const motionBootScript = `(function(){try{var d=document.documentElement;if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('js-motion');setTimeout(function(){if(!window.__cmMotion){d.classList.remove('js-motion')}},4000)}}catch(e){}})();`

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${urbanist.variable} ${montserrat.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <script dangerouslySetInnerHTML={{ __html: motionBootScript }} />
      </head>
      {/* Extensions such as Grammarly stamp attributes on <body> before React loads. */}
      <body className="min-h-screen overflow-x-clip" suppressHydrationWarning>
        <a
          href="#main"
          className="sr-only z-[120] rounded-full bg-ink px-5 py-3 text-paper focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <PageTransition>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <BackToTop />
        </PageTransition>
        <SmoothScroll />
        <RevealController />
        <LazyCursor />
        <div className="grain" aria-hidden="true" />
      </body>
    </html>
  )
}
