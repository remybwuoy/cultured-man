import type { Metadata } from "next"
import Link from "next/link"
import { PageLayout } from "@/components/page-layout"

export const metadata: Metadata = {
  title: "Privacy Policy | The Cultured Man",
}

// Placeholder: replace with the business's actual privacy policy.
export default function PrivacyPage() {
  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-8 max-w-3xl text-black">
        <h1 className="text-3xl md:text-4xl font-bold text-center mb-8">Privacy Policy</h1>
        <p className="text-gray-700 text-center">
          Our full privacy policy is being finalised. If you have any questions about how we handle your personal
          information, please{" "}
          <Link href="/contact" className="underline">
            contact us
          </Link>
          .
        </p>
      </div>
    </PageLayout>
  )
}
