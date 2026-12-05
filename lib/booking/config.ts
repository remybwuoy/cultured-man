/**
 * Which booking provider is switched on, worked out from environment variables (server only).
 * See docs/booking.md for setting each one up.
 *
 *   google       Google Calendar connected through the API: real free slots, events created directly
 *   calendly     a Calendly scheduling page embedded in the form
 *   google-page  a Google Calendar appointment-schedule booking page embedded in the form
 *   email        no calendar: the form writes an email request (the default)
 *
 * BOOKING_PROVIDER picks one explicitly; otherwise the first one that is fully configured is used,
 * in the order above.
 */

import { appointmentTypes, bookingSchedule, type AppointmentType } from "@/lib/atelier"
import { isValidTimeZone, timeZoneLabel } from "./time"

export type Provider = "google" | "calendly" | "google-page" | "email"

/** What the booking form needs to know: safe to send to the browser. */
export type BookingMode =
  | { provider: "email" }
  | { provider: "google"; timeZone: string; timeZoneLabel: string }
  | { provider: "calendly" | "google-page"; urls: Record<AppointmentType, string> }

export type GoogleCredentials = { clientId: string; clientSecret: string; refreshToken: string; calendarId: string }

const env = (name: string) => process.env[name]?.trim() || undefined

export function bookingTimeZone() {
  const tz = env("BOOKING_TIMEZONE")
  return tz && isValidTimeZone(tz) ? tz : bookingSchedule.timeZone
}

export function googleCredentials(): GoogleCredentials | null {
  const clientId = env("GOOGLE_CLIENT_ID")
  const clientSecret = env("GOOGLE_CLIENT_SECRET")
  const refreshToken = env("GOOGLE_REFRESH_TOKEN")
  if (!clientId || !clientSecret || !refreshToken) return null
  return { clientId, clientSecret, refreshToken, calendarId: env("GOOGLE_CALENDAR_ID") ?? "primary" }
}

const ALLOWED_EMBED_HOSTS: Record<"calendly" | "google-page", string[]> = {
  calendly: ["calendly.com"],
  "google-page": ["calendar.google.com", "calendar.app.google"],
}

/**
 * Embed links per appointment type: PREFIX_URL for all, PREFIX_URL_WEDDING (etc.) to override one.
 * Links on other hosts are ignored so a typo can't embed some other site.
 */
function embedUrls(kind: "calendly" | "google-page"): Record<AppointmentType, string> | null {
  const prefix = kind === "calendly" ? "CALENDLY_URL" : "GOOGLE_BOOKING_PAGE_URL"
  const valid = (value: string | undefined) => {
    if (!value) return undefined
    try {
      const url = new URL(value)
      return url.protocol === "https:" && ALLOWED_EMBED_HOSTS[kind].includes(url.hostname) ? url.toString() : undefined
    } catch {
      return undefined
    }
  }
  const fallback = valid(env(prefix))
  const urls = {} as Record<AppointmentType, string>
  for (const t of appointmentTypes) {
    const url = valid(env(`${prefix}_${t.id.toUpperCase()}`)) ?? fallback
    if (!url) return null
    urls[t.id] = url
  }
  return urls
}

export function getBookingMode(): BookingMode {
  const wanted = env("BOOKING_PROVIDER")?.toLowerCase() as Provider | undefined
  const order: Provider[] = wanted ? [wanted] : ["google", "calendly", "google-page"]

  for (const provider of order) {
    if (provider === "google" && googleCredentials()) {
      const timeZone = bookingTimeZone()
      return { provider, timeZone, timeZoneLabel: timeZoneLabel(timeZone) }
    }
    if (provider === "calendly" || provider === "google-page") {
      const urls = embedUrls(provider)
      if (urls) return { provider, urls }
    }
  }
  if (wanted && wanted !== "email") console.warn(`[booking] BOOKING_PROVIDER=${wanted} is not fully configured; falling back to email requests.`)
  return { provider: "email" }
}
