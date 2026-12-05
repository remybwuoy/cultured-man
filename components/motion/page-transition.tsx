"use client"

import { createContext, useCallback, useContext, useEffect, useRef } from "react"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { gsap, motionAllowed, closeCurtainState, openCurtainState } from "@/lib/motion"

type TransitionContextValue = { navigate: (href: string) => void }
const TransitionContext = createContext<TransitionContextValue>({ navigate: () => {} })

/** Navigate with the page curtain (falls back to a plain push when motion is reduced). */
export const usePageTransition = () => useContext(TransitionContext)

const COVER = 0.65
const LIFT = 0.9

/**
 * Page transitions: an ink curtain rises over the page, the route changes underneath it,
 * then the curtain carries on upward to reveal the new page. Internal link clicks are
 * intercepted in the capture phase, before Next's <Link> handles them.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const curtainRef = useRef<HTMLDivElement>(null)
  const covering = useRef(false)
  const firstLoad = useRef(true)
  const lastPath = useRef(pathname)

  const lift = useCallback(() => {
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
        },
      })
      .to(curtain.querySelector("[data-curtain-mark]"), { opacity: 0, y: -24, duration: 0.4, ease: "power2.in" })
      .to(curtain, { yPercent: -101, duration: LIFT, ease: "expo.inOut" }, "-=0.15")
  }, [])

  const navigate = useCallback(
    (href: string) => {
      const curtain = curtainRef.current
      if (!motionAllowed() || !curtain || covering.current) {
        router.push(href)
        return
      }
      covering.current = true
      closeCurtainState()
      router.prefetch(href)
      gsap.killTweensOf(curtain)
      gsap
        .timeline({ onComplete: () => router.push(href) })
        .set(curtain, { visibility: "visible", yPercent: 101 })
        .set(curtain.querySelector("[data-curtain-mark]"), { opacity: 0, y: 24 })
        .to(curtain, { yPercent: 0, duration: COVER, ease: "expo.inOut" })
        .to(curtain.querySelector("[data-curtain-mark]"), { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, "-=0.25")
    },
    [router],
  )

  // First load: the curtain is already up (CSS, via the js-motion class), so just lift it.
  useEffect(() => {
    if (!firstLoad.current) return
    firstLoad.current = false
    if (!document.documentElement.classList.contains("js-motion")) {
      openCurtainState()
      return
    }
    covering.current = true
    gsap.delayedCall(0.35, lift)
  }, [lift])

  // Route changed underneath the curtain: lift it.
  useEffect(() => {
    if (lastPath.current === pathname) return
    lastPath.current = pathname
    if (!covering.current) return
    // wait a frame so the new page has painted
    const id = requestAnimationFrame(() => lift())
    return () => cancelAnimationFrame(id)
  }, [pathname, lift])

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

  return (
    <TransitionContext.Provider value={{ navigate }}>
      {children}
      <div
        ref={curtainRef}
        data-curtain
        aria-hidden="true"
        className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-5 bg-ink text-paper"
      >
        <div data-curtain-mark className="flex flex-col items-center gap-4">
          <Image src="/images/brand/mark-light.png" alt="" width={35} height={45} className="h-14 w-auto" priority />
          <span className="font-display text-sm uppercase tracking-[0.42em] text-paper/80">The Cultured Man</span>
        </div>
      </div>
    </TransitionContext.Provider>
  )
}
