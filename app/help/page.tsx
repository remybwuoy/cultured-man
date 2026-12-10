import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { PageHero } from "@/components/site/page-hero"
import { contact } from "@/lib/site"

export const metadata: Metadata = {
  title: "Help",
  description: "Get help with consultations, the AI stylist and our collection.",
}

const topics = [
  { title: "Book a consultation", text: "Arrange a fitting at the atelier and start your bespoke piece.", href: "/book" },
  { title: "Use the AI stylist", text: "Answer a few questions and get looks suggested for your occasion.", href: "/ai-stylist" },
  { title: "Ask about a look", text: "Seen something you like? Browse the lookbook and book a fitting for it.", href: "/lookbook" },
  { title: "Accessories", text: "Neckties, bow ties, cufflinks and socks with African artistry.", href: "/contact?interest=accessories" },
]

export default function HelpPage() {
  return (
    <>
      <PageHero
        decor="notions"
        eyebrow="Help & information"
        lines={[
          "How can we",
          <>
            <em className="accent">help?</em>
          </>,
        ]}
        lede="Facing a problem or have a question? Start below, or get in touch and we'll get back to you as soon as possible."
      />
      <section aria-label="Help topics" className="container pb-24">
        <ul className="grid gap-3 md:grid-cols-2" data-reveal="stagger">
          {topics.map((t, i) => (
            <li key={t.title}>
              <Link prefetch={false}
                href={t.href}
                className="group flex h-full flex-col justify-between gap-10 rounded-[26px] border border-ink/10 bg-paper-deep p-8 transition-colors duration-500 hover:border-ink hover:bg-ink hover:text-paper md:p-10"
              >
                <span className="flex items-start justify-between gap-6">
                  <span className="font-display text-sm opacity-60">{String(i + 1).padStart(2, "0")}</span>
                  <span className="grid size-12 place-items-center rounded-full border border-current/20 transition-transform duration-700 ease-expo group-hover:rotate-45">
                    <ArrowUpRight className="size-5" />
                  </span>
                </span>
                <span>
                  <span className="block font-display text-display-sm font-medium">{t.title}</span>
                  <span className="mt-3 block max-w-sm leading-relaxed opacity-70">{t.text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section aria-label="Direct contact" className="container pb-32">
        <div className="flex flex-col gap-6 border-t border-ink/15 pt-12 md:flex-row md:items-center md:justify-between" data-reveal="up">
          <p className="font-display text-display-sm font-medium">Prefer to talk to someone?</p>
          <div className="flex flex-wrap gap-x-10 gap-y-3 text-lg">
            <a href={contact.phoneHref} className="link-ul">
              {contact.phoneDisplay}
            </a>
            <a href={`mailto:${contact.email}`} className="link-ul">
              {contact.email}
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
