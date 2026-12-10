import type { Metadata } from "next"
import { Suspense } from "react"
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react"
import { PageHero } from "@/components/site/page-hero"
import { ContactForm } from "@/components/contact-form"
import { contact } from "@/lib/site"

export const metadata: Metadata = {
  title: "Contact us",
  description: "Book a consultation, ask about a look or visit The Cultured Man atelier.",
}

const MAP_EMBED =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3970.2896306269766!2d-0.18619492414035!3d5.6691887339789!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xfdf9c7ebaeabe93%3A0x72c6d55266d8ca5d!2sThe%20Cultured%20Man!5e0!3m2!1sen!2sus!4v1714504825345!5m2!1sen!2sus"

const channels = [
  { icon: MapPin, label: "Visit", value: "The Cultured Man atelier", href: contact.mapsUrl, external: true },
  { icon: Phone, label: "Call", value: contact.phoneDisplay, href: contact.phoneHref },
  { icon: Mail, label: "Email", value: contact.email, href: `mailto:${contact.email}` },
]

export default function ContactPage() {
  return (
    <>
      <PageHero
        decor="notions"
        eyebrow="Contact"
        lines={[
          <>
            Let&apos;s <em className="accent">talk.</em>
          </>,
        ]}
        lede="Questions, a consultation or a look you love: we're here to help. Reach out directly or send us a message."
      />

      <section aria-label="Ways to reach us" className="container">
        <ul className="grid gap-3 md:grid-cols-3" data-reveal="stagger">
          {channels.map(({ icon: Icon, label, value, href, external }) => (
            <li key={label}>
              <a
                href={href}
                target={external ? "_blank" : undefined}
                rel={external ? "noreferrer" : undefined}
                className="group flex h-full items-center gap-5 rounded-[22px] border border-ink/10 bg-paper-deep p-6 transition-colors duration-500 hover:border-ink hover:bg-ink hover:text-paper"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-paper text-ink transition-transform duration-700 ease-expo group-hover:rotate-[-12deg] group-hover:scale-110">
                  <Icon className="size-5" strokeWidth={1.6} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[0.7rem] font-semibold uppercase tracking-[0.2em] opacity-60">{label}</span>
                  <span className="mt-1 block truncate">{value}</span>
                </span>
                <ArrowUpRight className="size-5 shrink-0 transition-transform duration-700 ease-expo group-hover:rotate-45" />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="form-title" className="container py-24 md:py-32">
        <div className="grid gap-16 lg:grid-cols-[1fr_1.3fr] lg:gap-24">
          <div>
            <h2 id="form-title" className="text-display-md font-medium" data-reveal="lines">
              <span className="mask">
                <span>Send us a</span>
              </span>{" "}
              <span className="mask">
                <span>
                  <em className="accent">message.</em>
                </span>
              </span>
            </h2>
            <p className="mt-6 max-w-sm leading-relaxed text-mute" data-reveal="up">
              Tell us what you have in mind and how to reach you. We&apos;ll get back to you as soon as we can.
            </p>
            <div className="relative mt-12 hidden aspect-[4/3] overflow-hidden rounded-[22px] lg:block" data-reveal="clip">
              <iframe
                src={MAP_EMBED}
                title="Map showing The Cultured Man atelier"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0 h-full w-full border-0 grayscale-[0.85] contrast-[1.05] transition-[filter] duration-700 hover:grayscale-0"
              />
            </div>
          </div>
          <div data-reveal="up" data-reveal-delay="0.1">
            <Suspense fallback={null}>
              <ContactForm />
            </Suspense>
          </div>
        </div>
      </section>

      <section aria-label="Map" className="px-3 pb-24 md:px-5 lg:hidden">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[28px]">
          <iframe src={MAP_EMBED} title="Map showing The Cultured Man atelier" loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="absolute inset-0 h-full w-full border-0 grayscale-[0.85]" />
        </div>
      </section>
    </>
  )
}
