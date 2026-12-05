import type React from "react"
import type { Metadata, Viewport } from "next"
import { Montserrat, Urbanist } from "next/font/google"
import "./globals.css"
import { Header } from "@/components/site/header"
import { Footer } from "@/components/site/footer"
import { PageTransition } from "@/components/motion/page-transition"
import { SmoothScroll } from "@/components/motion/smooth-scroll"
import { RevealController } from "@/components/motion/reveal-controller"
import { Cursor } from "@/components/motion/cursor"

const urbanist = Urbanist({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-urbanist", display: "swap" })
const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-montserrat", display: "swap" })

export const metadata: Metadata = {
  title: {
    default: "The Cultured Man | Bespoke tailoring with African artistry",
    template: "%s | The Cultured Man",
  },
  description:
    "Luxury menswear and bespoke tailoring infused with African influences. Ceremonial suits, tuxedos and accessories made to measure for the modern gentleman.",
}

export const viewport: Viewport = {
  themeColor: "#F5F1EA",
}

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
        <script dangerouslySetInnerHTML={{ __html: motionBootScript }} />
      </head>
      <body className="min-h-screen overflow-x-clip">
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
        </PageTransition>
        <SmoothScroll />
        <RevealController />
        <Cursor />
        <div className="grain" aria-hidden="true" />
      </body>
    </html>
  )
}
