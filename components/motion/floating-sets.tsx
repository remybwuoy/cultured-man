"use client"

import { cn } from "@/lib/utils"
import { Chalk, FabricSwatch, FloatingField, MeasuringTape, NeedleThread, Pin, Scissors, SewingButton, Spool, Thimble, type FloatingItem } from "./tailor-objects"

/*
 * Ready-made arrangements of the floating tailoring objects. Page heroes keep them to the right,
 * clear of the headline and below the navbar (the topmost pieces are set in px for that); on
 * phones only a couple of small pieces stay, up in the corner.
 */

const heroSets = {
  tools: [
    { key: "scissors", node: <Scissors />, depth: 2, rotate: -28, style: { right: "1%", top: "30%", width: 170, height: 124 }, className: "max-lg:hidden" },
    { key: "spool", node: <Spool thread="#6E2A2A" />, depth: 1, rotate: 12, style: { right: "19%", top: "44%", width: 52, height: 64 }, className: "max-md:hidden" },
    { key: "btn", node: <SewingButton />, depth: 3, style: { right: "21%", top: "26%", width: 30, height: 30 }, className: "max-md:hidden" },
    { key: "pin", node: <Pin color="#6E2A2A" />, depth: 1, rotate: 28, style: { right: "6%", top: "112px", width: 16, height: 62 } },
    { key: "btn2", node: <SewingButton color="#12100E" thread="#D9BE97" />, depth: 2, style: { right: "17%", top: "122px", width: 26, height: 26 }, className: "md:hidden" },
  ],
  notions: [
    { key: "thimble", node: <Thimble />, depth: 1, rotate: -14, style: { right: "5%", top: "34%", width: 84, height: 92 }, className: "max-md:hidden" },
    { key: "needle", node: <NeedleThread thread="#8A6238" />, depth: 2, rotate: 8, style: { right: "19%", top: "22%", width: 110, height: 110 }, className: "max-lg:hidden" },
    { key: "btn", node: <SewingButton color="#12100E" thread="#D9BE97" />, depth: 1, style: { right: "13%", top: "52%", width: 40, height: 40 }, className: "max-md:hidden" },
    { key: "btn2", node: <SewingButton />, depth: 3, style: { right: "27%", top: "40%", width: 24, height: 24 }, className: "max-lg:hidden" },
    { key: "thimble2", node: <Thimble />, depth: 2, rotate: 18, style: { right: "7%", top: "112px", width: 30, height: 33 }, className: "md:hidden" },
  ],
  cloth: [
    { key: "swatch", node: <FabricSwatch base="#2B2F3A" weave="#D9BE97" />, depth: 2, rotate: 14, style: { right: "4%", top: "28%", width: 120, height: 120 }, className: "max-lg:hidden" },
    { key: "pin", node: <Pin />, depth: 1, rotate: -24, style: { right: "11%", top: "24%", width: 18, height: 70 }, className: "max-lg:hidden" },
    { key: "tape", node: <MeasuringTape />, depth: 1, rotate: -12, style: { right: "18%", top: "46%", width: 190, height: 37 }, className: "max-md:hidden" },
    { key: "btn", node: <SewingButton color="#6E2A2A" thread="#F3EEE6" />, depth: 3, style: { right: "24%", top: "38%", width: 28, height: 28 }, className: "max-md:hidden" },
    { key: "btn2", node: <SewingButton />, depth: 2, style: { right: "8%", top: "116px", width: 28, height: 28 }, className: "md:hidden" },
  ],
} satisfies Record<string, FloatingItem[]>

export type HeroDecor = keyof typeof heroSets

export function HeroObjects({ set }: { set: HeroDecor }) {
  return <FloatingField items={heroSets[set]} appear scroll />
}

/**
 * Small pieces scattered over a section's empty edges. They sit behind the section's content,
 * so give the parent `relative isolate`.
 */
const sectionSets = {
  // home: the collection heading area
  collection: [
    { key: "thimble", node: <Thimble />, depth: 2, rotate: 12, style: { left: "44%", top: "7%", width: 54, height: 60 }, className: "max-md:hidden" },
    { key: "btn", node: <SewingButton />, depth: 1, style: { right: "3%", top: "5%", width: 36, height: 36 } },
    { key: "pin", node: <Pin color="#6E2A2A" />, depth: 3, rotate: -30, style: { left: "36%", top: "16%", width: 14, height: 52 }, className: "max-md:hidden" },
  ],
  // home: beside the process heading
  process: [
    { key: "chalk", node: <Chalk />, depth: 1, rotate: -16, style: { right: "4%", top: "2%", width: 62, height: 56 }, className: "max-lg:hidden" },
    { key: "btn", node: <SewingButton color="#12100E" thread="#D9BE97" />, depth: 2, style: { right: "22%", bottom: "4%", width: 30, height: 30 } },
    { key: "pin", node: <Pin />, depth: 3, rotate: 24, style: { right: "8%", bottom: "-6%", width: 15, height: 58 }, className: "max-md:hidden" },
  ],
  // the dark lookbook panel: lighter pieces that read on ink
  dark: [
    { key: "spool", node: <Spool thread="#B88A57" />, depth: 1, rotate: -12, style: { right: "8%", top: "10%", width: 50, height: 62 } },
    { key: "btn", node: <SewingButton color="#D9BE97" thread="#12100E" />, depth: 2, style: { right: "30%", top: "6%", width: 30, height: 30 }, className: "max-md:hidden" },
    { key: "pin", node: <Pin color="#F3EEE6" />, depth: 3, rotate: -28, style: { left: "52%", bottom: "18%", width: 14, height: 54 }, className: "max-md:hidden" },
    { key: "thimble", node: <Thimble />, depth: 2, rotate: 16, style: { left: "40%", top: "12%", width: 44, height: 48 }, className: "max-lg:hidden" },
  ],
  // footer: in the gap between the closing headline and its buttons, and over the wordmark
  footer: [
    { key: "spool", node: <Spool thread="#B88A57" />, depth: 1, rotate: -14, style: { left: "61%", top: "150px", width: 50, height: 62 }, className: "max-lg:hidden" },
    { key: "btn", node: <SewingButton color="#D9BE97" thread="#12100E" />, depth: 2, style: { left: "53%", top: "250px", width: 30, height: 30 }, className: "max-lg:hidden" },
    { key: "pin", node: <Pin color="#F3EEE6" />, depth: 2, rotate: 26, style: { left: "29%", top: "470px", width: 14, height: 54 }, className: "max-lg:hidden" },
    { key: "thimble", node: <Thimble />, depth: 1, rotate: 14, style: { right: "24%", bottom: "120px", width: 46, height: 50 }, className: "max-md:hidden" },
    { key: "btn2", node: <SewingButton color="#6E2A2A" thread="#F3EEE6" />, depth: 3, style: { left: "12%", bottom: "150px", width: 26, height: 26 } },
  ],
} satisfies Record<string, FloatingItem[]>

export function SectionObjects({ set, className }: { set: keyof typeof sectionSets; className?: string }) {
  return <FloatingField items={sectionSets[set]} className={cn("-z-10", className)} appear scroll />
}
