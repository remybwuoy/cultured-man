"use client"

import { useRef, type ReactNode } from "react"
import { gsap, ScrollTrigger, useGSAP, motionAllowed } from "@/lib/motion"
import { cn } from "@/lib/utils"

/**
 * Endless horizontal ticker. Speeds up with scroll velocity and follows the scroll
 * direction, then eases back to its cruising speed.
 */
export function Marquee({
  children,
  speed = 40,
  className,
  reverse = false,
}: {
  children: ReactNode
  /** seconds per loop at rest */
  speed?: number
  className?: string
  reverse?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (!motionAllowed()) return
      const track = ref.current!.querySelector<HTMLElement>("[data-track]")!
      const loop = gsap.fromTo(track, { xPercent: reverse ? -50 : 0 }, { xPercent: reverse ? 0 : -50, duration: speed, ease: "none", repeat: -1 })
      // start deep into the loop so it can also run backwards (scrolling up) without stalling at 0
      loop.totalTime(speed * 1000)
      const st = ScrollTrigger.create({
        trigger: ref.current,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const boost = gsap.utils.clamp(1, 6, 1 + Math.abs(self.getVelocity()) / 400)
          gsap.to(loop, { timeScale: boost * self.direction, duration: 0.25, overwrite: true })
          gsap.to(loop, { timeScale: self.direction, duration: 1.2, delay: 0.25 })
        },
      })
      return () => {
        st.kill()
        loop.kill()
      }
    },
    { scope: ref, dependencies: [speed, reverse] },
  )

  return (
    <div ref={ref} className={cn("relative flex overflow-hidden", className)}>
      <div data-track className="flex w-max shrink-0 items-center">
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  )
}
