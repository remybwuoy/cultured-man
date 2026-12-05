"use client"

import { useRef, useState } from "react"
import { cn } from "@/lib/utils"
import { gsap, EXPO, motionAllowed, ScrollTrigger } from "@/lib/motion"
import { categories, categorySlug, looks, type Category } from "@/lib/looks"
import { LookCard } from "@/components/look-card"

const filters: ("All" | Category)[] = ["All", ...categories]

/**
 * The full lookbook with category filters; cards fade and rise when the filter changes.
 * The filter is kept in the address (/lookbook?category=black-tie) so it can be linked to.
 */
export function LookbookGrid({ initial }: { initial?: Category }) {
  const [filter, setFilter] = useState<(typeof filters)[number]>(initial ?? "All")
  const gridRef = useRef<HTMLDivElement>(null)
  const shown = filter === "All" ? looks : looks.filter((l) => l.category === filter)

  const choose = (f: (typeof filters)[number]) => {
    if (f === filter) return
    const url = f === "All" ? "/lookbook" : `/lookbook?category=${categorySlug(f)}`
    window.history.replaceState(window.history.state, "", url)
    const grid = gridRef.current
    if (!grid || !motionAllowed()) return setFilter(f)
    gsap.to(grid.children, {
      opacity: 0,
      y: 24,
      duration: 0.35,
      stagger: 0.03,
      ease: "power2.in",
      onComplete: () => {
        setFilter(f)
        requestAnimationFrame(() => {
          gsap.fromTo(grid.children, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.06, ease: EXPO })
          ScrollTrigger.refresh()
        })
      },
    })
  }

  return (
    <>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category" data-reveal="up">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => choose(f)}
            className={cn(
              "rounded-full border px-5 py-2.5 text-sm transition-all duration-500 ease-expo",
              filter === f ? "border-ink bg-ink text-paper" : "border-ink/20 hover:border-ink",
            )}
          >
            {f}
          </button>
        ))}
      </div>
      <div ref={gridRef} className="mt-14 grid gap-x-6 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((look, i) => (
          <div key={look.id} className={cn(shown.length > 2 && i % 3 === 1 && "lg:mt-16")}>
            <LookCard look={look} priority={i < 3} />
          </div>
        ))}
      </div>
    </>
  )
}
