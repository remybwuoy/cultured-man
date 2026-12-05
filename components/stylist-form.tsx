"use client"

import { useRef, useState, useTransition } from "react"
import { Loader2, RotateCcw } from "lucide-react"
import { cn } from "@/lib/utils"
import { submitStylistForm, type StylistResult } from "@/app/actions/stylist-actions"
import { fits, occasions } from "@/lib/looks"
import { PillButton } from "@/components/ui/pill-button"
import { LookCard } from "@/components/look-card"
import { scrollToTarget } from "@/lib/motion"

function ChoiceGroup({ legend, name, options, value, onChange }: { legend: string; name: string; options: readonly string[]; value: string; onChange: (v: string) => void }) {
  return (
    <fieldset>
      <legend className="field-label mb-4">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <label
            key={opt}
            className={cn(
              "cursor-pointer rounded-full border px-5 py-3 text-sm transition-all duration-500 ease-expo has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-camel",
              value === opt ? "scale-[1.03] border-ink bg-ink text-paper" : "border-ink/20 hover:-translate-y-0.5 hover:border-ink",
            )}
          >
            <input type="radio" name={name} value={opt} checked={value === opt} onChange={() => onChange(opt)} className="sr-only" />
            {opt}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function StylistForm() {
  const [form, setForm] = useState({ firstName: "", lastName: "", height: "", weight: "", preferredFit: "", occasion: "" })
  const [result, setResult] = useState<StylistResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const resultsRef = useRef<HTMLDivElement>(null)

  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }))

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    startTransition(async () => {
      try {
        const res = await submitStylistForm(form)
        if (!res.success) {
          setError(res.error ?? "Something went wrong. Please try again.")
          return
        }
        setResult(res)
        requestAnimationFrame(() => resultsRef.current && scrollToTarget(resultsRef.current, -110))
      } catch {
        setError("We couldn't reach the stylist just now. Please try again.")
      }
    })
  }

  return (
    <>
      <form onSubmit={submit} noValidate className="space-y-12">
        <div className="grid gap-10 sm:grid-cols-2">
          <label className="block">
            <span className="field-label">First name</span>
            <input className="field mt-2" value={form.firstName} onChange={(e) => set("firstName")(e.target.value)} autoComplete="given-name" required />
          </label>
          <label className="block">
            <span className="field-label">Last name</span>
            <input className="field mt-2" value={form.lastName} onChange={(e) => set("lastName")(e.target.value)} autoComplete="family-name" required />
          </label>
          <label className="block">
            <span className="field-label">Height (cm)</span>
            <input className="field mt-2" type="number" inputMode="numeric" min={120} max={230} value={form.height} onChange={(e) => set("height")(e.target.value)} required />
          </label>
          <label className="block">
            <span className="field-label">Weight (kg)</span>
            <input className="field mt-2" type="number" inputMode="numeric" min={35} max={250} value={form.weight} onChange={(e) => set("weight")(e.target.value)} required />
          </label>
        </div>

        <ChoiceGroup legend="Preferred fit" name="preferredFit" options={fits} value={form.preferredFit} onChange={set("preferredFit")} />
        <ChoiceGroup legend="Occasion" name="occasion" options={occasions} value={form.occasion} onChange={set("occasion")} />

        {error && (
          <p role="alert" className="rounded-2xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-6">
          {pending ? (
            <span className="btn btn-ink pointer-events-none opacity-80" role="status">
              <Loader2 className="size-4 animate-spin" /> Styling your looks
            </span>
          ) : (
            <PillButton type="submit" label="Get recommendations" magnetic arrow />
          )}
          <p className="max-w-xs text-xs leading-relaxed text-mute">Your details are only used to suggest looks; nothing is stored.</p>
        </div>
      </form>

      {result?.success && (
        <div ref={resultsRef} aria-live="polite" className="mt-24 border-t border-ink/15 pt-16">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow">Your recommendations</p>
              <p className="mt-5 max-w-2xl font-display text-display-sm font-medium" data-reveal="up">
                {result.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setResult(null)
                scrollToTarget(0)
              }}
              className="inline-flex items-center gap-2 self-start text-sm font-semibold uppercase tracking-[0.16em] text-mute hover:text-ink md:self-auto"
            >
              <RotateCcw className="size-4" /> Start again
            </button>
          </div>
          <div className="mt-14 grid gap-x-6 gap-y-14 sm:grid-cols-2">
            {result.recommendations?.map((look, i) => (
              <div key={look.id} data-reveal="up" data-reveal-delay={String(i * 0.08)} data-reveal-start="top 98%">
                <LookCard look={look} sizes="(min-width: 1024px) 28vw, (min-width: 640px) 45vw, 90vw" />
              </div>
            ))}
          </div>
          <div className="mt-16 flex flex-wrap gap-3">
            <PillButton href="/contact" label="Book a fitting" magnetic arrow />
            <PillButton href="/lookbook" label="See the full lookbook" variant="ghost" />
          </div>
        </div>
      )}
    </>
  )
}
