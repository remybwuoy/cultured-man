"use server"

import { z } from "zod"
import { BOOKING_DAYS_AHEAD, getAppointmentType } from "@/lib/atelier"
import { getLook } from "@/lib/looks"
import { buildAvailability, findSlot, type DayAvailability } from "@/lib/booking/availability"
import { bookingTimeZone, getBookingMode, googleCredentials } from "@/lib/booking/config"
import { createEvent, freeBusy } from "@/lib/booking/google"

export type AvailabilityResult = { ok: true; days: DayAvailability[] } | { ok: false; error: string }

export type BookingResult =
  | { ok: true; start: string; end: string }
  | { ok: false; error: string; reason?: "taken" | "invalid" | "unavailable" }

const UNAVAILABLE = "Online booking isn't available just now. Please call or email us and we'll book you in."

/** Free slots for an appointment type over the next few weeks, from the connected Google Calendar. */
export async function getAvailability(typeId: string): Promise<AvailabilityResult> {
  const type = getAppointmentType(typeId)
  const creds = googleCredentials()
  if (!type) return { ok: false, error: "Unknown appointment type." }
  if (getBookingMode().provider !== "google" || !creds) return { ok: false, error: UNAVAILABLE }

  try {
    const now = new Date()
    const busy = await freeBusy(creds, now, new Date(now.getTime() + (BOOKING_DAYS_AHEAD + 1) * 86_400_000))
    return { ok: true, days: buildAvailability({ minutes: type.minutes, busy, timeZone: bookingTimeZone(), now }) }
  } catch (err) {
    console.error("[booking] availability failed:", err)
    return { ok: false, error: UNAVAILABLE }
  }
}

const bookingSchema = z.object({
  type: z.string(),
  start: z.iso.datetime(),
  name: z.string().trim().min(1, "Please add your name.").max(120),
  email: z.email("Please add a valid email address.").max(200),
  phone: z.string().trim().max(40).optional().default(""),
  notes: z.string().trim().max(2000).optional().default(""),
  lookId: z.string().optional().default(""),
  /** honeypot: people never see this field, bots fill it in */
  company: z.string().optional().default(""),
})

export type BookingInput = z.input<typeof bookingSchema>

/** Books a slot in the connected Google Calendar and sends the client an invitation. */
export async function createBooking(input: BookingInput): Promise<BookingResult> {
  const parsed = bookingSchema.safeParse(input)
  if (!parsed.success) return { ok: false, reason: "invalid", error: parsed.error.issues[0]?.message ?? "Please check your details." }
  const data = parsed.data
  const type = getAppointmentType(data.type)
  if (!type) return { ok: false, reason: "invalid", error: "Please choose what the appointment is for." }
  // Quietly "succeed" for bots so they don't retry.
  if (data.company) return { ok: true, start: data.start, end: data.start }

  const creds = googleCredentials()
  if (getBookingMode().provider !== "google" || !creds) return { ok: false, reason: "unavailable", error: UNAVAILABLE }

  try {
    // Re-check against the calendar as it is now, so two people can't take the same slot.
    const now = new Date()
    const busy = await freeBusy(creds, now, new Date(now.getTime() + (BOOKING_DAYS_AHEAD + 1) * 86_400_000))
    const timeZone = bookingTimeZone()
    const match = findSlot(buildAvailability({ minutes: type.minutes, busy, timeZone, now }), data.start)
    if (!match) return { ok: false, reason: "taken", error: "Sorry, that time has just been taken. Please choose another." }

    const look = getLook(data.lookId)
    const site = process.env.NEXT_PUBLIC_SITE_URL
    const description = [
      `${type.title}, booked on the website.`,
      "",
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      data.phone && `Phone: ${data.phone}`,
      look && `Look: ${look.name}${site ? ` (${site}/lookbook/${look.id})` : ""}`,
      data.notes && `\nNotes:\n${data.notes}`,
    ]
      .filter((line) => typeof line === "string")
      .join("\n")

    await createEvent(creds, {
      summary: `${type.title} · ${data.name}`,
      description,
      start: match.slot.start,
      end: match.slot.end,
      timeZone,
      attendee: { email: data.email, name: data.name },
    })
    return { ok: true, start: match.slot.start, end: match.slot.end }
  } catch (err) {
    console.error("[booking] create failed:", err)
    return { ok: false, reason: "unavailable", error: UNAVAILABLE }
  }
}
