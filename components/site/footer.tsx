import Link from "next/link"
import Image from "next/image"
import { PillButton } from "@/components/ui/pill-button"
import { contact } from "@/lib/site"
import { SectionObjects } from "@/components/motion/floating-sets"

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
  return (
    <footer className="on-dark relative isolate overflow-hidden bg-ink text-paper">
      <SectionObjects set="footer" />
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
                    <Link prefetch={false} href={l.href} className="group/fl inline-flex items-center text-[0.95rem] text-paper/85 transition-colors hover:text-paper">
                      {/* a thread draws in and nudges the label along */}
                      <span className="stitch mr-0 block h-[2px] w-0 text-camel-light transition-[width,margin] duration-500 ease-expo group-hover/fl:mr-3 group-hover/fl:w-5 group-hover/fl:[animation-play-state:running]" aria-hidden="true" />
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

        {/* left-aligned: the floating back-to-top button sits in the right corner */}
        <p className="mt-8 pr-16 text-xs text-paper/50">&copy; {new Date().getFullYear()} The Cultured Man. All rights reserved.</p>
      </div>
    </footer>
  )
}
