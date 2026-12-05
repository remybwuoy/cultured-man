"use client"

import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"
import type Lenis from "lenis"

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP)
}

export const EXPO = "expo.out"

const mq = (query: string) => typeof window !== "undefined" && window.matchMedia(query).matches

/** False when the visitor prefers reduced motion (or during SSR). */
export const motionAllowed = () => typeof window !== "undefined" && !mq("(prefers-reduced-motion: reduce)")

/** Pointer-only polish (magnetic buttons, parallax, tilt, custom cursor). */
export const pointerFx = () => motionAllowed() && mq("(pointer: fine) and (hover: hover)")

/** Tell the <head> safety-net script that animation has taken over. */
export const markMotionReady = () => {
  if (typeof window !== "undefined") (window as unknown as { __cmMotion?: boolean }).__cmMotion = true
}

/*
 * Page curtain state. Entrance animations wait until the curtain starts lifting, so
 * nothing plays unseen behind it. On first load the curtain is up (closed) whenever the
 * <head> script enabled motion; afterwards the transition provider opens and closes it.
 */
let curtainOpen: boolean | null = null
const curtainWaiters = new Set<() => void>()
const isCurtainOpen = () => {
  if (curtainOpen === null) {
    curtainOpen = typeof document === "undefined" || !document.documentElement.classList.contains("js-motion")
  }
  return curtainOpen
}
export const closeCurtainState = () => {
  curtainOpen = false
}
export const openCurtainState = () => {
  curtainOpen = true
  curtainWaiters.forEach((cb) => cb())
  curtainWaiters.clear()
}
/** Runs `cb` once the curtain is open (immediately if it already is). Returns a cancel function. */
export function whenCurtainOpen(cb: () => void) {
  if (isCurtainOpen()) {
    cb()
    return () => {}
  }
  curtainWaiters.add(cb)
  return () => {
    curtainWaiters.delete(cb)
  }
}

/* The Lenis instance is shared so any component can scroll programmatically. */
let lenisInstance: Lenis | null = null
export const setLenis = (l: Lenis | null) => {
  lenisInstance = l
}
export const getLenis = () => lenisInstance

/** Smoothly scrolls to an element or position, with or without Lenis. */
export function scrollToTarget(target: HTMLElement | number, offset = 0) {
  const lenis = getLenis()
  if (lenis) {
    lenis.scrollTo(target, { offset, duration: 1.4 })
    return
  }
  const top = typeof target === "number" ? target : target.getBoundingClientRect().top + window.scrollY + offset
  window.scrollTo({ top, behavior: motionAllowed() ? "smooth" : "auto" })
}

export { gsap, ScrollTrigger, useGSAP }
