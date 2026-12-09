"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowUp } from "lucide-react"
import { useMagnetic } from "@/components/motion/use-magnetic"
import { scrollToTarget } from "@/lib/motion"
import { cn } from "@/lib/utils"

/**
 * Floating button that stays in the corner of every page once the visitor has scrolled a little.
 * A camel ring around it fills as the page is read.
 */
export function BackToTop() {
  const ref = useRef<HTMLButtonElement>(null)
  const ringRef = useRef<SVGCircleElement>(null)
  const [shown, setShown] = useState(false)
  useMagnetic(ref, 0.3)

  useEffect(() => {
    const onScroll = () => {
      setShown(window.scrollY > window.innerHeight * 0.6)
      const max = document.documentElement.scrollHeight - window.innerHeight
      ringRef.current?.style.setProperty("stroke-dashoffset", String(1 - (max > 0 ? Math.min(1, window.scrollY / max) : 0)))
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    // The wrapper animates in and out; the button's own transform belongs to the magnetic pull.
    <div
      className={cn(
        "fixed bottom-4 right-4 z-30 transition-all duration-500 ease-expo md:bottom-8 md:right-8",
        shown ? "visible translate-y-0 opacity-100" : "invisible translate-y-6 opacity-0",
      )}
    >
      <button
        ref={ref}
        type="button"
        onClick={() => scrollToTarget(0)}
        aria-label="Back to top"
        // the paper border keeps it visible over the dark footer
        className="group relative grid size-12 place-items-center rounded-full border border-paper/25 bg-ink text-paper shadow-[0_16px_40px_-16px_rgba(18,16,14,0.6)] md:size-14"
      >
        {/* reading progress */}
        <svg viewBox="0 0 48 48" className="pointer-events-none absolute -inset-[5px] size-[calc(100%+10px)] -rotate-90" aria-hidden="true">
          <circle cx="24" cy="24" r="23" fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1.5" className="text-ink" />
          <circle ref={ringRef} cx="24" cy="24" r="23" fill="none" stroke="#B88A57" strokeWidth="1.5" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
        </svg>
        {/* the arrow flies out the top and a fresh one rises from below */}
        <span className="relative block size-5 overflow-hidden">
          <ArrowUp className="absolute inset-0 size-5 transition-transform duration-500 ease-expo group-hover:-translate-y-full" strokeWidth={1.8} />
          <ArrowUp className="absolute inset-0 size-5 translate-y-full transition-transform duration-500 ease-expo group-hover:translate-y-0" strokeWidth={1.8} />
        </span>
      </button>
    </div>
  )
}
