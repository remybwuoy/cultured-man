import type { Metadata } from "next"
import { Mail, Phone } from "lucide-react"
import { PageHero } from "@/components/site/page-hero"
import { BookingForm } from "@/components/booking/booking-form"
import { getBookingMode } from "@/lib/booking/config"
import { appointmentTypes, type AppointmentType } from "@/lib/atelier"
import { contact } from "@/lib/site"

export const metadata: Metadata = {
  title: "Book a fitting",
  description: "Request a consultation, fitting or wedding-party appointment at The Cultured Man atelier.",
}

type Search = { look?: string | string[]; type?: string | string[]; note?: string | string[] }
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

export default async function BookPage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams
  const mode = getBookingMode()
  const type = appointmentTypes.find((t) => t.id === first(params.type))?.id as AppointmentType | undefined

  return (
    <>
      <PageHero
        eyebrow="Book a fitting"
        lines={[
          "Let's take",
          <>
            your <em className="accent">measure.</em>
          </>,
        ]}
        lede={
          mode.provider === "email"
            ? "Tell us what you'd like to come in for and when suits you. We'll reply to confirm the exact time."
            : "Tell us what you'd like to come in for, then pick a time that's free in our diary."
        }
      >
        <div className="flex flex-col gap-2 text-sm md:items-end">
          <span className="text-mute">Rather talk to us?</span>
          <a href={contact.phoneHref} className="link-ul inline-flex items-center gap-2">
            <Phone className="size-4" strokeWidth={1.6} /> {contact.phoneDisplay}
          </a>
          <a href={`mailto:${contact.email}`} className="link-ul inline-flex items-center gap-2">
            <Mail className="size-4" strokeWidth={1.6} /> {contact.email}
          </a>
        </div>
      </PageHero>
      <section aria-label="Appointment request" className="container pb-32 md:pb-44">
        <BookingForm mode={mode} initialLook={first(params.look)} initialType={type} initialNote={first(params.note)?.slice(0, 500)} />
      </section>
    </>
  )
}
