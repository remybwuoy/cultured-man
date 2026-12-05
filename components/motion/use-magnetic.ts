"use client"

import { useEffect, type RefObject } from "react"
import { gsap, pointerFx } from "@/lib/motion"

/**
 * The element follows the pointer with an elastic pull while hovered; an optional
 * inner element (the label) moves half as far, for depth.
 */
export function useMagnetic<T extends HTMLElement>(ref: RefObject<T | null>, strength = 0.3, enabled = true) {
  useEffect(() => {
    const el = ref.current
    if (!enabled || !el || !pointerFx()) return
    const inner = el.querySelector<HTMLElement>("[data-magnetic-inner]")
    const q = (target: Element, prop: "x" | "y") => gsap.quickTo(target, prop, { duration: 0.8, ease: "elastic.out(1, 0.4)" })
    const ex = q(el, "x")
    const ey = q(el, "y")
    const ix = inner ? q(inner, "x") : null
    const iy = inner ? q(inner, "y") : null
    let rect: DOMRect | null = null

    const enter = () => {
      rect = el.getBoundingClientRect()
    }
    const move = (e: PointerEvent) => {
      if (!rect) rect = el.getBoundingClientRect()
      const dx = e.clientX - rect.left - rect.width / 2
      const dy = e.clientY - rect.top - rect.height / 2
      ex(dx * strength)
      ey(dy * strength)
      ix?.(dx * strength * 0.5)
      iy?.(dy * strength * 0.5)
    }
    const leave = () => {
      rect = null
      ex(0)
      ey(0)
      ix?.(0)
      iy?.(0)
    }
    el.addEventListener("pointerenter", enter)
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerleave", leave)
    return () => {
      el.removeEventListener("pointerenter", enter)
      el.removeEventListener("pointermove", move)
      el.removeEventListener("pointerleave", leave)
      gsap.killTweensOf(inner ? [el, inner] : el)
      gsap.set(inner ? [el, inner] : el, { clearProps: "transform" })
    }
  }, [ref, strength, enabled])
}
