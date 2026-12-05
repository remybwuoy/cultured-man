"use client"

import { useEffect, useRef, useState } from "react"
import { gsap, pointerFx } from "@/lib/motion"

/**
 * Custom cursor for fine pointers: a dot that tracks the pointer and a ring that trails it.
 * Over links/buttons the ring swells; over anything with `data-cursor-label="View"` it
 * becomes a filled bubble with that label. Hidden for touch and reduced motion.
 */
export function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState("")
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    setEnabled(pointerFx())
  }, [])

  useEffect(() => {
    if (!enabled) return
    const dot = dotRef.current!
    const ring = ringRef.current!
    document.documentElement.classList.add("has-cursor")

    const dx = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3" })
    const dy = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3" })
    const rx = gsap.quickTo(ring, "x", { duration: 0.55, ease: "power3" })
    const ry = gsap.quickTo(ring, "y", { duration: 0.55, ease: "power3" })
    let shown = false

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      if (!shown) {
        shown = true
        gsap.set([dot, ring], { x: e.clientX, y: e.clientY })
        gsap.to([dot, ring], { opacity: 1, duration: 0.3 })
      }
      dx(e.clientX)
      dy(e.clientY)
      rx(e.clientX)
      ry(e.clientY)
    }

    const over = (e: PointerEvent) => {
      const target = e.target as Element
      const labelled = target.closest<HTMLElement>("[data-cursor-label]")
      const interactive = target.closest("a, button, [role='button'], [data-cursor], label, summary, select")
      if (labelled) {
        setLabel(labelled.dataset.cursorLabel || "")
        gsap.to(ring, { scale: 2.4, duration: 0.5, ease: "expo.out" })
        gsap.to(dot, { scale: 0, duration: 0.3 })
        ring.dataset.state = "label"
      } else if (interactive) {
        setLabel("")
        gsap.to(ring, { scale: 1.6, duration: 0.5, ease: "expo.out" })
        gsap.to(dot, { scale: 0.5, duration: 0.3 })
        ring.dataset.state = "hover"
      } else {
        setLabel("")
        gsap.to(ring, { scale: 1, duration: 0.5, ease: "expo.out" })
        gsap.to(dot, { scale: 1, duration: 0.3 })
        ring.dataset.state = ""
      }
    }

    const leaveWindow = () => {
      shown = false
      gsap.to([dot, ring], { opacity: 0, duration: 0.3 })
    }
    const down = () => gsap.to(ring, { scale: "-=0.25", duration: 0.15 })
    const up = () => gsap.to(ring, { scale: "+=0.25", duration: 0.3, ease: "back.out(3)" })

    window.addEventListener("pointermove", move)
    document.addEventListener("pointerover", over)
    document.documentElement.addEventListener("pointerleave", leaveWindow)
    window.addEventListener("pointerdown", down)
    window.addEventListener("pointerup", up)
    return () => {
      document.documentElement.classList.remove("has-cursor")
      window.removeEventListener("pointermove", move)
      document.removeEventListener("pointerover", over)
      document.documentElement.removeEventListener("pointerleave", leaveWindow)
      window.removeEventListener("pointerdown", down)
      window.removeEventListener("pointerup", up)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[110]">
      <div
        ref={ringRef}
        className="group absolute left-0 top-0 -ml-5 -mt-5 grid size-10 place-items-center rounded-full border border-white opacity-0 mix-blend-difference transition-[background-color,border-color] duration-300 data-[state=label]:border-transparent data-[state=label]:bg-ink data-[state=label]:mix-blend-normal"
      >
        <span className="scale-[0.42] whitespace-nowrap text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-paper">
          {label}
        </span>
      </div>
      <div ref={dotRef} className="absolute left-0 top-0 -ml-1 -mt-1 size-2 rounded-full bg-white opacity-0 mix-blend-difference" />
    </div>
  )
}
