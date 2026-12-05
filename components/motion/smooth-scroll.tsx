"use client"

import { useEffect } from "react"
import Lenis from "lenis"
import { usePathname } from "next/navigation"
import { gsap, ScrollTrigger, motionAllowed, setLenis, getLenis, scrollToTarget } from "@/lib/motion"

/**
 * App-wide scrolling: Lenis smooth scroll driven by the GSAP ticker, smooth in-page
 * anchors, and ScrollTrigger refreshes once fonts and images have settled.
 */
export function SmoothScroll() {
  const pathname = usePathname()

  useEffect(() => {
    let lenis: Lenis | null = null
    let tick: ((time: number) => void) | null = null

    if (motionAllowed()) {
      lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 })
      setLenis(lenis)
      lenis.on("scroll", ScrollTrigger.update)
      tick = (time: number) => lenis?.raf(time * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
    }

    // In-page anchors (#section) scroll smoothly and clear the fixed header.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href*="#"]')
      if (!a) return
      const url = new URL(a.href, window.location.href)
      if (url.pathname !== window.location.pathname || url.hash.length < 2) return
      const el = document.getElementById(decodeURIComponent(url.hash.slice(1)))
      if (!el) return
      e.preventDefault()
      e.stopPropagation()
      scrollToTarget(el, -96)
      history.replaceState(null, "", url.hash)
    }
    document.addEventListener("click", onClick, true)

    const refresh = () => ScrollTrigger.refresh()
    document.fonts?.ready.then(refresh)
    window.addEventListener("load", refresh, { once: true })

    return () => {
      document.removeEventListener("click", onClick, true)
      window.removeEventListener("load", refresh)
      if (tick) gsap.ticker.remove(tick)
      lenis?.destroy()
      setLenis(null)
    }
  }, [])

  // New page: jump to the top (or to the #section in the URL) and recalculate trigger positions.
  useEffect(() => {
    const lenis = getLenis()
    if (lenis) {
      lenis.resize()
      lenis.scrollTo(0, { immediate: true, force: true })
    } else {
      window.scrollTo(0, 0)
    }
    const id = requestAnimationFrame(() => ScrollTrigger.refresh())
    const hash = window.location.hash.slice(1)
    const timer = hash
      ? window.setTimeout(() => {
          const el = document.getElementById(decodeURIComponent(hash))
          if (el) scrollToTarget(el, -96)
        }, 900)
      : 0
    return () => {
      cancelAnimationFrame(id)
      window.clearTimeout(timer)
    }
  }, [pathname])

  return null
}
