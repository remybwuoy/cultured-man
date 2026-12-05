/**
 * Free appointment slots: the atelier's opening hours, minus whatever is already in the calendar.
 * Pure functions, so the same rules decide what the visitor sees and what the server accepts.
 */

import { BOOKING_DAYS_AHEAD, bookingSchedule } from "@/lib/atelier"
import { addDays, minutesOf, ymd, zonedParts, zonedToUtc } from "./time"

export type Busy = { start: number; end: number }

export type Slot = {
  /** ISO instant */
  start: string
  end: string
  /** wall-clock time in the atelier's zone, "10:30" */
  label: string
}

export type DayAvailability = {
  date: string
  weekday: string
  day: number
  month: string
  closed: boolean
  slots: Slot[]
}

type Options = {
  minutes: number
  busy: Busy[]
  timeZone: string
  now?: Date
  schedule?: typeof bookingSchedule
  days?: number
}

const pad = (n: number) => String(n).padStart(2, "0")

export function buildAvailability({ minutes, busy, timeZone, now = new Date(), schedule = bookingSchedule, days = BOOKING_DAYS_AHEAD }: Options): DayAvailability[] {
  const earliest = now.getTime() + schedule.minNoticeHours * 3_600_000
  const buffer = schedule.bufferMinutes * 60_000
  const today = zonedParts(now, timeZone)
  const result: DayAvailability[] = []

  for (let i = 0; i < days; i++) {
    const d = addDays(today.year, today.month, today.day, i)
    const ranges = schedule.openingHours[d.weekday] ?? []
    const slots: Slot[] = []

    for (const [open, close] of ranges) {
      const closeAt = minutesOf(close)
      for (let m = minutesOf(open); m + minutes <= closeAt; m += schedule.slotStepMinutes) {
        const start = zonedToUtc(d.year, d.month, d.day, Math.floor(m / 60), m % 60, timeZone).getTime()
        const end = start + minutes * 60_000
        if (start < earliest) continue
        if (busy.some((b) => start < b.end + buffer && end > b.start - buffer)) continue
        slots.push({ start: new Date(start).toISOString(), end: new Date(end).toISOString(), label: `${pad(Math.floor(m / 60))}:${pad(m % 60)}` })
      }
    }

    const noon = zonedToUtc(d.year, d.month, d.day, 12, 0, timeZone)
    result.push({
      date: ymd(d.year, d.month, d.day),
      weekday: noon.toLocaleDateString("en-GB", { weekday: "short", timeZone }),
      day: d.day,
      month: noon.toLocaleDateString("en-GB", { month: "short", timeZone }),
      closed: ranges.length === 0,
      slots,
    })
  }

  // Today is only worth showing if something is still bookable.
  if (result[0] && result[0].slots.length === 0) result.shift()
  return result
}

/** The slot starting at `startIso`, if it is genuinely free under the same rules. */
export function findSlot(availability: DayAvailability[], startIso: string) {
  const t = Date.parse(startIso)
  for (const day of availability) for (const slot of day.slots) if (Date.parse(slot.start) === t) return { day, slot }
  return null
}
