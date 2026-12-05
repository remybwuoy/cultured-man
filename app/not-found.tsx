import { PageHero } from "@/components/site/page-hero"
import { PillButton } from "@/components/ui/pill-button"

export default function NotFound() {
  return (
    <PageHero
      eyebrow="404"
      lines={["This page has", <em key="a" className="accent">gone astray.</em>]}
      lede="The page you're looking for doesn't exist or has moved."
      className="min-h-[80svh]"
    >
      <PillButton href="/" label="Back to home" magnetic arrow />
    </PageHero>
  )
}
