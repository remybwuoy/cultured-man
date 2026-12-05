"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import { cn } from "@/lib/utils"
import { gsap, ScrollTrigger, useGSAP, motionAllowed, scrollToTarget } from "@/lib/motion"
import { FloatingField, MeasuringTape, Pin, SewingButton } from "@/components/motion/tailor-objects"

const angles = [
  { key: "front", label: "Front", image: "/images/brand/look-front.webp", alt: "Black suit from the front", note: "Lapels, closure and shirt cuff, balanced to your proportions." },
  { key: "side", label: "Side", image: "/images/brand/look-side.webp", alt: "Black suit in profile", note: "A clean line from collar to hem, with a drape that moves with you." },
  { key: "back", label: "Back", image: "/images/brand/look-back.webp", alt: "Black suit from the back", note: "Shoulders and back cut to sit smooth across your frame." },
]

export function Angles() {
  const ref = useRef<HTMLElement>(null)
  const stRef = useRef<ScrollTrigger | null>(null)
  const [active, setActive] = useState(0)

  useGSAP(
    () => {
      if (!motionAllowed()) return
      const mm = gsap.matchMedia()
      mm.add("(min-width: 1024px)", () => {
        stRef.current = ScrollTrigger.create({
          trigger: ref.current,
          start: "top top",
          end: "+=180%",
          pin: true,
          scrub: true,
          onUpdate: (self) => {
            setActive(Math.min(angles.length - 1, Math.floor(self.progress * angles.length)))
            gsap.set(ref.current!.querySelector("[data-angle-progress]"), { scaleY: self.progress })
          },
        })
        // the dial turns with the scroll
        gsap.to(ref.current!.querySelector("[data-dial]"), {
          rotate: 240,
          ease: "none",
          scrollTrigger: { trigger: ref.current, start: "top top", end: "+=180%", scrub: true },
        })
        return () => {
          stRef.current = null
        }
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  // On desktop, picking an angle scrolls to it; elsewhere it just switches.
  const select = (i: number) => {
    const st = stRef.current
    if (st) {
      scrollToTarget(st.start + ((st.end - st.start) * (i + 0.5)) / angles.length)
    } else {
      setActive(i)
    }
  }

  return (
    <section ref={ref} id="craft" aria-labelledby="angles-title" className="relative overflow-hidden bg-paper-deep lg:h-[100svh]">
      <div className="container grid h-full items-center gap-12 py-24 lg:grid-cols-2 lg:py-0">
        {/* Copy */}
        <div className="relative z-10 max-w-xl">
          <p className="eyebrow" data-reveal="fade">
            03 · Every angle
          </p>
          <h2 id="angles-title" className="mt-6 text-display-lg font-medium" data-reveal="lines">
            <span className="mask">
              <span>Fit, from</span>
            </span>{" "}
            <span className="mask">
              <span>
                <em className="accent">every</em> angle.
              </span>
            </span>
          </h2>
          <p className="mt-6 max-w-md leading-relaxed text-mute" data-reveal="up">
            See your suit in detail before you commit. Inspect the cut, the stitching and the fit from the front, the
            side and the back.
          </p>

          <div className="mt-12 flex gap-6" data-reveal="up" data-reveal-delay="0.1">
            <div className="relative hidden w-px bg-ink/15 lg:block" aria-hidden="true">
              <span data-angle-progress className="absolute inset-0 origin-top scale-y-0 bg-ink" />
            </div>
            <ol className="flex w-full gap-2 lg:flex-col lg:gap-1" role="tablist" aria-label="Suit angle">
              {angles.map((a, i) => (
                <li key={a.key} className="flex-1">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={active === i}
                    onClick={() => select(i)}
                    className={cn(
                      "w-full rounded-2xl px-4 py-3 text-left transition-all duration-500 ease-expo lg:px-0 lg:py-4",
                      active === i ? "bg-ink text-paper lg:bg-transparent lg:text-ink" : "bg-ink/5 text-ink/60 hover:text-ink lg:bg-transparent",
                    )}
                  >
                    <span className="flex items-baseline gap-4">
                      <span className="font-display text-sm">{String(i + 1).padStart(2, "0")}</span>
                      <span className={cn("font-display text-lg font-medium transition-all duration-500 ease-expo lg:text-3xl", active === i && "lg:translate-x-2")}>
                        {a.label}
                      </span>
                    </span>
                    <span
                      className={cn(
                        "hidden overflow-hidden pl-9 text-sm leading-relaxed text-mute transition-all duration-700 ease-expo lg:block",
                        active === i ? "max-h-20 pt-2 opacity-100" : "max-h-0 opacity-0",
                      )}
                    >
                      {a.note}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <p className="mt-6 text-sm leading-relaxed text-mute lg:hidden" aria-live="polite">
            {angles[active].note}
          </p>
        </div>

        {/* Stage */}
        <div className="relative mx-auto aspect-[4/5] w-full max-w-[30rem] lg:max-w-none lg:h-[78svh] lg:w-auto">
          <div data-dial className="spin-slow absolute inset-[-6%] rounded-full border border-dashed border-ink/20" style={{ ["--spin" as string]: "60s" }} aria-hidden="true">
            <span className="absolute left-1/2 top-0 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-camel" />
            <span className="absolute bottom-0 left-1/2 size-2 -translate-x-1/2 translate-y-1/2 rounded-full bg-ink/40" />
            <span className="absolute left-0 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink/40" />
            <span className="absolute right-0 top-1/2 size-2 -translate-y-1/2 translate-x-1/2 rounded-full bg-ink/40" />
          </div>
          <div className="absolute inset-[6%] rounded-full bg-stone" aria-hidden="true" />
          <div className="absolute inset-0 overflow-hidden rounded-[40%_40%_28px_28px/30%_30%_28px_28px]" data-reveal="clip">
            {angles.map((a, i) => (
              <Image
                key={a.key}
                src={a.image}
                alt={a.alt}
                fill
                sizes="(min-width: 1024px) 40vw, 90vw"
                className={cn(
                  "object-cover object-top transition-[opacity,transform,filter] duration-700 ease-expo",
                  active === i ? "scale-100 opacity-100 blur-0" : "scale-[1.04] opacity-0 blur-sm",
                )}
              />
            ))}
          </div>
          <span className="absolute -right-2 bottom-10 rounded-full bg-ink px-4 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-paper md:-right-6">
            360° view · {angles[active].label}
          </span>
          <FloatingField
            items={[
              { key: "tape", node: <MeasuringTape />, depth: 1, rotate: 74, style: { left: "-14%", top: "18%", width: 250, height: 48 }, className: "max-md:hidden" },
              { key: "btn", node: <SewingButton color="#12100E" thread="#D9BE97" />, depth: 2, style: { right: "-6%", top: "8%", width: 58, height: 58 } },
              { key: "pin", node: <Pin />, depth: 2, rotate: -24, style: { right: "4%", top: "46%", width: 16, height: 64 } },
            ]}
          />
        </div>
      </div>
    </section>
  )
}
