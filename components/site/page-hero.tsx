import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { HeroObjects, type HeroDecor } from "@/components/motion/floating-sets"

/**
 * Inner-page opening: eyebrow, a headline whose lines rise out of masks, and a lede.
 * Pass `lines` as separate nodes; use <em className="accent"> for the italic accent word.
 * `decor` picks the floating tailoring objects on the right (`false` for none).
 */
export function PageHero({
  eyebrow,
  lines,
  lede,
  children,
  className,
  titleId = "page-title",
  decor = "tools",
}: {
  eyebrow: string
  lines: ReactNode[]
  lede?: ReactNode
  children?: ReactNode
  className?: string
  titleId?: string
  decor?: HeroDecor | false
}) {
  return (
    <section aria-labelledby={titleId} className={cn("container relative pb-16 pt-36 md:pb-24 md:pt-48", className)}>
      {decor && <HeroObjects set={decor} />}
      <p className="eyebrow relative" data-reveal="fade">
        {eyebrow}
      </p>
      <h1 id={titleId} className="relative mt-6 max-w-5xl text-display-xl font-medium" data-reveal="lines">
        {lines.map((line, i) => (
          <span key={i}>
            <span className="mask">
              <span>{line}</span>
            </span>
            {i < lines.length - 1 && " "}
          </span>
        ))}
      </h1>
      {(lede || children) && (
        <div className="relative mt-10 grid gap-8 md:grid-cols-[minmax(0,32rem)_1fr] md:items-end">
          {lede && (
            <p className="text-lg leading-relaxed text-mute" data-reveal="up" data-reveal-delay="0.15">
              {lede}
            </p>
          )}
          {children && (
            <div className="md:justify-self-end" data-reveal="up" data-reveal-delay="0.25">
              {children}
            </div>
          )}
        </div>
      )}
    </section>
  )
}
