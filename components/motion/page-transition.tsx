"use client"

import { createContext, useCallback, useContext, useEffect, useRef } from "react"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { gsap, motionAllowed, closeCurtainState, openCurtainState } from "@/lib/motion"
import { PreloaderParts, playPreloader, resetPreloader } from "./preloader"

type TransitionContextValue = { navigate: (href: string) => void }
const TransitionContext = createContext<TransitionContextValue>({ navigate: () => {} })

/** Navigate with the page curtain (falls back to a plain push when motion is reduced). */
export const usePageTransition = () => useContext(TransitionContext)

const COVER = 0.65
const LIFT = 0.9
/** Least time the preloader counter takes on a full page load, counted from navigation start. */
const FIRST_LOAD_MS = 1400
/** Least time it takes when moving between pages, counted from the click (the cover is part of it). */
const NAVIGATE_MS = 1100

const nextPaint = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())))

/**
 * Page transitions: an ink curtain rises over the page with the preloader on it, the route
 * changes underneath, the preloader counts the new page in, then the curtain carries on upward
 * to reveal it. Internal link clicks are intercepted in the capture phase, before Next's <Link>
 * handles them. Links don't prefetch on sight; a page is prefetched when the visitor shows
 * intent (hover, focus or touch), which keeps the first load light.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const curtainRef = useRef<HTMLDivElement>(null)
  const covering = useRef(false)
  const firstLoad = useRef(true)
  const lastPath = useRef(pathname)
  // Resolves the running preloader's wait for the new page once the route has changed.
  const routeReady = useRef<(() => void) | null>(null)

  const lift = useCallback((onDone?: () => void) => {
    const curtain = curtainRef.current
    if (!curtain) return
    gsap.killTweensOf(curtain)
    gsap.set(curtain, { y: 0, yPercent: 0 })
    gsap
      .timeline({
        onStart: () => {
          // let entrance animations start a beat after the curtain begins to move
          gsap.delayedCall(0.25, openCurtainState)
        },
        onComplete: () => {
          covering.current = false
          gsap.set(curtain, { yPercent: 101, visibility: "hidden" })
          onDone?.()
        },
      })
      .to(curtain.querySelector("[data-curtain-mark]"), { opacity: 0, y: -24, duration: 0.4, ease: "power2.in" })
      .to(curtain, { yPercent: -101, duration: LIFT, ease: "expo.inOut" }, "-=0.15")
  }, [])

  const navigate = useCallback(
    (href: string) => {
      const curtain = curtainRef.current
      // The preloader waits for a pathname change, so a query-only change (e.g. a new search
      // from the search page) must not drop the curtain.
      const samePage = new URL(href, window.location.href).pathname === window.location.pathname
      if (!motionAllowed() || !curtain || covering.current || samePage) {
        router.push(href)
        return
      }
      covering.current = true
      closeCurtainState()
      router.prefetch(href)
      const started = performance.now()
      const ready = new Promise<void>((r) => (routeReady.current = r))
      resetPreloader(curtain)
      gsap.killTweensOf(curtain)
      gsap
        .timeline({ onComplete: () => router.push(href) })
        .set(curtain, { visibility: "visible", yPercent: 101 })
        .set(curtain.querySelector("[data-curtain-mark]"), { opacity: 0, y: 24 })
        .to(curtain, { yPercent: 0, duration: COVER, ease: "expo.inOut" })
        .to(curtain.querySelector("[data-curtain-mark]"), { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, "-=0.25")
      // The counter starts with the click; it waits on the new page once the route has changed.
      playPreloader(curtain, { started, minMs: NAVIGATE_MS, ready }).then(() => lift())
    },
    [router, lift],
  )

  // First load: the curtain is already up (CSS, via the js-motion class) showing the preloader.
  // Run it, then lift the curtain into the page.
  useEffect(() => {
    if (!firstLoad.current) return
    firstLoad.current = false
    if (!document.documentElement.classList.contains("js-motion") || !curtainRef.current) {
      openCurtainState()
      return
    }
    covering.current = true
    playPreloader(curtainRef.current, { started: 0, minMs: FIRST_LOAD_MS, ready: nextPaint() }).then(() => lift())
  }, [lift])

  // Route changed underneath the curtain: let the preloader measure the new page once it has
  // painted. The preloader lifts the curtain when it finishes.
  useEffect(() => {
    if (lastPath.current === pathname) return
    lastPath.current = pathname
    const done = routeReady.current
    routeReady.current = null
    if (done) nextPaint().then(done)
  }, [pathname])

  // Intercept internal link clicks.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!motionAllowed()) return
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element).closest("a")
      if (!a || a.target === "_blank" || a.hasAttribute("download") || a.dataset.noTransition !== undefined) return
      const url = new URL(a.href, window.location.href)
      if (url.origin !== window.location.origin) return
      if (url.pathname === window.location.pathname) return // same page (hash or query change): let it be
      e.preventDefault()
      e.stopPropagation()
      navigate(url.pathname + url.search + url.hash)
    }
    document.addEventListener("click", onClick, true)
    return () => document.removeEventListener("click", onClick, true)
  }, [navigate])

  // Prefetch a page when the visitor shows intent to open it, instead of every link in view.
  useEffect(() => {
    const seen = new Set<string>()
    const onIntent = (e: Event) => {
      const a = (e.target as Element | null)?.closest?.("a")
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return
      const url = new URL(a.href, window.location.href)
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return
      if (url.pathname.startsWith("/api/")) return
      const key = url.pathname + url.search
      if (seen.has(key)) return
      seen.add(key)
      router.prefetch(key)
    }
    const opts = { passive: true, capture: true }
    document.addEventListener("pointerover", onIntent, opts)
    document.addEventListener("focusin", onIntent, opts)
    document.addEventListener("touchstart", onIntent, opts)
    return () => {
      document.removeEventListener("pointerover", onIntent, opts)
      document.removeEventListener("focusin", onIntent, opts)
      document.removeEventListener("touchstart", onIntent, opts)
    }
  }, [router])

  return (
    <TransitionContext.Provider value={{ navigate }}>
      {children}
      <div
        ref={curtainRef}
        data-curtain
        aria-hidden="true"
        className="on-dark fixed inset-0 z-[100] flex flex-col items-center justify-center gap-5 bg-ink text-paper"
      >
        <PreloaderParts />
        <div data-curtain-mark className="flex flex-col items-center gap-4">
          <Image src="/images/brand/mark-light.png" alt="" width={35} height={45} className="h-14 w-auto" priority />
          <span className="font-display text-sm uppercase tracking-[0.42em] text-paper/80">The Cultured Man</span>
        </div>
      </div>
    </TransitionContext.Provider>
  )
}
