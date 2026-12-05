"use client"

import { useRef, type ReactNode } from "react"
import Image from "next/image"
import { Check, ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { looks } from "@/lib/looks"
import { appointmentTypes, type AppointmentType } from "@/lib/atelier"

const focusRing = "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-camel"

/** A numbered form section whose number turns into a tick once it's complete. */
export function Step({ n, title, hint, done, children }: { n: number; title: string; hint?: ReactNode; done: boolean; children: ReactNode }) {
  return (
    <fieldset className="min-w-0" data-reveal="up">
      <legend className="flex w-full items-center gap-4">
        <span
          className={cn(
            "relative grid size-10 shrink-0 place-items-center rounded-full border text-sm transition-colors duration-500",
            done ? "border-ink bg-ink text-paper" : "border-ink/20 text-mute",
          )}
          aria-hidden="true"
        >
          <span className={cn("font-display transition-all duration-500 ease-expo", done && "scale-50 opacity-0")}>{String(n).padStart(2, "0")}</span>
          <Check className={cn("absolute size-4 transition-all duration-500 ease-expo", done ? "scale-100 opacity-100" : "scale-50 opacity-0")} />
        </span>
        <span className="font-display text-2xl font-medium tracking-tight md:text-3xl">{title}</span>
        {done && <span className="sr-only">(done)</span>}
      </legend>
      {hint && <p className="mt-3 pl-14 text-sm text-mute">{hint}</p>}
      <div className="mt-7">{children}</div>
    </fieldset>
  )
}

/** A round pill radio (time of day, time slot). */
export function Pill({ name, value, checked, onChange, children, className }: { name: string; value: string; checked: boolean; onChange: () => void; children: ReactNode; className?: string }) {
  return (
    <label
      className={cn(
        "cursor-pointer rounded-full border px-6 py-3 text-sm tabular-nums transition-all duration-500 ease-expo",
        focusRing,
        checked ? "scale-[1.03] border-ink bg-ink text-paper" : "border-ink/20 hover:-translate-y-0.5 hover:border-ink",
        className,
      )}
    >
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} className="sr-only" />
      {children}
    </label>
  )
}

export function TypePicker({ value, onChange }: { value: AppointmentType | ""; onChange: (t: AppointmentType) => void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {appointmentTypes.map((t) => {
        const on = value === t.id
        return (
          <label
            key={t.id}
            className={cn(
              "group relative cursor-pointer rounded-[22px] border p-6 transition-all duration-500 ease-expo has-[:focus-visible]:outline-offset-2",
              focusRing,
              on ? "border-ink bg-ink text-paper" : "border-ink/15 bg-paper-deep hover:-translate-y-1 hover:border-ink",
            )}
          >
            <input type="radio" name="type" value={t.id} checked={on} onChange={() => onChange(t.id)} className="sr-only" />
            <span className="flex items-start justify-between gap-4">
              <span className="font-display text-xl font-medium">{t.title}</span>
              <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border transition-all duration-500 ease-expo", on ? "border-paper bg-paper text-ink" : "border-ink/25")} aria-hidden="true">
                <Check className={cn("size-3.5 transition-transform duration-500 ease-expo", on ? "scale-100" : "scale-0")} />
              </span>
            </span>
            <span className={cn("mt-3 block text-sm leading-relaxed", on ? "text-paper/70" : "text-mute")}>{t.text}</span>
          </label>
        )
      })}
    </div>
  )
}

export type DayOption = { value: string; weekday: string; day: number; month: string; label: string; disabled?: boolean; note?: string; weekend?: boolean }

/** A horizontally scrolling row of day chips with arrow buttons. */
export function DayStrip({ days, value, onChange, loading }: { days: DayOption[]; value: string; onChange: (v: string) => void; loading?: boolean }) {
  const stripRef = useRef<HTMLUListElement>(null)
  const scroll = (dir: 1 | -1) => stripRef.current?.scrollBy({ left: dir * stripRef.current.clientWidth * 0.8, behavior: "smooth" })

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <span className="field-label">Day</span>
        <div className="flex gap-2">
          <button type="button" onClick={() => scroll(-1)} aria-label="Earlier dates" className="grid size-10 place-items-center rounded-full border border-ink/15 transition-colors hover:bg-ink hover:text-paper">
            <ChevronLeft className="size-4" />
          </button>
          <button type="button" onClick={() => scroll(1)} aria-label="Later dates" className="grid size-10 place-items-center rounded-full border border-ink/15 transition-colors hover:bg-ink hover:text-paper">
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
      <ul
        ref={stripRef}
        className="relative -mx-2 mt-3 flex snap-x snap-mandatory scroll-px-2 gap-2 overflow-x-auto px-2 py-2 [mask-image:linear-gradient(to_right,black_90%,transparent)] [scrollbar-width:thin]"
        aria-label="Days"
        aria-busy={loading || undefined}
        data-lenis-prevent
      >
        {loading || days.length === 0
          ? Array.from({ length: 8 }, (_, i) => <li key={i} className="h-[5.75rem] w-[4.75rem] shrink-0 animate-pulse rounded-2xl bg-stone/60" />)
          : days.map((d) => {
              const on = value === d.value
              return (
                <li key={d.value} className="shrink-0 snap-start last:pr-10">
                  <label
                    className={cn(
                      "flex h-[5.75rem] w-[4.75rem] flex-col items-center justify-center rounded-2xl border transition-all duration-500 ease-expo",
                      focusRing,
                      d.disabled ? "cursor-not-allowed border-dashed border-ink/10 text-ink/30" : "cursor-pointer",
                      on ? "scale-[1.04] border-ink bg-ink text-paper" : !d.disabled && "border-ink/15 hover:-translate-y-0.5 hover:border-ink",
                    )}
                  >
                    <input type="radio" name="date" value={d.value} checked={on} disabled={d.disabled} onChange={() => onChange(d.value)} className="sr-only" aria-label={d.note ? `${d.label}, ${d.note}` : d.label} />
                    <span className={cn("text-[0.65rem] font-semibold uppercase tracking-[0.16em]", on ? "text-paper/70" : d.disabled ? "" : d.weekend ? "text-camel-deep" : "text-mute")}>{d.weekday}</span>
                    <span className={cn("font-display text-2xl font-medium leading-tight", d.disabled && "line-through decoration-1")}>{d.day}</span>
                    <span className={cn("text-[0.65rem] uppercase tracking-[0.12em]", on ? "text-paper/70" : d.disabled ? "" : "text-mute")}>{d.note ?? d.month}</span>
                  </label>
                </li>
              )
            })}
      </ul>
    </div>
  )
}

export function LookPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  return (
    <ul className="relative -mx-2 flex snap-x scroll-px-2 gap-3 overflow-x-auto px-2 py-2 [mask-image:linear-gradient(to_right,black_90%,transparent)] [scrollbar-width:thin]" aria-label="Looks" data-lenis-prevent>
      <li className="shrink-0 snap-start">
        <label
          className={cn(
            "grid h-40 w-28 cursor-pointer place-items-center rounded-2xl border border-dashed p-3 text-center text-sm transition-all duration-500 ease-expo",
            focusRing,
            !value ? "border-ink bg-ink text-paper" : "border-ink/25 text-mute hover:border-ink hover:text-ink",
          )}
        >
          <input type="radio" name="look" value="" checked={!value} onChange={() => onChange("")} className="sr-only" />
          Not yet
        </label>
      </li>
      {looks.map((l) => {
        const on = value === l.id
        return (
          <li key={l.id} className="shrink-0 snap-start last:pr-10">
            <label className={cn("group block w-28 cursor-pointer has-[:focus-visible]:outline-offset-2", focusRing)}>
              <input type="radio" name="look" value={l.id} checked={on} onChange={() => onChange(l.id)} className="sr-only" aria-label={l.name} />
              <span className={cn("relative block h-40 overflow-hidden rounded-2xl bg-stone ring-offset-2 ring-offset-paper transition-all duration-500 ease-expo", on ? "ring-2 ring-ink" : "group-hover:-translate-y-1")}>
                <Image src={l.image} alt="" fill sizes="112px" className={cn("object-cover transition-transform duration-700 ease-expo", on ? "scale-105" : "group-hover:scale-110")} />
                <span className={cn("absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-paper text-ink transition-all duration-500 ease-expo", on ? "scale-100 opacity-100" : "scale-50 opacity-0")} aria-hidden="true">
                  <Check className="size-3.5" />
                </span>
              </span>
              <span className={cn("mt-2 block text-xs leading-snug transition-colors", on ? "text-ink" : "text-mute")}>{l.name.replace(/^The /, "")}</span>
            </label>
          </li>
        )
      })}
    </ul>
  )
}

export type Details = { name: string; email: string; phone: string; notes: string }

export function DetailsFields({ value, onChange, wedding }: { value: Details; onChange: (d: Details) => void; wedding?: boolean }) {
  const set = (key: keyof Details) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange({ ...value, [key]: e.target.value })
  return (
    <div className="grid gap-10 sm:grid-cols-2">
      <label className="block">
        <span className="field-label">Name</span>
        <input className="field mt-2" value={value.name} onChange={set("name")} autoComplete="name" required />
      </label>
      <label className="block">
        <span className="field-label">Email</span>
        <input className="field mt-2" type="email" value={value.email} onChange={set("email")} autoComplete="email" required />
      </label>
      <label className="block sm:col-span-2">
        <span className="field-label">Phone (optional)</span>
        <input className="field mt-2" type="tel" value={value.phone} onChange={set("phone")} autoComplete="tel" />
      </label>
      <label className="block sm:col-span-2">
        <span className="field-label">Anything we should know? (optional)</span>
        <textarea
          className="field mt-2 min-h-28 resize-y"
          rows={3}
          value={value.notes}
          onChange={set("notes")}
          placeholder={wedding ? "The date of the wedding and how many in the party" : "The occasion, a deadline, colours you like…"}
        />
      </label>
    </div>
  )
}

export function TicketRow({ label, value, children }: { label: string; value?: string; children?: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-6 border-b border-dashed border-paper/15 py-3.5 last:border-0">
      <dt className="shrink-0 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-paper/50">{label}</dt>
      <dd className="min-w-0 text-right">
        {value ? (
          <span key={value} className="inline-flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 duration-500">
            {children}
            {value}
          </span>
        ) : (
          <span className="text-paper/30">Not chosen</span>
        )}
      </dd>
    </div>
  )
}

/** The dark garment-tag card that sums up the appointment. */
export function Ticket({ kind, children }: { kind: string; children: ReactNode }) {
  return (
    <aside aria-label="Your appointment" className="lg:sticky lg:top-28 lg:self-start">
      <div className="on-dark relative rounded-[28px] bg-ink p-3 text-paper shadow-[0_40px_80px_-40px_rgba(18,16,14,0.6)]" data-reveal="up" data-reveal-delay="0.15">
        <span className="absolute left-1/2 top-5 size-4 -translate-x-1/2 rounded-full bg-paper shadow-[inset_0_2px_3px_rgba(0,0,0,0.35)]" aria-hidden="true" />
        <div className="rounded-[20px] border border-dashed border-paper/25 px-6 pb-7 pt-12 md:px-8">
          <div className="flex items-end justify-between gap-4">
            <p className="font-display text-2xl font-medium">Your appointment</p>
            <p className="text-[0.65rem] uppercase tracking-[0.2em] text-paper/40">{kind}</p>
          </div>
          {children}
        </div>
      </div>
    </aside>
  )
}

/** The rubber stamp shown once a request is ready or a booking is made. */
export function Stamp({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-4">
      <span className="grid size-16 shrink-0 -rotate-12 place-items-center rounded-full border-2 border-camel-light text-[0.6rem] font-bold uppercase tracking-[0.16em] text-camel-light animate-in zoom-in-150 fade-in duration-500">
        {label}
      </span>
      <div className="text-sm leading-relaxed text-paper/80">{children}</div>
    </div>
  )
}
