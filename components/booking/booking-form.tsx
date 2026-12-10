"use client"

import { useCallback, useEffect, useRef, useState, useTransition } from "react"
import Image from "next/image"
import { Loader2, RotateCcw } from "lucide-react"
import { contact, getLook } from "@/lib/looks"
import { BOOKING_DAYS_AHEAD, getAppointmentType, timeWindows, type AppointmentType, type TimeWindow } from "@/lib/atelier"
import type { BookingMode } from "@/lib/booking/config"
import { createBooking } from "@/app/actions/booking-actions"
import { PillButton } from "@/components/ui/pill-button"
import { CalendarEmbed } from "./calendar-embed"
import { SlotPicker, type ChosenSlot } from "./slot-picker"
import { DayStrip, DetailsFields, LookPicker, Pill, Stamp, Step, Ticket, TicketRow, TypePicker, type DayOption, type Details } from "./parts"

/* ------------------------------------------------- dates for email requests */

const isoDate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
const fromIso = (s: string) => {
  const [y, m, d] = s.split("-").map(Number)
  return new Date(y, m - 1, d)
}
const longDate = (s: string) => fromIso(s).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
const shortDate = (s: string) => fromIso(s).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })

function upcomingDays(): DayOption[] {
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  return Array.from({ length: BOOKING_DAYS_AHEAD }, (_, i) => {
    const d = new Date(start)
    d.setDate(start.getDate() + i + 1)
    const value = isoDate(d)
    return {
      value,
      weekday: d.toLocaleDateString("en-GB", { weekday: "short" }),
      day: d.getDate(),
      month: d.toLocaleDateString("en-GB", { month: "short" }),
      label: longDate(value),
      weekend: d.getDay() === 0 || d.getDay() === 6,
    }
  })
}

const validEmail = (s: string) => /^\S+@\S+\.\S+$/.test(s.trim())
const sentence = (items: string[]) => (items.length > 1 ? `${items.slice(0, -1).join(", ")} and ${items.at(-1)}` : items[0])

/* ------------------------------------------------------------------ form */

type Props = {
  mode: BookingMode
  initialLook?: string
  initialType?: AppointmentType
  /** prefills "Anything we should know?", e.g. an outfit put together in the fitting room */
  initialNote?: string
}

/**
 * Booking. How it books depends on the provider configured on the server (lib/booking/config.ts):
 * live slots from a connected Google Calendar, an embedded Calendly or Google booking page, or an
 * emailed request when no calendar is connected.
 */
export function BookingForm({ mode, initialLook, initialType, initialNote }: Props) {
  const [type, setType] = useState<AppointmentType | "">(initialType ?? "")
  const [lookId, setLookId] = useState(getLook(initialLook ?? "") ? initialLook! : "")
  const [details, setDetails] = useState<Details>({ name: "", email: "", phone: "", notes: initialNote ?? "" })
  // email requests
  const [date, setDate] = useState("")
  const [time, setTime] = useState<TimeWindow | "">("")
  const [days, setDays] = useState<DayOption[]>([])
  // Google Calendar
  const [slot, setSlot] = useState<ChosenSlot | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [pending, startTransition] = useTransition()
  const honeypot = useRef<HTMLInputElement>(null)

  const [errors, setErrors] = useState<string[]>([])
  const [status, setStatus] = useState<"idle" | "sent" | "booked">("idle")

  useEffect(() => {
    if (mode.provider === "email") setDays(upcomingDays())
  }, [mode.provider])
  // A fresh choice clears the "please fill in…" message; it's re-checked on submit.
  useEffect(() => setErrors([]), [type, date, time, slot, details.name, details.email])

  const look = getLook(lookId)
  const typeInfo = getAppointmentType(type)
  const detailsDone = details.name.trim().length > 0 && validEmail(details.email)
  const onSlot = useCallback((s: ChosenSlot | null) => setSlot(s), [])
  const onScheduled = useCallback(() => setStatus("booked"), [])

  const missing = () =>
    [
      !type && "choose what the appointment is for",
      mode.provider === "email" && !date && "pick a date",
      mode.provider === "email" && !time && "pick a time of day",
      mode.provider === "google" && !slot && "pick a time",
      !details.name.trim() && "add your name",
      !validEmail(details.email) && "add a valid email address",
    ].filter(Boolean) as string[]

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (mode.provider === "calendly" || mode.provider === "google-page") return
    const problems = missing()
    setErrors(problems)
    if (problems.length) return

    if (mode.provider === "email") {
      const body = [
        "Hello, I'd like to book an appointment.",
        "",
        `Appointment: ${typeInfo!.title}`,
        `Preferred date: ${longDate(date)}`,
        `Time of day: ${time}`,
        ...(look ? [`Look: ${look.name} (${window.location.origin}/lookbook/${look.id})`] : []),
        "",
        `Name: ${details.name.trim()}`,
        `Email: ${details.email.trim()}`,
        ...(details.phone.trim() ? [`Phone: ${details.phone.trim()}`] : []),
        ...(details.notes.trim() ? ["", "Notes:", details.notes.trim()] : []),
      ].join("\n")
      const subject = `Appointment request · ${typeInfo!.title} · ${shortDate(date)}`
      window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      setStatus("sent")
      return
    }

    startTransition(async () => {
      const res = await createBooking({ type, start: slot!.start, ...details, lookId, company: honeypot.current?.value ?? "" }).catch(() => null)
      if (!res) return setErrors(["try again in a moment (we couldn't reach the calendar)"])
      if (res.ok) return setStatus("booked")
      if (res.reason === "taken") {
        setSlot(null)
        setRefreshKey((k) => k + 1)
      }
      setErrors([res.error.replace(/\.$/, "")])
    })
  }

  const reset = () => {
    setType("")
    setDate("")
    setTime("")
    setSlot(null)
    setLookId("")
    setDetails((d) => ({ ...d, notes: "" }))
    setErrors([])
    setStatus("idle")
    setRefreshKey((k) => k + 1)
  }

  const embedded = mode.provider === "calendly" || mode.provider === "google-page"
  const errorText = errors.length ? (errors.length === 1 && /^[A-Z]/.test(errors[0]) ? `${errors[0]}.` : `To book, please ${sentence(errors)}.`) : null

  return (
    <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-16 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-20">
      <div className="min-w-0 space-y-20">
        <Step n={1} title="What is it for?" done={!!type}>
          <TypePicker value={type} onChange={setType} />
        </Step>

        {mode.provider === "email" && (
          <Step n={2} title="When suits you?" hint="Choose a preferred day and time of day. We'll confirm the exact time with you." done={!!date && !!time}>
            <DayStrip days={days} value={date} onChange={setDate} />
            <p className="field-label mt-8">Time of day</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {timeWindows.map((t) => (
                <Pill key={t} name="time" value={t} checked={time === t} onChange={() => setTime(t)}>
                  {t}
                </Pill>
              ))}
            </div>
          </Step>
        )}

        {mode.provider === "google" && (
          <Step n={2} title="When suits you?" hint="These times are free in our diary right now. Pick one and it's yours." done={!!slot}>
            <SlotPicker type={type} value={slot} onChange={onSlot} timeZoneLabel={mode.timeZoneLabel} refreshKey={refreshKey} />
          </Step>
        )}

        <Step n={embedded ? 2 : 3} title="Have a look in mind?" hint="Optional. Pick one from the lookbook and we'll have it ready to talk through." done={!!look}>
          <LookPicker value={lookId} onChange={setLookId} />
        </Step>

        {embedded ? (
          <Step n={3} title="Pick a time" hint={mode.provider === "calendly" ? "Choose a time and add your details to confirm." : "Choose a free time and add your details to confirm."} done={status === "booked"}>
            {type ? (
              <CalendarEmbed provider={mode.provider} url={mode.urls[type]} prefill={{ note: look ? `I'm interested in ${look.name}` : undefined }} onScheduled={onScheduled} />
            ) : (
              <p className="rounded-2xl border border-dashed border-ink/20 px-5 py-6 text-sm text-mute">Choose what the appointment is for first, and the calendar will appear here.</p>
            )}
          </Step>
        ) : (
          <Step n={4} title="Your details" done={detailsDone}>
            <DetailsFields value={details} onChange={setDetails} wedding={type === "wedding"} />
            {/* honeypot for bots: hidden from people and screen readers */}
            <input ref={honeypot} name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-px w-px opacity-0" />
          </Step>
        )}
      </div>

      <Ticket kind={mode.provider === "email" ? "Request" : "Booking"}>
        <dl className="mt-6">
          <TicketRow label="For" value={typeInfo ? `${typeInfo.title}${mode.provider === "google" ? ` · ${typeInfo.minutes} min` : ""}` : undefined} />
          {mode.provider === "email" && (
            <>
              <TicketRow label="Day" value={date ? shortDate(date) : undefined} />
              <TicketRow label="Time" value={time || undefined} />
            </>
          )}
          {mode.provider === "google" && (
            <>
              <TicketRow label="Day" value={slot?.dayLabel} />
              <TicketRow label="Time" value={slot ? `${slot.label} – ${new Date(slot.end).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: mode.timeZone })}` : undefined} />
            </>
          )}
          <TicketRow label="Look" value={look?.name}>
            {look && (
              <span className="relative size-7 overflow-hidden rounded-full">
                <Image src={look.image} alt="" fill sizes="28px" className="object-cover" />
              </span>
            )}
          </TicketRow>
          {!embedded && <TicketRow label="Name" value={details.name.trim() || undefined} />}
        </dl>

        {errorText && (
          <p role="alert" className="mt-6 rounded-2xl bg-paper/10 px-4 py-3 text-sm leading-relaxed text-paper">
            {errorText}
          </p>
        )}

        {status === "sent" ? (
          <div role="status" className="mt-6">
            <Stamp label="Ready">Your email app should be open with the request written out. Send it and we&apos;ll reply to confirm the time.</Stamp>
            <p className="mt-4 text-xs leading-relaxed text-paper/50">
              Nothing opened? Email{" "}
              <a href={`mailto:${contact.email}`} className="underline">
                {contact.email}
              </a>{" "}
              or call{" "}
              <a href={contact.phoneHref} className="underline">
                {contact.phoneDisplay}
              </a>
              .
            </p>
            <ResetButton onClick={reset} />
          </div>
        ) : status === "booked" ? (
          <div role="status" className="mt-6">
            <Stamp label="Booked">
              {mode.provider === "google" ? (
                <>
                  You&apos;re booked in. A calendar invitation is on its way to <span className="text-paper">{details.email.trim()}</span>.
                </>
              ) : (
                <>You&apos;re booked in. Check your email for the confirmation.</>
              )}
            </Stamp>
            <ResetButton onClick={reset} />
          </div>
        ) : embedded ? (
          <p className="mt-8 text-center text-sm leading-relaxed text-paper/60">{type ? "Pick a time in the calendar to finish booking." : "Choose what the appointment is for to see the calendar."}</p>
        ) : (
          <div className="mt-8">
            {pending ? (
              <span className="btn btn-light pointer-events-none w-full justify-center opacity-80" role="status">
                <Loader2 className="size-4 animate-spin" /> Booking your time
              </span>
            ) : (
              <PillButton type="submit" label={mode.provider === "google" ? "Confirm booking" : "Request appointment"} variant="light" magnetic arrow className="w-full justify-center" />
            )}
            <p className="mt-4 text-center text-xs leading-relaxed text-paper/50">
              {mode.provider === "google" ? "We'll add it to our diary and email you an invitation." : "Opens your email app with the request addressed to us."}
            </p>
          </div>
        )}
      </Ticket>
    </form>
  )
}

function ResetButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-paper/60 hover:text-paper">
      <RotateCcw className="size-3.5" /> Book another
    </button>
  )
}
