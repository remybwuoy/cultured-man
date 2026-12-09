"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowUp } from "lucide-react"
import { useMagnetic } from "@/components/motion/use-magnetic"
import { scrollToTarget } from "@/lib/motion"
import { cn } from "@/lib/utils"

/** Floating button that stays in the corner of every page once the visitor has scrolled a little. */
export function BackToTop() {
  const ref = useRef<HTMLButtonElement>(null)
  const [shown, setShown] = useState(false)
  useMagnetic(ref, 0.3)

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > window.innerHeight * 0.6)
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
        className="group grid size-12 place-items-center rounded-full border border-paper/25 bg-ink text-paper shadow-[0_16px_40px_-16px_rgba(18,16,14,0.6)] md:size-14"
      >
        <ArrowUp className="size-5 transition-transform duration-500 ease-expo group-hover:-translate-y-1" strokeWidth={1.8} />
      </button>
    </div>
  )
}
