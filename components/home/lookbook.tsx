import Link from "next/link"
import { SectionObjects } from "@/components/motion/floating-sets"
import Image from "next/image"
import { looks, type Look } from "@/lib/looks"
import { PillButton } from "@/components/ui/pill-button"
import { Marquee } from "@/components/motion/marquee"

const pick = (ids: string[]) => ids.map((id) => looks.find((l) => l.id === id)!).filter(Boolean)
const columnA = pick(["charcoal-lounge", "jacquard-dinner-jacket", "essential-black-blazer", "midnight-azure"])
const columnB = pick(["boardroom-pinstripe", "midnight-check-tuxedo", "ivory-elegance", "burgundy-statement"])

function Tile({ look, eager, hidden }: { look: Look; eager?: boolean; hidden?: boolean }) {
  return (
    <Link prefetch={false}
      href={`/lookbook/${look.id}`}
      tabIndex={hidden ? -1 : undefined}
      data-cursor-label="View"
      className="group relative block aspect-[3/4] overflow-hidden rounded-2xl bg-ink-soft"
      aria-label={look.name}
    >
      <Image src={look.image} alt={look.alt} fill sizes="(min-width: 1024px) 20vw, 45vw" loading={eager ? "eager" : "lazy"} className="object-cover transition-transform [transition-duration:1400ms] ease-expo group-hover:scale-110" />
      <span className="absolute inset-x-3 bottom-3 translate-y-2 rounded-full bg-paper/90 px-4 py-2 text-xs font-semibold text-ink opacity-0 backdrop-blur transition-all duration-500 ease-expo group-hover:translate-y-0 group-hover:opacity-100">
        {look.name}
      </span>
    </Link>
  )
}

/** Vertical column that scrolls forever (two copies, CSS animation; paused on hover). */
function Column({ items, dir, speed }: { items: Look[]; dir: 1 | -1; speed: string }) {
  return (
    <div className="h-full overflow-hidden">
      <div className="vmarquee gap-4" data-dir={dir} style={{ ["--vmarquee-speed" as string]: speed }}>
        {[...items, ...items].map((l, i) => (
          <div key={`${l.id}-${i}`} aria-hidden={i >= items.length || undefined} className="pb-4">
            <Tile look={l} hidden={i >= items.length} />
          </div>
        ))}
      </div>
    </div>
  )
}

export function Lookbook() {
  return (
    <section aria-labelledby="lookbook-title" className="on-dark px-3 md:px-5">
      <div className="overflow-hidden rounded-[32px] bg-ink text-paper md:rounded-[44px]">
        <div className="grid lg:h-[52rem] lg:grid-cols-[1fr_1.15fr]">
          <div className="relative isolate flex flex-col justify-between gap-12 p-8 md:p-14 lg:p-16">
            <SectionObjects set="dark" />
            <p className="eyebrow text-paper/60" data-reveal="fade">
              06 · Lookbook
            </p>
            <div>
              <h2 id="lookbook-title" className="text-display-lg font-medium" data-reveal="lines">
                <span className="mask">
                  <span>Dive into a world</span>
                </span>{" "}
                <span className="mask">
                  <span>of endless</span>
                </span>{" "}
                <span className="mask">
                  <span>
                    <em className="accent">possibilities.</em>
                  </span>
                </span>
              </h2>
              <p className="mt-8 max-w-md leading-relaxed text-paper/70" data-reveal="up">
                From neckties and bow ties to cufflinks and socks, every piece is designed to complement our suits
                while reflecting the rich cultural heritage of Africa.
              </p>
              <div className="mt-10 flex flex-wrap gap-3" data-reveal="up" data-reveal-delay="0.1">
                <PillButton href="/lookbook" label="View the lookbook" variant="light" magnetic arrow />
              </div>
            </div>
          </div>

          {/* desktop: two columns drifting in opposite directions */}
          <div className="hidden h-full grid-cols-2 gap-4 overflow-hidden pr-4 lg:grid" style={{ maskImage: "linear-gradient(to bottom, transparent, black 12%, black 88%, transparent)" }}>
            <Column items={columnA} dir={1} speed="46s" />
            <Column items={columnB} dir={-1} speed="52s" />
          </div>

          {/* small screens: horizontal ticker */}
          <div className="pb-8 lg:hidden">
            <Marquee speed={40}>
              {[...columnA, ...columnB].map((l) => (
                <div key={l.id} className="w-44 shrink-0 px-2 sm:w-56">
                  <Tile look={l} />
                </div>
              ))}
            </Marquee>
          </div>
        </div>
      </div>
    </section>
  )
}
