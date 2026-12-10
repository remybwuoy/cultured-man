"use client"

import { useEffect, useId, useRef, useState, type ReactNode } from "react"
import dynamic from "next/dynamic"
import { Plus, RotateCcw } from "lucide-react"
import { PillButton } from "@/components/ui/pill-button"
import { Pill } from "@/components/booking/parts"
import { motionAllowed } from "@/lib/motion"
import { cn } from "@/lib/utils"
import {
  bodies,
  bottomFor,
  colourName,
  defaultOutfit,
  describeOutfit,
  palette,
  skirtFits,
  skirtLengths,
  sleeves,
  topFits,
  topLengths,
  trouserFits,
  trouserLengths,
  type Option,
  type Outfit,
} from "@/lib/fitting-room"
import type { StageHandle } from "./stage"

// three.js only loads once the fitting room is near the screen (see `near` below)
const Stage = dynamic(() => import("./stage").then((m) => m.Stage), { ssr: false, loading: () => <StageLoading /> })

function StageLoading() {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <p className="animate-pulse text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-mute">Setting up the fitting room…</p>
    </div>
  )
}

const views = [
  { label: "Front", angle: 0 },
  { label: "Side", angle: Math.PI / 2 },
  { label: "Back", angle: Math.PI },
]

/**
 * Virtual fitting room: pick a figure, put on a top and a skirt or trousers, change their length,
 * fit and colour, and turn the figure to see it from every side. The look can be taken straight
 * to the booking form.
 */
export function FittingRoom() {
  const [outfit, setOutfit] = useState<Outfit>(defaultOutfit)
  const stage = useRef<StageHandle>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  const [visible, setVisible] = useState(false)
  const [dark, setDark] = useState(false)
  const [motion, setMotion] = useState(true)
  const [turned, setTurned] = useState(false)

  // Load the 3D stage shortly before it scrolls into view, and only animate it while visible.
  useEffect(() => {
    const el = panel.current
    if (!el) return
    const load = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "600px 0px" })
    const show = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    load.observe(el)
    show.observe(el)
    return () => {
      load.disconnect()
      show.disconnect()
    }
  }, [])

  // Follow the site's theme (the plinth and lights change with it) and reduced motion.
  useEffect(() => {
    const root = document.documentElement
    const sync = () => setDark(root.classList.contains("dark"))
    sync()
    setMotion(motionAllowed())
    const mo = new MutationObserver(sync)
    mo.observe(root, { attributes: true, attributeFilter: ["class"] })
    return () => mo.disconnect()
  }, [])

  const set = <K extends "top" | "skirt" | "trousers">(kind: K, patch: Partial<Outfit[K]>) =>
    setOutfit((o) => ({ ...o, [kind]: { ...o[kind], ...patch } }))

  const bottom = bottomFor(outfit.body)
  const summary = describeOutfit(outfit)
  const bookHref = `/book?type=consultation&note=${encodeURIComponent(`Fitting room look: ${summary}.`)}`

  return (
    <section aria-labelledby="fitting-title" className="container pb-24 md:pb-36">
      <div className="grid gap-10 md:grid-cols-[1.2fr_1fr] md:items-end">
        <div>
          <p className="eyebrow" data-reveal="fade">
            Virtual fitting room
          </p>
          <h2 id="fitting-title" className="mt-6 text-display-lg font-medium" data-reveal="lines">
            <span className="mask">
              <span>Dress the</span>
            </span>{" "}
            <span className="mask">
              <span>
                <em className="accent">form.</em>
              </span>
            </span>
          </h2>
        </div>
        <p className="max-w-md leading-relaxed text-mute md:pb-3" data-reveal="up">
          Choose a figure, put on a top and a skirt or trousers, then change the length, the fit and the colour. Drag the
          figure to see it from every side.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-8 md:mt-16 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
        {/* stage */}
        <div
          ref={panel}
          className="relative h-[min(80svh,46rem)] min-h-[30rem] overflow-hidden rounded-[28px] bg-[radial-gradient(ellipse_at_50%_38%,rgb(var(--c-paper))_0%,rgb(var(--c-stone))_75%)] lg:sticky lg:top-28"
          data-reveal="clip"
          data-cursor-label="Drag"
          onPointerDown={() => setTurned(true)}
        >
          {near ? <Stage ref={stage} outfit={outfit} dark={dark} motion={motion} active={visible} /> : <StageLoading />}
          <p
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute left-1/2 top-5 -translate-x-1/2 rounded-full bg-paper/80 px-4 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-ink/70 backdrop-blur transition-all duration-700 ease-expo",
              turned && "-translate-y-3 opacity-0",
            )}
          >
            Drag to turn
          </p>
          <div className="absolute inset-x-0 bottom-5 flex justify-center gap-1.5" role="group" aria-label="Turn the figure">
            {views.map((v) => (
              <button
                key={v.label}
                type="button"
                onClick={() => stage.current?.view(v.angle)}
                className="rounded-full bg-paper/85 px-4 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-ink shadow-sm backdrop-blur transition-all duration-500 ease-expo hover:-translate-y-0.5 hover:bg-ink hover:text-paper"
              >
                {v.label}
              </button>
            ))}
          </div>
          <p className="sr-only" aria-live="polite">
            {`${outfit.body === "female" ? "Female" : "Male"} figure wearing: ${summary}.`}
          </p>
        </div>

        {/* controls */}
        <div className="min-w-0 space-y-5" data-reveal="up">
          <Group title="Figure">
            <Choices name="body" options={bodies} value={outfit.body} onChange={(body) => setOutfit((o) => ({ ...o, body }))} />
          </Group>

          <Garment title="Top" on={outfit.top.on} onToggle={(on) => set("top", { on })}>
            <Row label="Length">
              <Choices name="top-length" options={topLengths} value={outfit.top.length} onChange={(length) => set("top", { length })} />
            </Row>
            <Row label="Fit">
              <Choices name="top-fit" options={topFits} value={outfit.top.fit} onChange={(fit) => set("top", { fit })} />
            </Row>
            <Row label="Sleeves">
              <Choices name="top-sleeve" options={sleeves} value={outfit.top.sleeve} onChange={(sleeve) => set("top", { sleeve })} />
            </Row>
            <Row label={`Colour · ${colourName(outfit.top.colour)}`}>
              <Swatches value={outfit.top.colour} onChange={(colour) => set("top", { colour })} />
            </Row>
          </Garment>

          {bottom === "skirt" ? (
            <Garment title="Skirt" on={outfit.skirt.on} onToggle={(on) => set("skirt", { on })}>
              <Row label="Length">
                <Choices name="skirt-length" options={skirtLengths} value={outfit.skirt.length} onChange={(length) => set("skirt", { length })} />
              </Row>
              <Row label="Fit">
                <Choices name="skirt-fit" options={skirtFits} value={outfit.skirt.fit} onChange={(fit) => set("skirt", { fit })} />
              </Row>
              <Row label={`Colour · ${colourName(outfit.skirt.colour)}`}>
                <Swatches value={outfit.skirt.colour} onChange={(colour) => set("skirt", { colour })} />
              </Row>
            </Garment>
          ) : (
            <Garment title="Trousers" on={outfit.trousers.on} onToggle={(on) => set("trousers", { on })}>
              <Row label="Length">
                <Choices name="trouser-length" options={trouserLengths} value={outfit.trousers.length} onChange={(length) => set("trousers", { length })} />
              </Row>
              <Row label="Fit">
                <Choices name="trouser-fit" options={trouserFits} value={outfit.trousers.fit} onChange={(fit) => set("trousers", { fit })} />
              </Row>
              <Row label={`Colour · ${colourName(outfit.trousers.colour)}`}>
                <Swatches value={outfit.trousers.colour} onChange={(colour) => set("trousers", { colour })} />
              </Row>
            </Garment>
          )}

          <div className="rounded-[22px] bg-ink p-6 text-paper on-dark md:p-7">
            <p className="field-label text-paper/50">Your look</p>
            <p className="mt-3 leading-relaxed">{summary}.</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <PillButton href={bookHref} label="Book this look" variant="light" arrow />
              <button
                type="button"
                onClick={() => setOutfit({ ...defaultOutfit, body: outfit.body })}
                className="group inline-flex items-center gap-2 rounded-full px-4 py-3 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-paper/70 transition-colors hover:text-paper"
              >
                <RotateCcw className="size-3.5 transition-transform duration-700 ease-expo group-hover:-rotate-[200deg]" />
                Start again
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ parts */

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="rounded-[22px] border border-ink/10 bg-paper-deep p-5 md:p-6">
      <legend className="sr-only">{title}</legend>
      <p className="field-label mb-3" aria-hidden="true">
        {title}
      </p>
      {children}
    </fieldset>
  )
}

function Garment({ title, on, onToggle, children }: { title: string; on: boolean; onToggle: (on: boolean) => void; children: ReactNode }) {
  const id = useId()
  return (
    <fieldset className="rounded-[22px] border border-ink/10 bg-paper-deep p-5 md:p-6">
      <legend className="sr-only">{title}</legend>
      <div className="flex items-center justify-between gap-4">
        <p className="font-display text-2xl font-medium" aria-hidden="true">
          {title}
        </p>
        {/* wearing it or not */}
        <label htmlFor={id} className="flex cursor-pointer items-center gap-3 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-mute">
          {on ? "Wearing" : "Off"}
          <input id={id} type="checkbox" role="switch" checked={on} onChange={(e) => onToggle(e.target.checked)} className="peer sr-only" aria-label={`Wear the ${title.toLowerCase()}`} />
          <span className="relative h-7 w-12 rounded-full bg-ink/15 transition-colors duration-500 peer-checked:bg-ink peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-camel">
            <span className={cn("absolute left-1 top-1 size-5 rounded-full bg-paper shadow transition-transform duration-500 ease-expo", on && "translate-x-5")} />
          </span>
        </label>
      </div>
      <div className={cn("grid transition-[grid-template-rows,opacity] duration-700 ease-expo", on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-40")}>
        <div className="space-y-5 overflow-hidden pt-5" inert={!on}>
          {children}
        </div>
      </div>
    </fieldset>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="field-label mb-2.5">{label}</p>
      {children}
    </div>
  )
}

function Choices<T extends string>({ name, options, value, onChange }: { name: string; options: Option<T>[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <Pill key={o.id} name={name} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} className="px-4 py-2 text-[0.8rem]">
          {o.label}
        </Pill>
      ))}
    </div>
  )
}

function Swatches({ value, onChange }: { value: string; onChange: (hex: string) => void }) {
  const custom = !palette.some((p) => p.hex.toLowerCase() === value.toLowerCase())
  return (
    <div className="flex flex-wrap items-center gap-2">
      {palette.map((p) => {
        const on = p.hex.toLowerCase() === value.toLowerCase()
        return (
          <button
            key={p.hex}
            type="button"
            onClick={() => onChange(p.hex)}
            aria-label={p.name}
            aria-pressed={on}
            title={p.name}
            className={cn(
              "size-8 rounded-full border border-ink/15 shadow-[inset_0_-6px_10px_rgba(0,0,0,0.12)] transition-transform duration-500 ease-expo hover:-translate-y-0.5 hover:scale-110",
              on && "scale-110 ring-2 ring-ink ring-offset-2 ring-offset-paper-deep",
            )}
            style={{ backgroundColor: p.hex }}
          />
        )
      })}
      {/* any colour */}
      <label
        title="Any colour"
        className={cn(
          "relative grid size-8 cursor-pointer place-items-center overflow-hidden rounded-full border border-ink/15 bg-[conic-gradient(#A8322D,#B88A57,#6F7F5E,#4D6E9A,#C9758B,#A8322D)] transition-transform duration-500 ease-expo hover:scale-110 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-camel",
          custom && "scale-110 ring-2 ring-ink ring-offset-2 ring-offset-paper-deep",
        )}
        style={custom ? { background: value } : undefined}
      >
        <Plus className="size-3.5 text-white mix-blend-difference" />
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" aria-label="Pick any colour" />
      </label>
    </div>
  )
}
