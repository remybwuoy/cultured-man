import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowUpRight } from "lucide-react"
import { categorySlug, getLook, looks, neighbours, relatedLooks } from "@/lib/looks"
import { processSteps } from "@/lib/atelier"
import { LookCard } from "@/components/look-card"
import { PillButton } from "@/components/ui/pill-button"
import { FloatingField, MeasuringTape, Pin, Spool } from "@/components/motion/tailor-objects"

type Props = { params: Promise<{ id: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return looks.map((l) => ({ id: l.id }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const look = getLook((await params).id)
  if (!look) return {}
  return {
    title: look.name,
    description: look.summary,
    openGraph: {
      title: `${look.name} | The Cultured Man`,
      description: look.summary,
      images: [{ url: look.image, width: look.width, height: look.height, alt: look.alt }],
    },
  }
}

/** "The Midnight Check Tuxedo" -> ["The Midnight", "Check Tuxedo"], for the two-line headline. */
function splitName(name: string) {
  const words = name.split(" ")
  const half = Math.ceil(words.length / 2)
  return words.length < 3 ? [name] : [words.slice(0, half).join(" "), words.slice(half).join(" ")]
}

export default async function LookPage({ params }: Props) {
  const look = getLook((await params).id)
  if (!look) notFound()

  const { prev, next, index } = neighbours(look)
  const related = relatedLooks(look)
  const lines = splitName(look.name)
  const number = (i: number) => String(i + 1).padStart(2, "0")
  const categoryHref = `/lookbook?category=${categorySlug(look.category)}`

  return (
    <>
      <section aria-labelledby="page-title" className="container pb-24 pt-28 md:pb-36 md:pt-36">
        <nav aria-label="Breadcrumb" data-reveal="fade">
          <ol className="flex flex-wrap items-center gap-2 text-sm text-mute">
            <li>
              <Link prefetch={false} href="/lookbook" className="link-ul">
                Lookbook
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link prefetch={false} href={categoryHref} className="link-ul">
                {look.category}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink">
              {look.name}
            </li>
          </ol>
        </nav>

        <div className="mt-10 grid gap-14 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
          <div className="relative lg:sticky lg:top-28 lg:self-start">
            <div className="relative mx-auto max-w-[620px] lg:mx-0">
              <div className="relative overflow-hidden rounded-[28px] bg-stone md:rounded-[36px]" style={{ aspectRatio: `${look.width} / ${look.height}` }} data-reveal="clip">
                <Image src={look.image} alt={look.alt} fill priority sizes="(min-width: 1024px) 45vw, 92vw" className="object-cover" />
                <span className="chip absolute left-4 top-4 md:left-5 md:top-5">
                  <span className="dot" />
                  No. {number(index)} of {looks.length}
                </span>
                {look.isNew && <span className="chip absolute right-4 top-4 md:right-5 md:top-5">New</span>}
              </div>
              <FloatingField
                className="hidden md:block"
                items={[
                  { key: "pin", node: <Pin />, depth: 1, rotate: 24, style: { left: "-5%", top: "8%", width: 34, height: 128 } },
                  { key: "spool", node: <Spool />, depth: 2, rotate: 12, style: { right: "-7%", top: "42%", width: 64, height: 80 } },
                  { key: "tape", node: <MeasuringTape />, depth: 1, rotate: -10, style: { left: "-10%", bottom: "-4%", width: 280, height: 54 } },
                ]}
              />
            </div>
          </div>

          <div className="lg:pt-4">
            <p className="eyebrow" data-reveal="fade">
              {look.category}
            </p>
            <h1 id="page-title" className="mt-6 text-display-lg font-medium" data-reveal="lines">
              {lines.map((line, i) => (
                <span key={i}>
                  <span className="mask">
                    <span>{i === lines.length - 1 && lines.length > 1 ? <em className="accent">{line}</em> : line}</span>
                  </span>
                  {i < lines.length - 1 && " "}
                </span>
              ))}
            </h1>
            <p className="mt-8 max-w-xl text-xl leading-relaxed" data-reveal="up">
              {look.summary}
            </p>
            {look.details && (
              <p className="mt-5 max-w-xl leading-relaxed text-mute" data-reveal="up">
                {look.details}
              </p>
            )}
            <div className="mt-10 flex flex-wrap gap-3" data-reveal="up">
              <PillButton href={`/book?look=${look.id}`} label="Book a fitting" magnetic arrow />
              <PillButton href={`/contact?outfit=${look.id}`} label="Ask about this look" variant="ghost" />
            </div>

            <dl className="mt-14 divide-y divide-ink/10 border-y border-ink/10" data-reveal="stagger">
              <div className="grid gap-3 py-5 sm:grid-cols-[9rem_1fr] sm:gap-6">
                <dt className="field-label pt-1">Category</dt>
                <dd>
                  <Link prefetch={false} href={categoryHref} className="link-ul">
                    {look.category}
                  </Link>
                </dd>
              </div>
              <div className="grid gap-3 py-5 sm:grid-cols-[9rem_1fr] sm:gap-6">
                <dt className="field-label pt-2">Made for</dt>
                <dd className="flex flex-wrap gap-2">
                  {look.occasions.map((o) => (
                    <Link prefetch={false}
                      key={o}
                      href={`/search?q=${encodeURIComponent(o)}`}
                      className="rounded-full border border-ink/20 px-4 py-1.5 text-sm transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                    >
                      {o}
                    </Link>
                  ))}
                </dd>
              </div>
              <div className="grid gap-3 py-5 sm:grid-cols-[9rem_1fr] sm:gap-6">
                <dt className="field-label pt-1">Fit</dt>
                <dd className="leading-relaxed text-mute">Cut to your measurements, in the fit you prefer.</dd>
              </div>
            </dl>

            <div className="mt-14" data-reveal="up">
              <p className="field-label">From this look to yours</p>
              <ol className="mt-6 space-y-6">
                {processSteps.map((step, i) => (
                  <li key={step.title} className="grid grid-cols-[2.75rem_1fr] gap-2">
                    <span className="pt-0.5 font-display text-sm text-camel-deep">{number(i)}</span>
                    <span>
                      <span className="block font-medium">{step.title}</span>
                      <span className="mt-1 block text-sm leading-relaxed text-mute">{step.text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="container border-t border-ink/10 py-24 md:py-32">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <h2 id="related-title" className="text-display-md font-medium" data-reveal="lines">
              <span className="mask">
                <span>
                  You may also <em className="accent">like.</em>
                </span>
              </span>
            </h2>
            <div data-reveal="up">
              <PillButton href="/lookbook" label="All looks" variant="ghost" arrow />
            </div>
          </div>
          <div className="mt-14 grid gap-x-6 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((l, i) => (
              <div key={l.id} data-reveal="up" data-reveal-delay={String(i * 0.08)} className={i === 2 ? "sm:max-lg:hidden" : undefined}>
                <LookCard look={l} />
              </div>
            ))}
          </div>
        </section>
      )}

      <section aria-label="More looks" className="px-3 md:px-5">
        <Link prefetch={false}
          href={`/lookbook/${next.id}`}
          data-cursor-label="Next"
          className="on-dark group relative block overflow-hidden rounded-[32px] bg-ink text-paper md:rounded-[44px]"
          data-reveal="clip"
        >
          <div className="absolute inset-0 opacity-35 transition-opacity duration-1000 ease-expo group-hover:opacity-70">
            <Image
              src={next.image}
              alt=""
              fill
              sizes="100vw"
              className="scale-110 object-cover blur-[2px] transition-all [transition-duration:1600ms] ease-expo group-hover:scale-100 group-hover:blur-0"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/10" />
          <div className="relative flex min-h-[52svh] flex-col justify-between gap-16 p-7 md:min-h-[64svh] md:p-14">
            <div className="flex items-start justify-between gap-6">
              <span className="eyebrow text-paper/70">Next look · No. {number((index + 1) % looks.length)}</span>
              <span className="grid size-14 place-items-center rounded-full bg-paper text-ink transition-transform duration-700 ease-expo group-hover:rotate-45 group-hover:scale-110 md:size-20">
                <ArrowUpRight className="size-6" />
              </span>
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-paper/60">{next.category}</p>
              <p className="mt-4 max-w-5xl font-display text-display-xl font-medium transition-transform duration-1000 ease-expo group-hover:translate-x-3">{next.name}</p>
            </div>
          </div>
        </Link>
        <div className="container flex items-center justify-between gap-6 py-8 text-sm">
          <Link prefetch={false} href={`/lookbook/${prev.id}`} className="group inline-flex items-center gap-3">
            <ArrowLeft className="size-4 transition-transform duration-500 ease-expo group-hover:-translate-x-1" />
            <span className="link-ul">
              <span className="text-mute">Previous:</span> {prev.name}
            </span>
          </Link>
          <Link prefetch={false} href="/lookbook" className="link-ul font-semibold uppercase tracking-[0.16em]">
            All looks
          </Link>
        </div>
      </section>
    </>
  )
}
