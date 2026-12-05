import type { Metadata } from "next"
import { PageHero } from "@/components/site/page-hero"
import { LookbookGrid } from "@/components/lookbook-grid"
import { PillButton } from "@/components/ui/pill-button"

export const metadata: Metadata = {
  title: "Lookbook",
  description: "Ceremonial suits, tuxedos, corporate tailoring and smart-casual looks from The Cultured Man.",
}

export default function LookbookPage() {
  return (
    <>
      <PageHero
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
        <LookbookGrid />
      </section>
    </>
  )
}
