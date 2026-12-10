import type { Metadata } from "next"
import Image from "next/image"
import { PageHero } from "@/components/site/page-hero"
import { StylistForm } from "@/components/stylist-form"
import { FittingRoom } from "@/components/fitting-room/fitting-room"
import { FloatingField, MeasuringTape, SewingButton, NeedleThread } from "@/components/motion/tailor-objects"

export const metadata: Metadata = {
  title: "AI stylist",
  description: "Dress a 3D figure in our virtual fitting room, or tell us about you and the occasion and our AI stylist will suggest looks to start from.",
}

export default function AiStylistPage() {
  return (
    <>
      <PageHero
        decor="notions"
        eyebrow="AI stylist"
        lines={[
          "Your personal",
          <>
            <em className="accent">AI stylist.</em>
          </>,
        ]}
        lede="True style goes beyond a well-tailored suit: it's about expressing confidence, sophistication and individuality. Tell us a little about you and we'll suggest where to begin."
      />

      <FittingRoom />

      <section aria-label="Stylist questionnaire" className="container pb-24 md:pb-36">
        <div className="grid gap-16 lg:grid-cols-[1fr_1.6fr] lg:gap-24">
          <div className="relative hidden lg:block">
            <div className="sticky top-32">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[28px]" data-reveal="clip">
                <Image src="/images/brand/seated-beige.webp" alt="Man in a camel suit seated in a sculptural chair" fill sizes="35vw" className="object-cover" />
              </div>
              <FloatingField
                items={[
                  { key: "tape", node: <MeasuringTape />, depth: 1, rotate: -16, style: { left: "-12%", bottom: "6%", width: 260, height: 50 } },
                  { key: "needle", node: <NeedleThread />, depth: 2, style: { right: "-10%", top: "-6%", width: 120, height: 120 } },
                  { key: "btn", node: <SewingButton color="#12100E" thread="#D9BE97" />, depth: 2, style: { right: "-4%", bottom: "28%", width: 50, height: 50 } },
                ]}
              />
            </div>
          </div>
          <div data-reveal="up">
            <StylistForm />
          </div>
        </div>
      </section>
    </>
  )
}
