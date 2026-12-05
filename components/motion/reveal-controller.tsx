"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"
import { gsap, ScrollTrigger, EXPO, motionAllowed, markMotionReady, whenCurtainOpen } from "@/lib/motion"

/**
 * One place that animates every `data-reveal` element as it scrolls into view, plus
 * `data-parallax` elements. Elements added later (e.g. results after a form submit) are
 * picked up too. Authoring stays declarative:
 *
 *   data-reveal="up"       fade and rise
 *   data-reveal="fade"     fade only
 *   data-reveal="lines"    each `.mask > span` inside rises out of its mask, staggered
 *   data-reveal="clip"     wipes up from the bottom; an <img> inside settles from a zoom
 *   data-reveal="stagger"  direct children fade and rise one after another
 *   data-reveal-delay="0.2"        extra delay in seconds
 *   data-reveal-start="top 70%"    ScrollTrigger start override
 *   data-parallax="0.15"           drifts against the scroll (negative = with it)
 */
function animateReveal(el: HTMLElement) {
  const type = el.dataset.reveal
  const delay = parseFloat(el.dataset.revealDelay || "0")
  const scrollTrigger = { trigger: el, start: el.dataset.revealStart || "top 88%", once: true }

  switch (type) {
    case "lines":
      gsap.fromTo(
        el.querySelectorAll(".mask > span"),
        // y: 0 clears the px offset GSAP reads from the CSS pre-hide (translateY(110%))
        { y: 0, yPercent: 110 },
        { y: 0, yPercent: 0, duration: 1.3, ease: EXPO, stagger: 0.085, delay, scrollTrigger },
      )
      break
    case "clip": {
      const img = el.querySelector("img")
      const tl = gsap.timeline({ delay, scrollTrigger })
      tl.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: EXPO })
      if (img) tl.fromTo(img, { scale: 1.25 }, { scale: 1, duration: 1.8, ease: EXPO }, 0)
      break
    }
    case "stagger":
      gsap.set(el, { opacity: 1 })
      gsap.fromTo(
        el.children,
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 1.1, ease: EXPO, stagger: 0.09, delay, scrollTrigger },
      )
      break
    case "fade":
      gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 1.4, ease: "power2.out", delay, scrollTrigger })
      break
    default:
      gsap.fromTo(el, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 1.2, ease: EXPO, delay, scrollTrigger })
  }
}

function animateParallax(el: HTMLElement) {
  const speed = parseFloat(el.dataset.parallax || "0.15")
  gsap.fromTo(
    el,
    { yPercent: -speed * 100 },
    {
      yPercent: speed * 100,
      ease: "none",
      scrollTrigger: { trigger: el.parentElement || el, start: "top bottom", end: "bottom top", scrub: true },
    },
  )
}

export function RevealController() {
  const pathname = usePathname()

  useEffect(() => {
    if (!motionAllowed()) {
      document.documentElement.classList.remove("js-motion")
      return
    }
    markMotionReady()

    const done = new WeakSet<Element>()
    let ctx: gsap.Context | null = null
    let observer: MutationObserver | null = null
    let refreshId = 0

    const scan = (root: ParentNode) => {
      if (!ctx) return
      const found: HTMLElement[] = []
      if (root instanceof HTMLElement && (root.dataset.reveal !== undefined || root.dataset.parallax !== undefined)) found.push(root)
      root.querySelectorAll<HTMLElement>("[data-reveal], [data-parallax]").forEach((el) => found.push(el))
      const fresh = found.filter((el) => !done.has(el))
      if (!fresh.length) return
      ctx.add(() => {
        fresh.forEach((el) => {
          done.add(el)
          if (el.dataset.reveal !== undefined) animateReveal(el)
          if (el.dataset.parallax !== undefined) animateParallax(el)
        })
      })
      cancelAnimationFrame(refreshId)
      refreshId = requestAnimationFrame(() => ScrollTrigger.refresh())
    }

    const cancel = whenCurtainOpen(() => {
      ctx = gsap.context(() => {})
      scan(document.body)
      observer = new MutationObserver((records) => {
        records.forEach((r) => r.addedNodes.forEach((n) => n instanceof HTMLElement && scan(n)))
      })
      observer.observe(document.body, { childList: true, subtree: true })
    })

    return () => {
      cancel()
      observer?.disconnect()
      cancelAnimationFrame(refreshId)
      ctx?.revert()
    }
  }, [pathname])

  return null
}
