import type { Metadata } from "next"
import { PageHero } from "@/components/site/page-hero"
import { SearchExperience } from "@/components/search/search-experience"

export const metadata: Metadata = { title: "Search", robots: { index: false } }

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const raw = (await searchParams).q
  const query = (Array.isArray(raw) ? raw[0] : raw ?? "").trim()

  return (
    <>
      <PageHero eyebrow="Search" lines={["Search the", <em key="c" className="accent">collection.</em>]} className="md:pb-16" />
      <section aria-label="Search" className="container pb-32 md:pb-44">
        {/* keyed so a new search from the header resets the field */}
        <SearchExperience key={query} initialQuery={query} />
      </section>
    </>
  )
}
