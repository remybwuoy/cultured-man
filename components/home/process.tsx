"use client"

import { useRef } from "react"
import { gsap, useGSAP, motionAllowed } from "@/lib/motion"
import { PillButton } from "@/components/ui/pill-button"

const steps = [
  { title: "Consultation", text: "Meet us at the atelier, or start with our AI stylist. We talk occasion, lifestyle and the details you love." },
  { title: "Measurements", text: "A full set of measurements, with notes on your posture and preferences, so the pattern is yours alone." },
  { title: "Fabric & design", text: "Choose your cloth, lapels, linings and finishing touches, down to accessories infused with African artistry." },
  { title: "Fittings", text: "Your garment is refined over fittings until it sits exactly as it should." },
  { title: "Collection", text: "Collect a piece made for you, and come back to us whenever it needs care." },
]

export function Process() {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      if (!motionAllowed()) return
      const list = ref.current!.querySelector("[data-steps]")
      gsap.fromTo(
        "[data-step-line]",
        { scaleY: 0 },
        { scaleY: 1, ease: "none", scrollTrigger: { trigger: list, start: "top 65%", end: "bottom 65%", scrub: true } },
      )
      gsap.utils.toArray<HTMLElement>("[data-step]").forEach((step) => {
        gsap.fromTo(
          step.querySelector("[data-step-dot]"),
          { scale: 0.4, backgroundColor: "#E6DFD4" },
          { scale: 1, backgroundColor: "#12100E", ease: "back.out(3)", duration: 0.5, scrollTrigger: { trigger: step, start: "top 65%", toggleActions: "play none none reverse" } },
        )
      })
    },
    { scope: ref },
  )

  return (
    <section ref={ref} id="process" aria-labelledby="process-title" className="container py-24 md:py-36">
      <div className="grid gap-16 lg:grid-cols-2 lg:gap-24">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <p className="eyebrow" data-reveal="fade">
            05 · The process
          </p>
          <h2 id="process-title" className="mt-6 text-display-lg font-medium" data-reveal="lines">
            <span className="mask">
              <span>From first fitting</span>
            </span>{" "}
            <span className="mask">
              <span>
                to final <em className="accent">stitch.</em>
              </span>
            </span>
          </h2>
          <p className="mt-6 max-w-md leading-relaxed text-mute" data-reveal="up">
            Bespoke is a conversation, not a transaction. Here is how a piece comes to life.
          </p>
          <div className="mt-10" data-reveal="up" data-reveal-delay="0.1">
            <PillButton href="/contact" label="Start with a consultation" magnetic arrow />
          </div>
        </div>

        <ol data-steps className="relative">
          <span className="absolute bottom-6 left-[1.1rem] top-6 w-px bg-ink/10" aria-hidden="true">
            <span data-step-line className="absolute inset-0 origin-top bg-ink" />
          </span>
          {steps.map((s, i) => (
            <li key={s.title} data-step className="relative grid grid-cols-[2.25rem_1fr] gap-6 pb-14 last:pb-0 md:gap-10">
              <span className="relative z-10 mt-1 grid size-9 place-items-center rounded-full bg-paper">
                <span data-step-dot className="size-3 rounded-full bg-ink" />
              </span>
              <div data-reveal="up">
                <span className="font-display text-sm text-mute">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-2 text-display-sm font-medium">{s.title}</h3>
                <p className="mt-3 max-w-md leading-relaxed text-mute">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
