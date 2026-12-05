import type { Metadata } from "next"
import Link from "next/link"
import { PageHero } from "@/components/site/page-hero"

export const metadata: Metadata = {
  title: "Privacy policy",
}

// Placeholder: replace with the business's actual privacy policy.
export default function PrivacyPage() {
  return (
    <>
      <PageHero eyebrow="Legal" lines={["Privacy", <em key="p" className="accent">policy.</em>]} />
      <section aria-label="Privacy policy" className="container pb-32">
        <p className="max-w-2xl text-lg leading-relaxed text-mute" data-reveal="up">
          Our full privacy policy is being finalised. If you have any questions about how we handle your personal
          information, please{" "}
          <Link prefetch={false} href="/contact" className="text-ink underline underline-offset-4">
            contact us
          </Link>
          .
        </p>
      </section>
    </>
  )
}
