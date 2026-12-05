"use client"

import { useEffect, useMemo, useState } from "react"
import { Loader2 } from "lucide-react"
import { getAvailability } from "@/app/actions/booking-actions"
import type { DayAvailability, Slot } from "@/lib/booking/availability"
import type { AppointmentType } from "@/lib/atelier"
import { contact } from "@/lib/site"
import { DayStrip, Pill, type DayOption } from "./parts"

export type ChosenSlot = Slot & { dayLabel: string }

type Props = {
  type: AppointmentType | ""
  value: ChosenSlot | null
  onChange: (slot: ChosenSlot | null) => void
  timeZoneLabel: string
  /** bump to fetch fresh availability (e.g. after a slot was taken) */
  refreshKey: number
}

/** Free days and times from the connected Google Calendar for the chosen appointment type. */
export function SlotPicker({ type, value, onChange, timeZoneLabel, refreshKey }: Props) {
  const [days, setDays] = useState<DayAvailability[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [date, setDate] = useState("")

  useEffect(() => {
    if (!type) return
    let live = true
    setLoading(true)
    setError(null)
    onChange(null)
    getAvailability(type)
      .then((res) => {
        if (!live) return
        if (!res.ok) {
          setError(res.error)
          setDays([])
          return
        }
        setDays(res.days)
        // Open the first day that has room, so times show straight away.
        setDate((current) => (res.days.some((d) => d.date === current && d.slots.length) ? current : (res.days.find((d) => d.slots.length)?.date ?? "")))
      })
      .catch(() => live && setError("We couldn't load the calendar. Please try again, or call us."))
      .finally(() => live && setLoading(false))
    return () => {
      live = false
    }
    // onChange is stable enough for this purpose; refetch only when the type or refresh key changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, refreshKey])

  const options: DayOption[] = useMemo(
    () =>
      (days ?? []).map((d) => ({
        value: d.date,
        weekday: d.weekday,
        day: d.day,
        month: d.month,
        label: `${d.weekday} ${d.day} ${d.month}`,
        disabled: d.slots.length === 0,
        note: d.closed ? "Closed" : d.slots.length === 0 ? "Full" : undefined,
      })),
    [days],
  )
  const day = days?.find((d) => d.date === date)

  if (!type) {
    return <p className="rounded-2xl border border-dashed border-ink/20 px-5 py-6 text-sm text-mute">Choose what the appointment is for first, and we&apos;ll show the free times.</p>
  }
  if (error) {
    return (
      <p role="alert" className="rounded-2xl bg-destructive/10 px-5 py-4 text-sm leading-relaxed text-destructive">
        {error}{" "}
        <a href={contact.phoneHref} className="underline">
          {contact.phoneDisplay}
        </a>
      </p>
    )
  }

  return (
    <div>
      <DayStrip
        days={options}
        value={date}
        loading={loading || !days}
        onChange={(v) => {
          setDate(v)
          onChange(null)
        }}
      />
      <div className="mt-8 flex items-baseline justify-between gap-4">
        <p className="field-label">Time</p>
        <p className="text-xs text-mute">Times are {timeZoneLabel}</p>
      </div>
      <div className="mt-4 min-h-12" aria-live="polite">
        {loading ? (
          <span className="inline-flex items-center gap-2 text-sm text-mute">
            <Loader2 className="size-4 animate-spin" /> Checking the calendar…
          </span>
        ) : day && day.slots.length ? (
          <div key={day.date} className="flex flex-wrap gap-2">
            {day.slots.map((s, i) => (
              <span key={s.start} className="animate-in fade-in slide-in-from-bottom-2 duration-500" style={{ animationDelay: `${i * 25}ms`, animationFillMode: "both" }}>
                <Pill name="slot" value={s.start} checked={value?.start === s.start} onChange={() => onChange({ ...s, dayLabel: `${day.weekday} ${day.day} ${day.month}` })} className="px-5">
                  {s.label}
                </Pill>
              </span>
            ))}
          </div>
        ) : days && !days.some((d) => d.slots.length) ? (
          <p className="text-sm text-mute">No free times in the next few weeks. Please call or email us and we&apos;ll find one.</p>
        ) : (
          <p className="text-sm text-mute">Pick a day to see its times.</p>
        )}
      </div>
    </div>
  )
}
