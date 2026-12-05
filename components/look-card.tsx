"use client"

import { useRef, type ReactNode } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowUpRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTilt } from "@/components/motion/use-tilt"
import type { Look } from "@/lib/looks"

type LookCardProps = {
  look: Pick<Look, "id" | "name" | "category" | "image" | "alt" | "summary"> & Partial<Pick<Look, "details" | "isNew">>
  index?: number
  className?: string
  aspect?: string
  sizes?: string
  priority?: boolean
  /** replaces the plain name, e.g. with search highlighting */
  title?: ReactNode
}

/** Outfit card linking to the look's page: tilts toward the pointer, zooms its photo and slides up the details on hover. */
export function LookCard({ look, index, className, aspect = "aspect-[3/4]", sizes = "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw", priority, title }: LookCardProps) {
  const tiltRef = useRef<HTMLDivElement>(null)
  useTilt(tiltRef, 4)

  return (
    <article className={cn("group", className)}>
      <Link prefetch={false}
        href={`/lookbook/${look.id}`}
        data-cursor-label="View"
        aria-label={`${look.name}: view this look`}
        className="block"
      >
        <div ref={tiltRef} className={cn("relative overflow-hidden rounded-[22px] bg-stone will-change-transform", aspect)}>
          <Image
            src={look.image}
            alt={look.alt}
            fill
            sizes={sizes}
            priority={priority}
            className="object-cover transition-transform [transition-duration:1400ms] ease-expo group-hover:scale-[1.07]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-noir/70 via-noir/0 to-noir/0 opacity-60 transition-opacity duration-700 group-hover:opacity-100" />
          {look.isNew && (
            <span className="absolute left-4 top-4 rounded-full bg-paper/90 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.2em] backdrop-blur">
              New
            </span>
          )}
          {typeof index === "number" && (
            <span className="absolute right-4 top-4 font-display text-sm text-paper/90">{String(index + 1).padStart(2, "0")}</span>
          )}
          <div className="on-dark absolute inset-x-0 bottom-0 translate-y-[calc(100%-4.5rem)] p-5 text-paper transition-transform duration-700 ease-expo group-hover:translate-y-0 group-focus-visible:translate-y-0">
            <div className="flex h-10 items-center justify-between gap-3">
              <span className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-paper/80">{look.category}</span>
              <span className="grid size-10 place-items-center rounded-full bg-paper text-ink transition-transform duration-700 ease-expo group-hover:rotate-45">
                <ArrowUpRight className="size-4" />
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-paper/85">{look.details ?? look.summary}</p>
          </div>
        </div>
        <div className="mt-5 flex items-baseline justify-between gap-4">
          <h3 className="text-xl font-medium tracking-tight md:text-2xl">{title ?? look.name}</h3>
        </div>
        <p className="mt-2 max-w-[38ch] text-sm leading-relaxed text-mute">{look.summary}</p>
      </Link>
    </article>
  )
}
