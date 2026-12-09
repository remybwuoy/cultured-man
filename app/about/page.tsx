import type { Metadata } from "next"
import Image from "next/image"
import { PageHero } from "@/components/site/page-hero"
import { PillButton } from "@/components/ui/pill-button"
import { Ticker } from "@/components/home/ticker"

export const metadata: Metadata = {
  title: "About us",
  description:
    "The Cultured Man is a luxury menswear brand blending traditional craftsmanship, contemporary design and African influences.",
}

const pillars = [
  {
    title: "Craft",
    text: "Our commitment to quality is evident in every stitch. We blend traditional craftsmanship with contemporary design.",
    image: "/images/brand/hero-3.webp",
    alt: "Man in a pinstripe double-breasted suit and straw boater",
    position: "object-[55%_30%]",
  },
  {
    title: "Heritage",
    text: "African influences run through our tailoring and our accessories, connecting every client to their roots.",
    image: "/images/brand/hero-2.webp",
    alt: "Camel jacket with an African-print sleeve and matching bag",
    position: "object-[40%_50%]",
  },
  {
    title: "Confidence",
    text: "Our mission is to empower the modern gentleman with confidence and style. Good outfits boost your confidence.",
    image: "/images/brand/hero-4.webp",
    alt: "Man in a camel overcoat in a wood-panelled room",
    position: "object-[75%_40%]",
  },
]

export default function AboutPage() {
  return (
    <>
      <PageHero
        decor="cloth"
        eyebrow="About us"
        lines={[
          "Elegance,",
          <>
            with <em className="accent">roots.</em>
          </>,
        ]}
        lede="The Cultured Man is a luxury menswear brand that epitomises elegance and sophistication through bespoke tailoring infused with African influences."
      >
        <PillButton href="/contact" label="Visit the atelier" magnetic arrow />
      </PageHero>

      <div className="px-3 md:px-5">
        <div className="relative h-[60svh] min-h-[420px] overflow-hidden rounded-[32px] md:h-[86svh] md:rounded-[44px]" data-reveal="clip">
          <div className="absolute inset-[-12%_0]" data-parallax="0.08">
            <Image src="/images/brand/group.webp" alt="A group of friends laughing together, dressed in burgundy and navy tailoring" fill sizes="100vw" className="object-cover object-[50%_60%]" />
          </div>
          <div className="on-dark absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/70 to-transparent p-6 pt-32 text-paper md:p-12">
            <p className="max-w-xl font-display text-display-sm font-medium" data-reveal="up">
              Good outfits <em className="accent">boost</em> your confidence.
            </p>
          </div>
        </div>
      </div>

      <section aria-labelledby="story-title" className="container py-24 md:py-36">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-24">
          <h2 id="story-title" className="text-display-md font-medium" data-reveal="lines">
            <span className="mask">
              <span>Not just a suit.</span>
            </span>{" "}
            <span className="mask">
              <span>
                An <em className="accent">experience.</em>
              </span>
            </span>
          </h2>
          <div className="space-y-6 text-lg leading-relaxed text-mute" data-reveal="stagger">
            <p>
              Our mission is to empower the modern gentleman with confidence and style by blending traditional
              craftsmanship with contemporary design.
            </p>
            <p>
              Our commitment to quality is evident in every stitch, so our clients don&apos;t only wear a suit: they
              experience the art of tailored elegance.
            </p>
            <p>
              Alongside our signature suits, we offer a curated selection of accessories infused with African artistry.
              From neckties and bow ties to cufflinks and socks, each piece is designed to complement our suits while
              reflecting the rich cultural heritage of Africa: the finishing touch that lets you express your
              individuality and your connection to your roots.
            </p>
          </div>
        </div>
      </section>

      <Ticker />

      <section aria-labelledby="pillars-title" className="container py-24 md:py-36">
        <h2 id="pillars-title" className="sr-only">
          What we stand for
        </h2>
        <div className="grid gap-12 md:grid-cols-3 md:gap-8">
          {pillars.map((p, i) => (
            <article key={p.title} className={i === 1 ? "md:mt-24" : ""} data-reveal="up" data-reveal-delay={String(i * 0.1)}>
              <div className="relative aspect-[4/5] overflow-hidden rounded-[22px]" data-reveal="clip">
                <Image src={p.image} alt={p.alt} fill sizes="(min-width: 768px) 30vw, 90vw" className={`object-cover ${p.position}`} />
              </div>
              <p className="mt-6 font-display text-sm text-mute">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-2 text-display-sm font-medium">{p.title}</h3>
              <p className="mt-3 leading-relaxed text-mute">{p.text}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
