import { Fragment } from "react"
import { Marquee } from "@/components/motion/marquee"
import { SewingButton } from "@/components/motion/tailor-objects"

const words = ["Bespoke suits", "Ceremonial wear", "Tuxedos & blazers", "African artistry", "Hand-finished details", "Made to measure"]

export function Ticker() {
  return (
    <section aria-label="What we make" className="border-y border-ink/10 bg-paper py-6 md:py-8">
      <Marquee speed={48}>
        {words.map((w, i) => (
          <Fragment key={w}>
            <span
              className={
                i % 2
                  ? "px-6 font-display text-[clamp(2rem,4.5vw,4rem)] font-light italic text-camel-deep md:px-10"
                  : "px-6 font-display text-[clamp(2rem,4.5vw,4rem)] font-medium tracking-tight md:px-10"
              }
            >
              {w}
            </span>
            <span className="size-7 shrink-0 md:size-9" aria-hidden="true">
              <SewingButton color={i % 2 ? "#12100E" : "#B88A57"} thread={i % 2 ? "#D9BE97" : "#12100E"} />
            </span>
          </Fragment>
        ))}
      </Marquee>
    </section>
  )
}
