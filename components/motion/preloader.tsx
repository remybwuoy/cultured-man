"use client"

import { gsap } from "@/lib/motion"

/**
 * Preloader, drawn inside the page curtain on every page open (the first load and each move to
 * another page): a tailor's tape measure slides under a marker while a counter runs to 100. The
 * counter follows real loading (fonts, the load event and the images in view), held to a short
 * minimum so it reads as a moment, not a flicker.
 */

const UNIT = 14 // px per tape unit
const START = -60 // first unit drawn (left of the marker at 0)
const END = 160

function Tape() {
  const ticks = []
  for (let u = START; u <= END; u++) {
    const x = (u - START) * UNIT
    const h = u % 10 === 0 ? 22 : u % 5 === 0 ? 15 : 9
    ticks.push(<line key={u} x1={x} x2={x} y1={0} y2={h} stroke="#12100E" strokeWidth={u % 10 === 0 ? 1.4 : 1} />)
    if (u % 10 === 0 && u >= 0 && u <= 100)
      ticks.push(
        <text key={`t${u}`} x={x + 3} y={36} fontSize={11} fontFamily="var(--font-montserrat), sans-serif" fontWeight={600} fill="#12100E">
          {u}
        </text>,
      )
  }
  const width = (END - START) * UNIT
  return (
    <svg width={width} height={46} viewBox={`0 0 ${width} 46`} className="block" aria-hidden="true">
      <rect width={width} height={46} fill="#D9BE97" />
      <rect y={44} width={width} height={2} fill="#B88A57" />
      {ticks}
    </svg>
  )
}

export function PreloaderParts() {
  return (
    <div data-preloader className="pointer-events-none absolute inset-0">
      {/* counter and caption */}
      <div className="container absolute inset-x-0 bottom-28 flex items-end justify-between gap-6 md:bottom-32">
        <div className="mask">
          <p data-pl-count-wrap className="font-display text-[clamp(4.5rem,14vw,11rem)] font-light leading-[0.85] tracking-tight tabular-nums text-paper">
            <span data-pl-count>00</span>
            <span className="ml-1 align-top text-[0.3em] font-normal text-camel-light">%</span>
          </p>
        </div>
        <p data-pl-caption className="max-w-[14rem] pb-2 text-right text-[0.7rem] font-semibold uppercase leading-relaxed tracking-[0.24em] text-paper/60">
          Taking your measurements
        </p>
      </div>
      {/* tape measure and the fixed marker it slides under */}
      <div data-pl-tape-wrap className="absolute inset-x-0 bottom-10 h-[46px] overflow-hidden md:bottom-12">
        <div data-pl-tape className="absolute left-1/2 top-0 will-change-transform" style={{ transform: `translateX(${START * UNIT}px)` }}>
          <Tape />
        </div>
      </div>
      <div data-pl-marker className="absolute bottom-[calc(2.5rem-10px)] left-1/2 h-[66px] w-px -translate-x-1/2 bg-paper md:bottom-[calc(3rem-10px)]">
        <span className="absolute -top-1.5 left-1/2 size-3 -translate-x-1/2 rotate-45 bg-paper" />
      </div>
    </div>
  )
}

/**
 * Reports loading progress for the page behind the curtain: fonts, the window's load event, and,
 * once `ready` says the page is in the DOM, the eager images on screen. Lazy or hidden images
 * are skipped: they may never load while the curtain is down.
 */
function trackLoading(ready: Promise<void>, onProgress: (fraction: number) => void) {
  let total = 3 // fonts, load event, the page itself
  let done = 0
  const settle = () => onProgress(++done / total)
  const watch = (p: Promise<unknown>) => p.then(settle, settle)
  watch(document.fonts?.ready ?? Promise.resolve())
  watch(document.readyState === "complete" ? Promise.resolve() : new Promise((r) => window.addEventListener("load", r, { once: true })))
  ready.then(() => {
    const pending: HTMLImageElement[] = []
    document.querySelectorAll<HTMLImageElement>("main img").forEach((img) => {
      const r = img.getBoundingClientRect()
      const onScreen = r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight
      if (!img.complete && img.loading !== "lazy" && onScreen) pending.push(img)
    })
    total += pending.length
    pending.forEach((img) =>
      watch(new Promise((r) => (img.addEventListener("load", r, { once: true }), img.addEventListener("error", r, { once: true })))),
    )
    settle()
  })
}

const parts = (curtain: HTMLElement) => {
  const root = curtain.querySelector<HTMLElement>("[data-preloader]")
  if (!root) return null
  return {
    count: root.querySelector<HTMLElement>("[data-pl-count]")!,
    countWrap: root.querySelector<HTMLElement>("[data-pl-count-wrap]")!,
    caption: root.querySelector<HTMLElement>("[data-pl-caption]")!,
    tape: root.querySelector<HTMLElement>("[data-pl-tape]")!,
    rails: root.querySelectorAll<HTMLElement>("[data-pl-tape-wrap], [data-pl-marker]"),
  }
}

/** Puts the counter back to 00 and the tape at its start, ready to run again. */
export function resetPreloader(curtain: HTMLElement) {
  const p = parts(curtain)
  if (!p) return
  gsap.killTweensOf([p.countWrap, p.caption, ...p.rails])
  gsap.set([p.countWrap, p.caption, ...p.rails], { clearProps: "transform,opacity" })
  gsap.set(p.tape, { x: START * UNIT })
  p.count.textContent = "00"
}

type PreloaderOptions = {
  /** When the clock started, in performance.now() time; 0 is the start of the browser's navigation. */
  started: number
  /** The least time the counter takes to reach 100, so it reads as a moment, not a flicker. */
  minMs: number
  /** Resolves when the page to measure is in the DOM. */
  ready: Promise<void>
}

const MAX_MS = 5000 // never hold the page longer than this, whatever is still loading

/**
 * Runs the counter and tape to 100 as the page loads, then plays their exit. Resolves partway
 * through the exit, so the curtain can start lifting while the counter is still leaving.
 */
export function playPreloader(curtain: HTMLElement, { started, minMs, ready }: PreloaderOptions): Promise<void> {
  const p = parts(curtain)
  if (!p) return ready
  const { count, countWrap, caption, tape, rails } = p
  const ease = gsap.parseEase("power2.inOut")

  return new Promise((resolve) => {
    let loaded = 0
    let shown = 0
    trackLoading(ready, (f) => (loaded = Math.max(loaded, f)))

    const render = () => {
      count.textContent = String(Math.round(shown)).padStart(2, "0")
      gsap.set(tape, { x: (START - shown) * UNIT })
    }

    const tick = () => {
      const elapsed = performance.now() - started
      if (elapsed > MAX_MS) loaded = 1
      const timeCap = ease(Math.min(1, elapsed / minMs)) * 100
      // While things are still loading the counter creeps on, but never claims to be done.
      const loadCap = loaded >= 1 ? 100 : 12 + loaded * 76
      const target = Math.min(timeCap, loadCap)
      shown += (target - shown) * 0.2
      if (target === 100 && shown > 99.5) {
        shown = 100
        render()
        gsap.ticker.remove(tick)
        exit()
        return
      }
      render()
    }

    const exit = () => {
      gsap
        .timeline()
        .to(countWrap, { yPercent: -110, duration: 0.55, ease: "expo.in" })
        .to(caption, { opacity: 0, y: -10, duration: 0.35, ease: "power2.in" }, 0)
        .to(rails, { y: 40, opacity: 0, duration: 0.5, ease: "expo.in", stagger: 0.05 }, 0.05)
        .call(resolve, [], 0.15)
    }

    render()
    gsap.ticker.add(tick)
  })
}
