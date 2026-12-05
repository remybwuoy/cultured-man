"use client"

import { Fragment, useRef } from "react"
import Image from "next/image"
import { gsap, useGSAP, motionAllowed } from "@/lib/motion"
import { PillButton } from "@/components/ui/pill-button"

const lead = "The Cultured Man is a luxury menswear house,"
const rest =
  "blending traditional craftsmanship with contemporary design and the rich heritage of Africa. You don't just wear one of our suits. You experience the art of tailored elegance."

/** Each word in its own span so the scroll scrub can fill them one by one. */
const words = (text: string) =>
  text.split(" ").map((w, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="w">{w}</span>
    </Fragment>
  ))

export function Statement() {
  const ref = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (!motionAllowed()) return
      gsap.fromTo(
        ".w",
        { opacity: 0.16 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: "none",
          scrollTrigger: { trigger: ref.current!.querySelector(".statement-text"), start: "top 80%", end: "bottom 45%", scrub: true },
        },
      )
    },
    { scope: ref },
  )

  return (
    <section ref={ref} aria-labelledby="statement-label" className="container py-28 md:py-40">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] lg:gap-20">
        <div className="flex flex-col justify-between gap-10">
          <p id="statement-label" className="eyebrow" data-reveal="fade">
            01 · The house
          </p>
          <div className="relative hidden aspect-[4/5] w-full max-w-[15rem] overflow-hidden rounded-3xl lg:block" data-reveal="clip">
            <Image src="/images/brand/hero-4.webp" alt="Camel overcoat in the atelier" fill sizes="240px" className="object-cover object-[75%_50%]" />
          </div>
        </div>
        <div>
          <p className="statement-text text-display-md font-medium leading-[1.12]">
            <span className="text-ink">{words(lead)}</span> {words(rest)}
          </p>
          <div className="mt-12 flex flex-wrap items-center gap-6" data-reveal="up">
            <PillButton href="/about" label="Our story" variant="ghost" arrow />
            <span className="text-sm text-mute">Suits · Ceremonial wear · Neckties, bow ties, cufflinks &amp; socks</span>
          </div>
        </div>
      </div>
    </section>
  )
}
