"use client"

import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react"
import { gsap, ScrollTrigger, motionAllowed, pointerFx, whenCurtainOpen } from "@/lib/motion"
import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------ objects */
/* Hand-drawn SVG tailoring props used as floating decoration. All aria-hidden. */

export function SewingButton({ color = "#B88A57", thread = "#12100E", threaded = true }: { color?: string; thread?: string; threaded?: boolean }) {
  const id = useId().replace(/:/g, "")
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      <circle cx="50" cy="50" r="48" fill={color} />
      <circle cx="50" cy="50" r="48" fill={`url(#sheen-${id})`} />
      <circle cx="50" cy="50" r="35" fill="#000" opacity="0.08" />
      <circle cx="50" cy="50" r="35" fill="none" stroke="#000" strokeOpacity="0.18" strokeWidth="2.5" />
      {[[39, 39], [61, 39], [39, 61], [61, 61]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="5.5" fill="#000" opacity="0.45" />
      ))}
      {threaded && (
        <g stroke={thread} strokeWidth="3.4" strokeLinecap="round" opacity="0.9">
          <line x1="39" y1="39" x2="61" y2="61" />
          <line x1="61" y1="39" x2="39" y2="61" />
        </g>
      )}
      <path d="M18 34 A36 36 0 0 1 46 12" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="4" strokeLinecap="round" />
      <defs>
        <radialGradient id={`sheen-${id}`} cx="0.3" cy="0.25" r="0.9">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.18" />
        </radialGradient>
      </defs>
    </svg>
  )
}

export function NeedleThread({ thread = "#8A6238" }: { thread?: string }) {
  const id = useId().replace(/:/g, "")
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={`steel-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F2EEE8" />
          <stop offset="0.5" stopColor="#A8A29A" />
          <stop offset="1" stopColor="#6E6861" />
        </linearGradient>
      </defs>
      <path
        data-thread
        d="M156 46 C 118 18, 70 52, 104 86 S 176 150, 122 176 S 34 160, 58 118"
        fill="none"
        stroke={thread}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path d="M163 33 L170 40 L52 168 L47 170 L48 165 Z" fill={`url(#steel-${id})`} />
      <ellipse cx="160" cy="43" rx="2.2" ry="6.5" transform="rotate(43 160 43)" fill="#F5F1EA" stroke="#6E6861" strokeWidth="1" />
    </svg>
  )
}

export function MeasuringTape() {
  const ticks = Array.from({ length: 39 }, (_, i) => i)
  return (
    <svg viewBox="0 0 330 64" className="h-full w-full" aria-hidden="true">
      <rect x="0" y="6" width="330" height="52" rx="4" fill="#E9D8B4" />
      <rect x="0" y="6" width="330" height="52" rx="4" fill="url(#tape-shade)" />
      <rect x="0" y="4" width="16" height="56" rx="3" fill="#8E867C" />
      <rect x="3" y="8" width="10" height="48" rx="2" fill="#B9B2A8" />
      {ticks.map((i) => {
        const x = 24 + i * 8
        const major = i % 5 === 0
        return (
          <g key={i}>
            <line x1={x} y1="6" x2={x} y2={major ? 24 : 15} stroke="#12100E" strokeWidth={major ? 1.6 : 1} />
            {major && (
              <text x={x + 2.5} y="40" fontSize="11" fontFamily="var(--font-montserrat)" fontWeight="600" fill="#12100E">
                {i / 5 + 1}
              </text>
            )}
          </g>
        )
      })}
      <defs>
        <linearGradient id="tape-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#000" stopOpacity="0.12" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function Scissors() {
  const id = useId().replace(/:/g, "")
  const blade = (
    <>
      <path d="M-6 -5 L104 -1.5 Q110 0 104 1.5 L-6 7 Z" fill={`url(#blade-${id})`} />
      <path d="M0 2 L-36 16" stroke="#12100E" strokeWidth="8" strokeLinecap="round" />
      <circle cx="-52" cy="23" r="17" fill="none" stroke="#12100E" strokeWidth="7" />
    </>
  )
  return (
    <svg viewBox="0 0 220 160" className="h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={`blade-${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7C766F" />
          <stop offset="0.4" stopColor="#E8E3DC" />
          <stop offset="1" stopColor="#A8A29A" />
        </linearGradient>
      </defs>
      <g transform="translate(96 80)">
        <g transform="rotate(-15)">{blade}</g>
        <g transform="rotate(15) scale(1 -1)">{blade}</g>
        <circle r="4.5" fill="#B88A57" stroke="#12100E" strokeWidth="1.5" />
      </g>
    </svg>
  )
}

export function Spool({ thread = "#6E2A2A" }: { thread?: string }) {
  return (
    <svg viewBox="0 0 120 150" className="h-full w-full overflow-visible" aria-hidden="true">
      <rect x="24" y="24" width="72" height="102" fill={thread} />
      {Array.from({ length: 16 }, (_, i) => (
        <line key={i} x1="24" x2="96" y1={28 + i * 6.2} y2={30 + i * 6.2} stroke="#000" strokeOpacity="0.22" strokeWidth="1.4" />
      ))}
      <rect x="24" y="24" width="20" height="102" fill="#fff" opacity="0.12" />
      <rect x="8" y="8" width="104" height="18" rx="7" fill="#8A6238" />
      <rect x="8" y="124" width="104" height="18" rx="7" fill="#7A5530" />
      <rect x="8" y="8" width="104" height="6" rx="3" fill="#fff" opacity="0.18" />
      <path d="M96 64 C 128 70, 112 104, 140 116" fill="none" stroke={thread} strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

export function Pin({ color = "#B88A57" }: { color?: string }) {
  return (
    <svg viewBox="0 0 40 150" className="h-full w-full" aria-hidden="true">
      <line x1="20" y1="28" x2="20" y2="146" stroke="#9C968F" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="20" cy="18" r="13" fill={color} />
      <circle cx="15.5" cy="13.5" r="4" fill="#fff" opacity="0.45" />
    </svg>
  )
}

export function FabricSwatch({ base = "#3A2A20", weave = "#B88A57" }: { base?: string; weave?: string }) {
  const id = useId().replace(/:/g, "")
  // pinked (zig-zag) edge all the way round
  const t = 7
  const pts: string[] = []
  for (let x = 6; x <= 154; x += t * 2) pts.push(`${x},6`, `${Math.min(x + t, 154)},12`)
  for (let y = 6; y <= 154; y += t * 2) pts.push(`154,${y}`, `148,${Math.min(y + t, 154)}`)
  for (let x = 154; x >= 6; x -= t * 2) pts.push(`${x},154`, `${Math.max(x - t, 6)},148`)
  for (let y = 154; y >= 6; y -= t * 2) pts.push(`6,${y}`, `12,${Math.max(y - t, 6)}`)
  return (
    <svg viewBox="0 0 160 160" className="h-full w-full" aria-hidden="true">
      <defs>
        <pattern id={`hb-${id}`} width="14" height="14" patternUnits="userSpaceOnUse">
          <rect width="14" height="14" fill={base} />
          <path d="M0 0 L7 7 M7 7 L14 0 M0 7 L7 14 M7 14 L14 7" stroke={weave} strokeOpacity="0.38" strokeWidth="1.6" />
        </pattern>
      </defs>
      <polygon points={pts.join(" ")} fill={`url(#hb-${id})`} />
      <polygon points={pts.join(" ")} fill={`url(#light-${id})`} />
      <defs>
        <linearGradient id={`light-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.14" />
          <stop offset="1" stopColor="#000" stopOpacity="0.2" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function Chalk() {
  return (
    <svg viewBox="0 0 120 110" className="h-full w-full" aria-hidden="true">
      <path d="M60 8 Q66 8 69 13 L112 88 Q115 94 110 98 Q107 100 102 100 L18 100 Q12 100 9 96 Q7 91 10 86 L51 13 Q54 8 60 8 Z" fill="#F3EEE6" />
      <path d="M60 8 Q66 8 69 13 L112 88 Q115 94 110 98 L60 70 Z" fill="#000" opacity="0.06" />
      <path d="M22 92 L98 92" stroke="#D8CFC2" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export function Thimble() {
  const id = useId().replace(/:/g, "")
  return (
    <svg viewBox="0 0 100 110" className="h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={`th-${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8F8A83" />
          <stop offset="0.35" stopColor="#ECE7E0" />
          <stop offset="0.7" stopColor="#B4AEA6" />
          <stop offset="1" stopColor="#7A746D" />
        </linearGradient>
      </defs>
      {/* body: a tapered cup with a domed top */}
      <path d="M22 96 L28 30 Q30 8 50 8 Q70 8 72 30 L78 96 Z" fill={`url(#th-${id})`} />
      {/* dimples */}
      {Array.from({ length: 5 }, (_, row) =>
        Array.from({ length: 5 }, (_, col) => (
          <circle key={`${row}-${col}`} cx={34 + col * 8 + (row % 2) * 4} cy={22 + row * 11} r="1.9" fill="#5E5852" opacity="0.45" />
        )),
      )}
      {/* rolled rim */}
      <rect x="17" y="88" width="66" height="13" rx="6.5" fill="#B88A57" />
      <rect x="17" y="88" width="66" height="4" rx="2" fill="#fff" opacity="0.3" />
    </svg>
  )
}

/* ------------------------------------------------------------------ field */

export type FloatingItem = {
  key: string
  node: ReactNode
  /** position and size of the object within the field */
  style: CSSProperties
  /** 1 = nearest (sharp, most parallax) … 3 = farthest (soft, least) */
  depth?: 1 | 2 | 3
  rotate?: number
  /** idle drift periods */
  dx?: string
  dy?: string
  /** direction it flies off when the parent scatters the field, in viewport fractions */
  out?: [number, number]
  className?: string
}

const PARALLAX = { 1: 34, 2: 20, 3: 10 } as const
/** how far each depth travels against the scroll, in px either side */
const SCROLL_TRAVEL = { 1: 90, 2: 55, 3: 25 } as const
/** how close the pointer gets before an object shies away, beyond the object's own radius */
const REPEL_REACH = 120
const REPEL_PUSH = 46

/**
 * A layer of floating objects. Each drifts on its own, follows the pointer by depth and
 * shies away (with a little spin) when the pointer comes close. Optionally they pop in when
 * the field scrolls into view (`appear`) and travel against the scroll by depth (`scroll`).
 * Parents can scatter `.frag` elements on scroll using their `data-out` vectors (the hero
 * does), so leave `scroll` off there.
 */
export function FloatingField({
  items,
  className,
  pointerTarget,
  appear = false,
  scroll = false,
}: {
  items: FloatingItem[]
  className?: string
  /** element whose pointer movement drives the parallax (defaults to the window) */
  pointerTarget?: React.RefObject<HTMLElement | null>
  /** pop the objects in, one by one, when the field scrolls into view */
  appear?: boolean
  /** objects travel against the scroll, nearer ones further */
  scroll?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)

  // Pointer: depth parallax plus a repel from the pointer.
  useEffect(() => {
    const root = ref.current
    if (!root || !pointerFx()) return
    const pars = Array.from(root.querySelectorAll<HTMLElement>(".frag")).map((frag) => {
      const par = frag.querySelector<HTMLElement>(".par")!
      const d = PARALLAX[(Number(frag.dataset.depth) || 2) as 1 | 2 | 3]
      return {
        frag,
        d,
        rect: null as DOMRect | null,
        x: gsap.quickTo(par, "x", { duration: 1.3, ease: "power3" }),
        y: gsap.quickTo(par, "y", { duration: 1.3, ease: "power3" }),
        r: gsap.quickTo(par, "rotation", { duration: 1.6, ease: "power3" }),
      }
    })
    // Object positions are measured at most once per scroll/resize, not on every move.
    let stale = true
    const markStale = () => (stale = true)
    const area = pointerTarget?.current ?? null
    const target: HTMLElement | Window = area ?? window
    const move = (e: Event) => {
      const { clientX, clientY } = e as PointerEvent
      const box = root.getBoundingClientRect()
      if (box.bottom < 0 || box.top > window.innerHeight) return
      if (stale) {
        pars.forEach((p) => (p.rect = p.frag.getBoundingClientRect()))
        stale = false
      }
      const nx = clientX / window.innerWidth - 0.5
      const ny = clientY / window.innerHeight - 0.5
      pars.forEach((p) => {
        let rx = 0
        let ry = 0
        const r = p.rect!
        const dx = r.left + r.width / 2 - clientX
        const dy = r.top + r.height / 2 - clientY
        const dist = Math.hypot(dx, dy) || 1
        const reach = Math.max(r.width, r.height) / 2 + REPEL_REACH
        if (dist < reach) {
          const f = (1 - dist / reach) ** 2 * REPEL_PUSH
          rx = (dx / dist) * f
          ry = (dy / dist) * f
        }
        p.x(-nx * p.d + rx)
        p.y(-ny * p.d + ry)
        p.r(rx * 0.6)
      })
    }
    const leave = () => pars.forEach((p) => (p.x(0), p.y(0), p.r(0)))
    target.addEventListener("pointermove", move)
    area?.addEventListener("pointerleave", leave)
    window.addEventListener("scroll", markStale, { passive: true })
    window.addEventListener("resize", markStale)
    return () => {
      target.removeEventListener("pointermove", move)
      area?.removeEventListener("pointerleave", leave)
      window.removeEventListener("scroll", markStale)
      window.removeEventListener("resize", markStale)
    }
  }, [pointerTarget])

  // Scroll: pop in on arrival, then travel against the scroll by depth.
  useEffect(() => {
    const root = ref.current
    if (!root || !motionAllowed() || (!appear && !scroll)) return
    const frags = Array.from(root.querySelectorAll<HTMLElement>(".frag"))
    const pops = frags.map((f) => f.querySelector<HTMLElement>(".pop")!)
    const triggers: ScrollTrigger[] = []
    if (appear) gsap.set(pops, { scale: 0, rotation: -50, autoAlpha: 0 })
    const cancel = whenCurtainOpen(() => {
      if (appear) {
        triggers.push(
          ScrollTrigger.create({
            trigger: root,
            start: "top 85%",
            once: true,
            onEnter: () =>
              gsap.to(pops, { scale: 1, rotation: 0, autoAlpha: 1, duration: 1.2, ease: "back.out(1.9)", stagger: { each: 0.09, from: "random" } }),
          }),
        )
      }
      if (scroll) {
        frags.forEach((frag) => {
          const travel = SCROLL_TRAVEL[(Number(frag.dataset.depth) || 2) as 1 | 2 | 3]
          const tween = gsap.fromTo(
            frag,
            { y: travel },
            { y: -travel, ease: "none", scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: 0.6 } },
          )
          if (tween.scrollTrigger) triggers.push(tween.scrollTrigger)
        })
      }
    })
    return () => {
      cancel()
      triggers.forEach((t) => t.kill())
    }
  }, [appear, scroll])

  return (
    <div ref={ref} aria-hidden="true" className={cn("pointer-events-none absolute inset-0", className)}>
      {items.map((it) => (
        <div
          key={it.key}
          className={cn("frag absolute will-change-transform", it.className)}
          style={it.style}
          data-depth={it.depth ?? 2}
          data-out={(it.out ?? [0, -1]).join(",")}
        >
          <div className="par h-full w-full will-change-transform">
            <div className="pop h-full w-full">
              <div
                className={cn(
                  "drift h-full w-full",
                  it.depth === 2 && "blur-[1px]",
                  it.depth === 3 && "opacity-80 blur-[2.5px]",
                )}
                style={{ "--dx": it.dx ?? "12s", "--dy": it.dy ?? "15s" } as CSSProperties}
              >
                <div
                  className="h-full w-full [filter:drop-shadow(0_22px_26px_rgba(58,42,32,0.28))]"
                  style={{ transform: `rotate(${it.rotate ?? 0}deg)` }}
                >
                  {it.node}
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
