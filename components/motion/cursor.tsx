"use client"

import { useEffect, useId, useRef, useState } from "react"
import { gsap, pointerFx } from "@/lib/motion"

/**
 * Custom cursor for fine pointers: a golden needle whose tip is the pointer, trailing a thread
 * that hangs and swings (a little rope simulation). The needle leans into movement, jabs on
 * click (leaving a little cross-stitch where it went in), rings its tip over links and buttons,
 * and over anything with `data-cursor-label="View"` shows that label beside it. Hidden for touch
 * and reduced motion.
 */

// Needle geometry in its own 48×48 box: tip at TIP, eye near the far end.
const TIP = 3
const EYE = 38.5
const SIZE = 48

// Thread: points joined by fixed-length segments, pulled by gravity.
const SEGMENTS = 16
const SEG_LEN = 5.5
const GRAVITY = 0.32
const DAMPING = 0.9

export function Cursor() {
  const needleRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const bubbleRef = useRef<HTMLDivElement>(null)
  const threadRef = useRef<SVGPathElement>(null)
  const layerRef = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState("")
  const [enabled, setEnabled] = useState(false)
  const id = useId().replace(/:/g, "")

  useEffect(() => {
    setEnabled(pointerFx())
  }, [])

  useEffect(() => {
    if (!enabled) return
    const needle = needleRef.current!
    const ring = ringRef.current!
    const bubble = bubbleRef.current!
    const thread = threadRef.current!
    const layer = layerRef.current!
    document.documentElement.classList.add("has-cursor")

    // Pointer (target) and the needle's eased position, lean and scale.
    const target = { x: -100, y: -100 }
    const pos = { x: -100, y: -100 }
    let lean = 0
    let scale = 1
    let shown = false

    const pts = Array.from({ length: SEGMENTS + 1 }, () => ({ x: -100, y: -100, px: -100, py: -100 }))

    const eyeOf = () => {
      // The needle is drawn pointing up-left at 45°; lean rotates it about the tip.
      const angle = ((45 + lean) * Math.PI) / 180
      const d = (EYE - TIP) * Math.SQRT2 * scale
      return { x: pos.x + Math.cos(angle) * d, y: pos.y + Math.sin(angle) * d }
    }

    const tick = () => {
      const prevX = pos.x
      pos.x += (target.x - pos.x) * 0.45
      pos.y += (target.y - pos.y) * 0.45
      // lean against horizontal movement, settling back to upright
      const vx = pos.x - prevX
      lean += (Math.max(-28, Math.min(28, -vx * 1.4)) - lean) * 0.12
      gsap.set(needle, { x: pos.x - TIP, y: pos.y - TIP, rotate: lean, scale })
      gsap.set([ring, bubble], { x: pos.x, y: pos.y })

      // thread: verlet integration, first point pinned to the needle's eye
      const eye = eyeOf()
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i]
        const vxp = (p.x - p.px) * DAMPING
        const vyp = (p.y - p.py) * DAMPING
        p.px = p.x
        p.py = p.y
        p.x += vxp
        p.y += vyp + GRAVITY
      }
      for (let k = 0; k < 4; k++) {
        pts[0].x = eye.x
        pts[0].y = eye.y
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1]
          const b = pts[i]
          const dx = b.x - a.x
          const dy = b.y - a.y
          const dist = Math.hypot(dx, dy) || 0.0001
          const diff = (dist - SEG_LEN) / dist
          // the pinned end doesn't move; the rest share the correction
          if (i === 1) {
            b.x -= dx * diff
            b.y -= dy * diff
          } else {
            a.x += dx * diff * 0.5
            a.y += dy * diff * 0.5
            b.x -= dx * diff * 0.5
            b.y -= dy * diff * 0.5
          }
        }
      }
      // smooth curve through the midpoints
      let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i].x + pts[i + 1].x) / 2
        const my = (pts[i].y + pts[i + 1].y) / 2
        d += ` Q${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`
      }
      thread.setAttribute("d", d)
    }

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      target.x = e.clientX
      target.y = e.clientY
      if (!shown) {
        shown = true
        pos.x = target.x
        pos.y = target.y
        const eye = eyeOf()
        // start the thread hanging straight down from the eye
        pts.forEach((p, i) => Object.assign(p, { x: eye.x, y: eye.y + i * SEG_LEN, px: eye.x, py: eye.y + i * SEG_LEN }))
        gsap.to(layer, { opacity: 1, duration: 0.3 })
      }
    }

    // the needle's scale is read every frame, so tween a proxy and copy it across
    const scaleProxy = { current: {} as object }
    const scaleTo = (v: number, duration: number, ease: string) => {
      const proxy = { s: scale }
      gsap.killTweensOf(scaleProxy.current)
      scaleProxy.current = proxy
      gsap.to(proxy, { s: v, duration, ease, onUpdate: () => void (scale = proxy.s) })
    }
    const setScale = (v: number, duration = 0.5) => scaleTo(v, duration, "expo.out")

    const over = (e: PointerEvent) => {
      const el = e.target as Element
      const labelled = el.closest<HTMLElement>("[data-cursor-label]")
      const interactive = el.closest("a, button, [role='button'], [data-cursor], label, summary, select")
      if (labelled) {
        setLabel(labelled.dataset.cursorLabel || "")
        gsap.to(bubble, { overwrite: "auto", scale: 1, opacity: 1, duration: 0.5, ease: "expo.out" })
        gsap.to(ring, { overwrite: "auto", scale: 0, opacity: 0, duration: 0.3 })
        setScale(1.05)
      } else if (interactive) {
        gsap.to(bubble, { overwrite: "auto", scale: 0.4, opacity: 0, duration: 0.3 })
        gsap.to(ring, { overwrite: "auto", scale: 1, opacity: 1, duration: 0.5, ease: "expo.out" })
        setScale(1.15)
      } else {
        gsap.to(bubble, { overwrite: "auto", scale: 0.4, opacity: 0, duration: 0.3 })
        gsap.to(ring, { overwrite: "auto", scale: 0, opacity: 0, duration: 0.4 })
        setScale(1)
      }
    }

    const leaveWindow = () => {
      shown = false
      gsap.to(layer, { opacity: 0, duration: 0.3 })
    }
    // A cross-stitch left where the needle went in; it pops, then fades.
    const stitchMark = (x: number, y: number) => {
      const mark = document.createElement("div")
      mark.className = "absolute left-0 top-0 -ml-[7px] -mt-[7px] size-[14px]"
      mark.innerHTML =
        '<svg viewBox="0 0 14 14" width="14" height="14"><path d="M2 2L12 12M12 2L2 12" stroke="#B88A57" stroke-width="2" stroke-linecap="round"/></svg>'
      layer.insertBefore(mark, layer.firstChild)
      gsap
        .timeline({ onComplete: () => mark.remove() })
        .fromTo(mark, { x, y, scale: 0, rotation: -90 }, { scale: 1, rotation: 0, duration: 0.35, ease: "back.out(3)" })
        .to(mark, { scale: 0.5, autoAlpha: 0, duration: 0.5, ease: "power2.in" }, 0.45)
    }

    // a quick stitch: the needle jabs in and springs back
    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse") stitchMark(e.clientX, e.clientY)
      setScale(0.82, 0.12)
      gsap.to(ring, { overwrite: "auto", scale: "-=0.2", duration: 0.12 })
    }
    const up = (e: PointerEvent) => {
      const interactive = (e.target as Element).closest?.("a, button, [role='button'], [data-cursor], label, summary, select")
      scaleTo(interactive ? 1.15 : 1, 0.5, "back.out(3)")
      gsap.to(ring, { overwrite: "auto", scale: "+=0.2", duration: 0.3, ease: "back.out(3)" })
    }

    gsap.set([ring, bubble], { scale: 0, opacity: 0 })
    gsap.ticker.add(tick)
    window.addEventListener("pointermove", move)
    document.addEventListener("pointerover", over)
    document.documentElement.addEventListener("pointerleave", leaveWindow)
    window.addEventListener("pointerdown", down)
    window.addEventListener("pointerup", up)
    return () => {
      document.documentElement.classList.remove("has-cursor")
      gsap.ticker.remove(tick)
      window.removeEventListener("pointermove", move)
      document.removeEventListener("pointerover", over)
      document.documentElement.removeEventListener("pointerleave", leaveWindow)
      window.removeEventListener("pointerdown", down)
      window.removeEventListener("pointerup", up)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div ref={layerRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[110] opacity-0">
      {/* thread */}
      <svg className="absolute inset-0 h-full w-full overflow-visible">
        <path ref={threadRef} fill="none" stroke="#9E3B33" strokeWidth={1.4} strokeLinecap="round" className="drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)]" />
      </svg>

      {/* ring around the tip over links and buttons */}
      <div ref={ringRef} className="absolute left-0 top-0 -ml-[18px] -mt-[18px] size-9 rounded-full border-[1.5px] border-camel shadow-[0_0_0_4px_rgba(184,138,87,0.12)]" />

      {/* label bubble beside the needle */}
      <div ref={bubbleRef} className="absolute left-0 top-0 origin-top-left">
        <span className="ml-9 mt-9 inline-block whitespace-nowrap rounded-full bg-ink px-4 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-paper shadow-[0_10px_30px_-10px_rgba(18,16,14,0.5)]">
          {label}
        </span>
      </div>

      {/* the needle: drawn pointing up-left; the tip is the hotspot */}
      <div ref={needleRef} className="absolute left-0 top-0" style={{ width: SIZE, height: SIZE, transformOrigin: `${TIP}px ${TIP}px` }}>
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} width={SIZE} height={SIZE} className="overflow-visible drop-shadow-[0_3px_4px_rgba(58,42,32,0.45)]">
          <defs>
            <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#FFF1C9" />
              <stop offset="0.35" stopColor="#E7C376" />
              <stop offset="0.7" stopColor="#B88A3E" />
              <stop offset="1" stopColor="#7E5A22" />
            </linearGradient>
          </defs>
          {/* shaft: a long tapered sliver from tip to rounded head */}
          <path
            d={`M${TIP} ${TIP} L${EYE + 3.6} ${EYE + 0.4} Q${EYE + 6} ${EYE + 6} ${EYE + 0.4} ${EYE + 3.6} Z`}
            fill={`url(#${id}-gold)`}
            stroke="#6B4A1A"
            strokeWidth={0.5}
            strokeLinejoin="round"
          />
          {/* the eye */}
          <ellipse cx={EYE} cy={EYE} rx={2.6} ry={0.95} transform={`rotate(45 ${EYE} ${EYE})`} fill="#3A2A20" />
          {/* glint along the shaft */}
          <path d={`M${TIP + 6} ${TIP + 5} L${EYE - 6} ${EYE - 7.2}`} stroke="#FFF8E1" strokeWidth={0.7} strokeLinecap="round" opacity={0.85} />
        </svg>
      </div>
    </div>
  )
}
