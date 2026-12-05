/**
 * Time-zone arithmetic without a date library: enough to turn "Tuesday 10:00 in Accra" into an
 * exact instant and back, including zones with daylight saving.
 */

const partsFormatter = new Map<string, Intl.DateTimeFormat>()

function formatter(timeZone: string) {
  let f = partsFormatter.get(timeZone)
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
    })
    partsFormatter.set(timeZone, f)
  }
  return f
}

/** The wall-clock date and time of an instant in a time zone. */
export function zonedParts(date: Date, timeZone: string) {
  const p: Record<string, number> = {}
  for (const { type, value } of formatter(timeZone).formatToParts(date)) if (type !== "literal") p[type] = Number(value)
  return { year: p.year, month: p.month, day: p.day, hour: p.hour, minute: p.minute, second: p.second }
}

/** How far the zone is ahead of UTC at that instant, in ms. */
function offsetMs(date: Date, timeZone: string) {
  const p = zonedParts(date, timeZone)
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second)
  return asUtc - Math.floor(date.getTime() / 1000) * 1000
}

/** The instant at which the wall clock in `timeZone` reads y-m-d h:min. */
export function zonedToUtc(year: number, month: number, day: number, hour: number, minute: number, timeZone: string) {
  const guess = Date.UTC(year, month - 1, day, hour, minute)
  const first = offsetMs(new Date(guess), timeZone)
  let t = guess - first
  // Around a daylight-saving change the offset at the result can differ from the guess's.
  const second = offsetMs(new Date(t), timeZone)
  if (second !== first) t = guess - second
  return new Date(t)
}

/** "2026-12-07" */
export const ymd = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`

/** Adds days to a calendar date (no time zone involved). */
export function addDays(y: number, m: number, d: number, days: number) {
  const t = new Date(Date.UTC(y, m - 1, d + days))
  return { year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate(), weekday: t.getUTCDay() }
}

/** "09:30" -> 570 */
export const minutesOf = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number)
  return h * 60 + m
}

/** "Accra time (GMT)" */
export function timeZoneLabel(timeZone: string, at = new Date()) {
  const city = timeZone.split("/").pop()!.replace(/_/g, " ")
  const short = new Intl.DateTimeFormat("en-GB", { timeZone, timeZoneName: "short" }).formatToParts(at).find((p) => p.type === "timeZoneName")?.value
  return short ? `${city} time (${short})` : `${city} time`
}

export function isValidTimeZone(timeZone: string) {
  try {
    new Intl.DateTimeFormat("en-GB", { timeZone })
    return true
  } catch {
    return false
  }
}
