"use client"

import { useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowUp } from "lucide-react"
import { PillButton } from "@/components/ui/pill-button"
import { useMagnetic } from "@/components/motion/use-magnetic"
import { scrollToTarget } from "@/lib/motion"
import { contact } from "@/lib/site"

const columns = [
  {
    title: "Explore",
    links: [
      { href: "/#collection", label: "Ceremonial suits" },
      { href: "/#occasions", label: "Occasions" },
      { href: "/lookbook", label: "Lookbook" },
      { href: "/book", label: "Book a fitting" },
      { href: "/ai-stylist", label: "AI stylist" },
    ],
  },
  {
    title: "House",
    links: [
      { href: "/about", label: "About us" },
      { href: "/contact", label: "Contact" },
      { href: "/help", label: "Help" },
      { href: "/privacy", label: "Privacy policy" },
    ],
  },
]

export function Footer() {
  const topRef = useRef<HTMLButtonElement>(null)
  useMagnetic(topRef, 0.4)

  return (
    <footer className="on-dark relative overflow-hidden bg-ink text-paper">
      <div className="container pb-10 pt-24 md:pt-32">
        {/* Closing call to action */}
        <div className="flex flex-col gap-10 border-b border-paper/15 pb-16 md:flex-row md:items-end md:justify-between md:pb-24">
          <div>
            <p className="eyebrow mb-6 text-paper/60" data-reveal="fade">
              Your next suit starts here
            </p>
            <h2 className="text-display-lg font-medium" data-reveal="lines">
              <span className="mask">
                <span>Let&apos;s make something</span>
              </span>
              <br />
              <span className="mask">
                <span>
                  that <em className="accent">fits</em>.
                </span>
              </span>
            </h2>
          </div>
          <div className="flex flex-wrap gap-3" data-reveal="up" data-reveal-delay="0.2">
            <PillButton href="/book" label="Book a fitting" variant="light" magnetic arrow />
            <PillButton href="/ai-stylist" label="Try the AI stylist" variant="ghost-light" />
          </div>
        </div>

        {/* Links */}
        <div className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_auto]" data-reveal="stagger">
          <div className="max-w-sm space-y-5">
            <Image src="/images/brand/mark-light.png" alt="" width={35} height={45} className="h-12 w-auto" />
            <p className="text-sm leading-relaxed text-paper/60">
              Luxury menswear and bespoke tailoring infused with African artistry: suits, ceremonial wear and
              accessories made for the modern gentleman.
            </p>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="mb-5 font-sans text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-paper/50">{col.title}</h3>
              <ul className="space-y-3">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link prefetch={false} href={l.href} className="link-ul text-[0.95rem] text-paper/85 hover:text-paper">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h3 className="mb-5 font-sans text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-paper/50">Get in touch</h3>
            <ul className="space-y-3 text-[0.95rem] text-paper/85">
              <li>
                <a href={`mailto:${contact.email}`} className="link-ul hover:text-paper">
                  {contact.email}
                </a>
              </li>
              <li>
                <a href={contact.phoneHref} className="link-ul hover:text-paper">
                  {contact.phoneDisplay}
                </a>
              </li>
              <li>
                <a href={contact.mapsUrl} target="_blank" rel="noreferrer" className="link-ul hover:text-paper">
                  Find the atelier
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Wordmark */}
        <div className="relative select-none" aria-hidden="true" data-reveal="lines" data-reveal-start="top 95%">
          <span className="mask block w-full">
            {/* SVG text stretched to exactly the container width at any screen size */}
            <span className="w-full">
              <svg viewBox="0 0 1000 86" className="block h-auto w-full fill-paper/[0.07]">
                <text x="0" y="82" fontSize="108" fontWeight="600" textLength="1000" lengthAdjust="spacingAndGlyphs" className="font-display uppercase">
                  THE CULTURED MAN
                </text>
              </svg>
            </span>
          </span>
        </div>

        <div className="mt-8 flex flex-col-reverse items-center justify-between gap-6 text-xs text-paper/50 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} The Cultured Man. All rights reserved.</p>
          <button
            ref={topRef}
            type="button"
            onClick={() => scrollToTarget(0)}
            className="group flex items-center gap-3 uppercase tracking-[0.2em] text-paper/70 hover:text-paper"
          >
            Back to top
            <span data-magnetic-inner className="grid size-11 place-items-center rounded-full border border-paper/25 transition-colors group-hover:bg-paper group-hover:text-ink">
              <ArrowUp className="size-4" />
            </span>
          </button>
        </div>
      </div>
    </footer>
  )
}
