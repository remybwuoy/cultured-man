"use client"

import { useRef } from "react"
import Image from "next/image"
import { gsap, EXPO, useGSAP, motionAllowed, whenCurtainOpen, markMotionReady } from "@/lib/motion"
import { PillButton } from "@/components/ui/pill-button"
import {
  FloatingField,
  MeasuringTape,
  NeedleThread,
  Pin,
  Scissors,
  SewingButton,
  Spool,
  FabricSwatch,
  type FloatingItem,
} from "@/components/motion/tailor-objects"

const objects: FloatingItem[] = [
  { key: "tape", node: <MeasuringTape />, depth: 1, rotate: -9, out: [-0.7, 0.9], dx: "13s", dy: "16s", style: { left: "39%", top: "87%", width: 300, height: 58 }, className: "max-lg:hidden" },
  { key: "needle", node: <NeedleThread />, depth: 2, out: [-0.2, -1.1], dx: "11s", dy: "14s", style: { left: "42%", top: "11%", width: 140, height: 140 }, className: "max-lg:hidden" },
  { key: "scissors", node: <Scissors />, depth: 1, rotate: -24, out: [1, 0.7], dx: "14s", dy: "12s", style: { right: "1.5%", top: "70%", width: 190, height: 138 }, className: "max-md:hidden" },
  { key: "btn-camel", node: <SewingButton color="#B88A57" />, depth: 1, out: [-0.5, 0.5], dx: "12s", dy: "15s", style: { left: "47.5%", top: "40%", width: 72, height: 72 }, className: "max-lg:hidden" },
  { key: "btn-ivory", node: <SewingButton color="#EFE6D8" thread="#8A6238" />, depth: 2, out: [0.6, -1], dx: "15s", dy: "12s", style: { right: "7%", top: "10%", width: 56, height: 56 }, className: "max-md:hidden" },
  { key: "btn-ink", node: <SewingButton color="#24201C" thread="#D9BE97" threaded={false} />, depth: 3, out: [-1, -0.6], dx: "16s", dy: "13s", style: { left: "3%", top: "17%", width: 40, height: 40 }, className: "max-lg:hidden" },
  { key: "spool", node: <Spool />, depth: 2, rotate: 14, out: [-1, 0.6], dx: "12s", dy: "17s", style: { left: "45%", top: "64%", width: 66, height: 84 }, className: "max-lg:hidden" },
  { key: "pin", node: <Pin color="#6E2A2A" />, depth: 3, rotate: 32, out: [-0.3, -1], dx: "17s", dy: "11s", style: { left: "35%", top: "15%", width: 16, height: 62 }, className: "max-lg:hidden" },
  { key: "swatch", node: <FabricSwatch />, depth: 2, rotate: 12, out: [1.1, -0.3], dx: "13s", dy: "15s", style: { right: "0.5%", top: "36%", width: 104, height: 104 }, className: "max-md:hidden" },
]

export function Hero() {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      if (!motionAllowed()) return
      markMotionReady()
      const root = ref.current!
      const q = gsap.utils.selector(root)

      // Entrance, once the page curtain starts lifting.
      const cancel = whenCurtainOpen(() => {
        const tl = gsap.timeline({ defaults: { ease: EXPO } })
        tl.set(q("[data-intro]"), { opacity: 1 })
          .fromTo(q("[data-hero-media]"), { clipPath: "inset(100% 0% 0% 0% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 28px)", duration: 1.6 }, 0)
          .fromTo(q("[data-hero-media] img"), { scale: 1.35 }, { scale: 1.08, duration: 2.2 }, 0)
          // y: 0 clears the px offset GSAP reads from the CSS pre-hide (translateY(110%))
          .fromTo(q("[data-intro-lines] .mask > span"), { y: 0, yPercent: 110 }, { y: 0, yPercent: 0, duration: 1.3, stagger: 0.1 }, 0.2)
          .fromTo(q("[data-hero-fade]"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.08 }, 0.55)
          .fromTo(
            q(".frag .par"),
            { scale: 0.4, opacity: 0 },
            { scale: 1, opacity: 1, duration: 1.2, ease: "back.out(1.7)", stagger: { each: 0.06, from: "random" } },
            0.6,
          )
        const thread = root.querySelector<SVGPathElement>("[data-thread]")
        if (thread) {
          const len = thread.getTotalLength()
          tl.fromTo(thread, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 2.4, ease: "power2.inOut" }, 0.9)
        }
      })

      // Signature scroll (desktop): pin, open the image to full bleed, scatter the objects.
      const mm = gsap.matchMedia()
      mm.add("(min-width: 1024px)", () => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: root, start: "top top", end: "+=110%", scrub: 1, pin: true, invalidateOnRefresh: true },
        })
        tl.to(q("[data-hero-frame]"), { left: 0, right: 0, top: 0, bottom: 0, borderRadius: 0, ease: "power2.inOut", duration: 1 }, 0)
          .to(q("[data-hero-media]"), { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "power2.inOut", duration: 1 }, 0)
          .to(q("[data-hero-media] img"), { scale: 1, ease: "none", duration: 1 }, 0)
          .to(q("[data-hero-copy]"), { y: -90, opacity: 0, ease: "power1.in", duration: 0.45 }, 0)
          .to(q("[data-hero-shade]"), { opacity: 1, ease: "none", duration: 0.6 }, 0.35)
          .fromTo(q("[data-hero-caption] .mask > span"), { y: 0, yPercent: 110 }, { y: 0, yPercent: 0, stagger: 0.08, ease: "power3.out", duration: 0.45 }, 0.6)
          .fromTo(q("[data-hero-caption-sub]"), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.35 }, 0.78)
        gsap.utils.toArray<HTMLElement>(q(".frag")).forEach((frag) => {
          const [ox, oy] = (frag.dataset.out || "0,-1").split(",").map(Number)
          tl.to(
            frag,
            {
              x: () => ox * window.innerWidth * 0.6,
              y: () => oy * window.innerHeight * 0.6,
              rotate: ox * 40,
              scale: 1.4,
              opacity: 0,
              filter: "blur(6px)",
              ease: "power2.in",
              duration: 0.8,
            },
            0,
          )
        })
      })

      return () => {
        cancel()
        mm.revert()
      }
    },
    { scope: ref },
  )

  return (
    <section ref={ref} aria-labelledby="hero-title" className="relative flex flex-col overflow-hidden bg-paper pb-4 lg:block lg:h-[100svh] lg:min-h-[680px] lg:pb-0">
      {/* Image frame: in the flow on small screens; on desktop a card on the right that opens to full bleed on scroll */}
      <div
        data-hero-frame
        className="relative order-last mx-4 mt-12 aspect-[4/5] overflow-hidden rounded-[28px] sm:mx-8 sm:aspect-[16/11] lg:absolute lg:bottom-[7%] lg:left-[51%] lg:right-[3%] lg:top-[14%] lg:m-0 lg:aspect-auto"
      >
        <div data-hero-media data-intro className="absolute inset-0">
          <Image
            src="/images/brand/hero-1.webp"
            alt="Model in a camel suit and black roll-neck, seated in a sculptural chair"
            fill
            priority
            sizes="(min-width: 1024px) 100vw, 100vw"
            className="scale-[1.08] object-cover object-[70%_30%]"
          />
          <div data-hero-shade className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/25 to-ink/10 opacity-0" />
        </div>

        {/* Caption that rises once the image is full screen */}
        <div data-hero-caption className="on-dark pointer-events-none absolute inset-0 hidden flex-col items-center justify-center px-6 text-center text-paper lg:flex">
          <p className="text-display-lg font-medium">
            <span className="mask">
              <span>Made for you.</span>
            </span>
            <br />
            <span className="mask">
              <span>
                Measured <em className="accent">by hand.</em>
              </span>
            </span>
          </p>
          <p data-hero-caption-sub className="mt-6 max-w-md text-paper/80 opacity-0">
            Every piece begins with you: your frame, your posture, your occasion.
          </p>
        </div>
      </div>

      <FloatingField items={objects} pointerTarget={ref} className="z-20" />

      {/* Copy (rendered before the frame on small screens via flex order) */}
      <div className="container relative z-10 flex flex-col pt-32 md:pt-40 lg:h-full lg:justify-center lg:pt-16">
        <div data-hero-copy className="max-w-[40rem] lg:max-w-[46%]">
          <span className="chip" data-intro data-hero-fade>
            <span className="dot" />
            Bespoke menswear with African artistry
          </span>
          <h1 id="hero-title" data-intro-lines className="mt-6 text-[clamp(2.75rem,5.6vw,6rem)] font-medium leading-[0.98] tracking-[-0.035em] md:mt-8">
            <span className="mask">
              <span>Redefining</span>
            </span>{" "}
            <span className="mask">
              <span>elegance.</span>
            </span>
            <br />
            <span className="mask">
              <span>
                The art of <em className="accent">bespoke</em>
              </span>
            </span>{" "}
            <span className="mask">
              <span>tailoring.</span>
            </span>
          </h1>
          <p data-intro data-hero-fade className="mt-6 max-w-md text-base leading-relaxed text-mute md:mt-8 md:text-lg">
            Elevate your wardrobe with pieces cut for you alone, and discover your signature style.
          </p>
          <div data-intro data-hero-fade className="mt-8 flex flex-wrap gap-3 md:mt-10">
            <PillButton href="/ai-stylist" label="Try our AI stylist" magnetic arrow />
            <PillButton href="/contact" label="Book a consultation" variant="ghost" />
          </div>
        </div>
      </div>
    </section>
  )
}
