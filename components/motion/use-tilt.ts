"use client"

import { useEffect, type RefObject } from "react"
import { gsap, pointerFx } from "@/lib/motion"

/** Gentle 3D tilt toward the pointer while hovered (fine pointers only). */
export function useTilt<T extends HTMLElement>(ref: RefObject<T | null>, max = 6) {
  useEffect(() => {
    const el = ref.current
    if (!el || !pointerFx()) return
    gsap.set(el, { transformPerspective: 900 })
    const rx = gsap.quickTo(el, "rotationX", { duration: 0.6, ease: "power3" })
    const ry = gsap.quickTo(el, "rotationY", { duration: 0.6, ease: "power3" })
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const nx = (e.clientX - r.left) / r.width - 0.5
      const ny = (e.clientY - r.top) / r.height - 0.5
      ry(nx * max * 2)
      rx(-ny * max * 2)
    }
    const leave = () => {
      rx(0)
      ry(0)
    }
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerleave", leave)
    return () => {
      el.removeEventListener("pointermove", move)
      el.removeEventListener("pointerleave", leave)
    }
  }, [ref, max])
}
