import { LookCard } from "@/components/look-card"
import { PillButton } from "@/components/ui/pill-button"
import { looks } from "@/lib/looks"
import { SectionObjects } from "@/components/motion/floating-sets"

const ceremonial = looks.filter((l) => l.category === "Ceremonial")

export function Collection() {
  return (
    <section id="collection" aria-labelledby="collection-title" className="container relative isolate py-24 md:py-36">
      <SectionObjects set="collection" />
      <div className="grid gap-10 md:grid-cols-[1.2fr_1fr] md:items-end">
        <div>
          <p className="eyebrow" data-reveal="fade">
            02 · The collection
          </p>
          <h2 id="collection-title" className="mt-6 text-display-lg font-medium" data-reveal="lines">
            <span className="mask">
              <span>Ceremonial</span>
            </span>{" "}
            <span className="mask">
              <span>
                <em className="accent">suits.</em>
              </span>
            </span>
          </h2>
        </div>
        <div className="space-y-6 md:pb-3" data-reveal="up">
          <p className="max-w-md leading-relaxed text-mute">
            The ultimate in elegance: high-end tuxedos, suits and blazers designed for the discerning gentleman,
            exclusively from our atelier.
          </p>
          <PillButton href="/book" label="Book a consultation" variant="ghost" arrow />
        </div>
      </div>

      <div className="mt-16 grid gap-x-6 gap-y-16 sm:grid-cols-2 md:mt-24 lg:grid-cols-3 lg:gap-x-8">
        {ceremonial.map((look, i) => (
          <div
            key={look.id}
            className={i === 1 ? "lg:mt-28" : i === 2 ? "sm:col-span-2 sm:mx-auto sm:w-1/2 lg:col-span-1 lg:mx-0 lg:mt-12 lg:w-auto" : ""}
            data-reveal="up"
            data-reveal-delay={String(i * 0.12)}
          >
            <div data-parallax={i === 1 ? "-0.05" : "0.04"}>
              <LookCard look={look} index={i} aspect="aspect-[364/523]" />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
