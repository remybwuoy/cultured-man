"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowUpRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { gsap, pointerFx } from "@/lib/motion"

const rows = [
  {
    title: "Corporate",
    text: "Boardroom-ready tailoring that commands the room.",
    href: "/lookbook?category=corporate",
    image: "/images/brand/look-pinstripe.webp",
    alt: "Dark pinstripe suit with an amber tie",
  },
  {
    title: "Bridal & nuptials",
    text: "For the groom, his party and every guest worth remembering.",
    href: "/search?q=Wedding",
    image: "/images/brand/group.webp",
    alt: "A group of men laughing together in burgundy and navy suits",
  },
  {
    title: "Red carpet",
    text: "Statement dinner jackets made to be photographed.",
    href: "/lookbook?category=red-carpet",
    image: "/images/brand/look-floral-tux.webp",
    alt: "Blue floral jacquard dinner jacket",
  },
  {
    title: "Accessories",
    text: "Neckties, bow ties, cufflinks and socks with African artistry.",
    href: "/contact?interest=accessories",
    image: "/images/brand/hero-2.webp",
    alt: "Camel jacket with an African-print sleeve and matching bag",
  },
]

export function Occasions() {
  const listRef = useRef<HTMLUListElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const [hovered, setHovered] = useState<number | null>(null)
  const [fx, setFx] = useState(false)

  useEffect(() => setFx(pointerFx()), [])

  // The preview follows the pointer with a little lag and leans into the movement.
  useEffect(() => {
    if (!fx) return
    const list = listRef.current!
    const preview = previewRef.current!
    const xTo = gsap.quickTo(preview, "x", { duration: 0.7, ease: "power3" })
    const yTo = gsap.quickTo(preview, "y", { duration: 0.7, ease: "power3" })
    const rTo = gsap.quickTo(preview, "rotate", { duration: 0.9, ease: "power3" })
    let lastX = 0
    const move = (e: PointerEvent) => {
      xTo(e.clientX)
      yTo(e.clientY)
      rTo(gsap.utils.clamp(-10, 10, (e.clientX - lastX) * 0.6))
      lastX = e.clientX
    }
    list.addEventListener("pointermove", move)
    return () => list.removeEventListener("pointermove", move)
  }, [fx])

  useEffect(() => {
    if (!fx) return
    gsap.to(previewRef.current, {
      scale: hovered === null ? 0.6 : 1,
      opacity: hovered === null ? 0 : 1,
      duration: 0.6,
      ease: "expo.out",
    })
  }, [hovered, fx])

  return (
    <section id="occasions" aria-labelledby="occasions-title" className="container py-24 md:py-36">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow" data-reveal="fade">
            04 · Occasions
          </p>
          <h2 id="occasions-title" className="mt-6 text-display-lg font-medium" data-reveal="lines">
            <span className="mask">
              <span>Dressed for</span>
            </span>{" "}
            <span className="mask">
              <span>
                the <em className="accent">moment.</em>
              </span>
            </span>
          </h2>
        </div>
        <p className="max-w-sm leading-relaxed text-mute" data-reveal="up">
          Whatever the occasion, we tailor to it. Start with the moment and we&apos;ll take it from there.
        </p>
      </div>

      <ul ref={listRef} className="mt-16 border-t border-ink/15" onPointerLeave={() => setHovered(null)}>
        {rows.map((row, i) => (
          <li key={row.title} className="border-b border-ink/15" data-reveal="up" data-reveal-delay={String(i * 0.06)}>
            <Link prefetch={false}
              href={row.href}
              onPointerEnter={() => setHovered(i)}
              onFocus={() => setHovered(i)}
              onBlur={() => setHovered(null)}
              data-cursor="hover"
              className="group grid grid-cols-[auto_1fr_auto] items-center gap-5 py-7 md:grid-cols-[4rem_1.2fr_1fr_auto] md:gap-8 md:py-10"
            >
              <span className="font-display text-sm text-mute">{String(i + 1).padStart(2, "0")}</span>
              <span
                className={cn(
                  "font-display text-[clamp(1.75rem,4.4vw,4rem)] font-medium leading-none tracking-tight transition-all duration-700 ease-expo md:group-hover:translate-x-4",
                  hovered !== null && hovered !== i && "md:opacity-30",
                )}
              >
                {row.title}
              </span>
              <span className={cn("hidden text-mute transition-opacity duration-500 md:block", hovered !== null && hovered !== i && "opacity-30")}>
                {row.text}
              </span>
              <span className="grid size-12 place-items-center rounded-full border border-ink/20 transition-all duration-700 ease-expo group-hover:rotate-45 group-hover:border-ink group-hover:bg-ink group-hover:text-paper">
                <ArrowUpRight className="size-5" />
              </span>
              {/* inline thumbnail for touch screens */}
              <span className="relative col-span-3 aspect-[16/9] overflow-hidden rounded-2xl md:hidden">
                <Image src={row.image} alt={row.alt} fill sizes="90vw" className="object-cover" />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {/* Floating preview (fine pointers) */}
      {fx && (
        <div
          ref={previewRef}
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-30 -ml-[11rem] -mt-[8rem] h-[16rem] w-[22rem] scale-50 overflow-hidden rounded-[22px] opacity-0 shadow-[0_40px_80px_-30px_rgba(18,16,14,0.6)]"
        >
          {rows.map((row, i) => (
            <Image
              key={row.title}
              src={row.image}
              alt=""
              fill
              sizes="352px"
              className={cn("object-cover transition-[opacity,transform] duration-700 ease-expo", hovered === i ? "scale-100 opacity-100" : "scale-110 opacity-0")}
            />
          ))}
        </div>
      )}
    </section>
  )
}
