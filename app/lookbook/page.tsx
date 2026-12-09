import type { Metadata } from "next"
import { PageHero } from "@/components/site/page-hero"
import { LookbookGrid } from "@/components/lookbook-grid"
import { PillButton } from "@/components/ui/pill-button"
import { categoryFromSlug } from "@/lib/looks"

export const metadata: Metadata = {
  title: "Lookbook",
  description: "Ceremonial suits, tuxedos, corporate tailoring and smart-casual looks from The Cultured Man.",
}

export default async function LookbookPage({ searchParams }: { searchParams: Promise<{ category?: string | string[] }> }) {
  const raw = (await searchParams).category
  const initial = categoryFromSlug(Array.isArray(raw) ? raw[0] : raw)

  return (
    <>
      <PageHero
        decor="cloth"
        eyebrow="Lookbook"
        lines={[
          "Find your",
          <>
            <em className="accent">signature.</em>
          </>,
        ]}
        lede="Every look here is a starting point. Choose one you love and we'll cut it to your measure."
      >
        <PillButton href="/ai-stylist" label="Ask the AI stylist" variant="ghost" arrow />
      </PageHero>
      <section aria-label="All looks" className="container pb-32 md:pb-44">
        <LookbookGrid key={initial ?? "all"} initial={initial} />
      </section>
    </>
  )
}
