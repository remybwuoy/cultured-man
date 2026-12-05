"use client"

import { useRef } from "react"
import { PillButton } from "@/components/ui/pill-button"
import { FloatingField, Chalk, MeasuringTape, SewingButton, Spool, Scissors } from "@/components/motion/tailor-objects"

export function StylistCta() {
  const ref = useRef<HTMLDivElement>(null)

  // soft spotlight that follows the pointer
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`)
  }

  return (
    <section aria-labelledby="stylist-title" className="container py-24 md:py-36">
      <div
        ref={ref}
        onPointerMove={onMove}
        className="relative overflow-hidden rounded-[32px] bg-stone px-6 py-24 text-center md:rounded-[44px] md:py-36"
        style={{ backgroundImage: "radial-gradient(520px circle at var(--mx, 50%) var(--my, 40%), rgba(255,255,255,0.55), transparent 60%)" }}
        data-reveal="up"
      >
        <FloatingField
          pointerTarget={ref}
          items={[
            { key: "chalk", node: <Chalk />, depth: 1, rotate: -18, style: { left: "6%", top: "14%", width: 92, height: 84 } },
            { key: "tape", node: <MeasuringTape />, depth: 2, rotate: 18, style: { right: "-3%", top: "16%", width: 280, height: 54 }, className: "max-md:hidden" },
            { key: "spool", node: <Spool thread="#3A2A20" />, depth: 1, rotate: -10, style: { right: "9%", bottom: "12%", width: 64, height: 80 } },
            { key: "btn", node: <SewingButton color="#12100E" thread="#D9BE97" />, depth: 3, style: { left: "16%", bottom: "16%", width: 46, height: 46 } },
            { key: "btn2", node: <SewingButton color="#B88A57" />, depth: 2, style: { right: "28%", top: "8%", width: 34, height: 34 }, className: "max-md:hidden" },
            { key: "scissors", node: <Scissors />, depth: 2, rotate: 150, style: { left: "-2%", bottom: "-4%", width: 170, height: 124 }, className: "max-md:hidden" },
          ]}
        />
        <div className="relative z-10 mx-auto max-w-2xl">
          <p className="eyebrow justify-center" data-reveal="fade">
            07 · AI stylist
          </p>
          <h2 id="stylist-title" className="mt-6 text-display-lg font-medium" data-reveal="lines">
            <span className="mask">
              <span>Your personal</span>
            </span>{" "}
            <span className="mask">
              <span>
                <em className="accent">AI stylist.</em>
              </span>
            </span>
          </h2>
          <p className="mx-auto mt-6 max-w-lg leading-relaxed text-mute" data-reveal="up">
            True style goes beyond a well-tailored suit: it&apos;s confidence, sophistication and individuality. Tell us
            about you and the occasion, and we&apos;ll suggest where to begin.
          </p>
          <div className="mt-10 flex justify-center" data-reveal="up" data-reveal-delay="0.1">
            <PillButton href="/ai-stylist" label="Try our AI stylist" magnetic arrow />
          </div>
        </div>
      </div>
    </section>
  )
}
