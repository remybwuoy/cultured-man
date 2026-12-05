import type { Metadata } from "next"
import Link from "next/link"
import { PageHero } from "@/components/site/page-hero"
import { LookCard } from "@/components/look-card"
import { PillButton } from "@/components/ui/pill-button"
import { searchLooks } from "@/lib/looks"

export const metadata: Metadata = { title: "Search" }

const suggestions = ["Wedding", "Tuxedo", "Navy", "Corporate", "Camel", "Red carpet"]

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const raw = (await searchParams).q
  const query = (Array.isArray(raw) ? raw[0] : raw ?? "").trim()
  const results = searchLooks(query)

  return (
    <>
      <PageHero
        eyebrow={query ? `${results.length} ${results.length === 1 ? "look" : "looks"} found` : "Search"}
        lines={
          query
            ? [
                "Results for",
                <>
                  <em className="accent">&ldquo;{query}&rdquo;</em>
                </>,
              ]
            : ["Search the", <em key="c" className="accent">collection.</em>]
        }
      />

      <section aria-label="Search results" className="container pb-32 md:pb-44">
        {results.length > 0 ? (
          <div className="grid gap-x-6 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((look, i) => (
              <div key={look.id} data-reveal="up" data-reveal-delay={String((i % 3) * 0.08)}>
                <LookCard look={look} priority={i < 3} />
              </div>
            ))}
          </div>
        ) : (
          <div className="max-w-2xl" data-reveal="up">
            <p className="text-lg leading-relaxed text-mute">
              {query ? "Nothing in the collection matches that yet. Try one of these, or ask us directly." : "Try one of these:"}
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              {suggestions.map((s) => (
                <Link
                  key={s}
                  href={`/search?q=${encodeURIComponent(s)}`}
                  className="rounded-full border border-ink/20 px-5 py-2.5 text-sm transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                >
                  {s}
                </Link>
              ))}
            </div>
            <div className="mt-12 flex flex-wrap gap-3">
              <PillButton href="/lookbook" label="Browse the lookbook" arrow />
              <PillButton href="/contact" label="Ask us" variant="ghost" />
            </div>
          </div>
        )}
      </section>
    </>
  )
}
