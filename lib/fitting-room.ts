/**
 * Virtual fitting room: the options a visitor can pick. Plain data, no 3D code, so the controls
 * can render (and be indexed) before the 3D stage loads. The stage turns an `Outfit` into
 * geometry in components/fitting-room/geometry.ts.
 */

export type Body = "female" | "male"
export type GarmentKind = "top" | "skirt" | "trousers"

export type Option<T extends string> = { id: T; label: string }

export const bodies: Option<Body>[] = [
  { id: "female", label: "Female" },
  { id: "male", label: "Male" },
]

/* ------------------------------------------------------------------ tops */

export type TopLength = "crop" | "waist" | "hip" | "tunic"
export type TopFit = "fitted" | "regular" | "relaxed"
export type Sleeve = "none" | "short" | "elbow" | "long"

export const topLengths: Option<TopLength>[] = [
  { id: "crop", label: "Cropped" },
  { id: "waist", label: "Waist" },
  { id: "hip", label: "Hip" },
  { id: "tunic", label: "Tunic" },
]
export const topFits: Option<TopFit>[] = [
  { id: "fitted", label: "Fitted" },
  { id: "regular", label: "Regular" },
  { id: "relaxed", label: "Relaxed" },
]
export const sleeves: Option<Sleeve>[] = [
  { id: "none", label: "Sleeveless" },
  { id: "short", label: "Short" },
  { id: "elbow", label: "Elbow" },
  { id: "long", label: "Long" },
]

/* ---------------------------------------------------------------- skirts */

export type SkirtLength = "mini" | "knee" | "midi" | "maxi"
export type SkirtFit = "pencil" | "a-line" | "flared"

export const skirtLengths: Option<SkirtLength>[] = [
  { id: "mini", label: "Mini" },
  { id: "knee", label: "Knee" },
  { id: "midi", label: "Midi" },
  { id: "maxi", label: "Maxi" },
]
export const skirtFits: Option<SkirtFit>[] = [
  { id: "pencil", label: "Pencil" },
  { id: "a-line", label: "A-line" },
  { id: "flared", label: "Flared" },
]

/* -------------------------------------------------------------- trousers */

export type TrouserLength = "shorts" | "cropped" | "full"
export type TrouserFit = "slim" | "regular" | "wide"

export const trouserLengths: Option<TrouserLength>[] = [
  { id: "shorts", label: "Shorts" },
  { id: "cropped", label: "Cropped" },
  { id: "full", label: "Full" },
]
export const trouserFits: Option<TrouserFit>[] = [
  { id: "slim", label: "Slim" },
  { id: "regular", label: "Regular" },
  { id: "wide", label: "Wide" },
]

/* ---------------------------------------------------------------- colour */

/** Plain cloth colours to start with; any colour can also be picked freely. */
export const palette: { hex: string; name: string }[] = [
  { hex: "#F3EEE6", name: "Ivory" },
  { hex: "#D9BE97", name: "Sand" },
  { hex: "#B88A57", name: "Camel" },
  { hex: "#8A6238", name: "Cognac" },
  { hex: "#6E2A2A", name: "Burgundy" },
  { hex: "#A8322D", name: "Scarlet" },
  { hex: "#C9758B", name: "Rose" },
  { hex: "#2F4A3A", name: "Forest" },
  { hex: "#6F7F5E", name: "Sage" },
  { hex: "#1F2E4D", name: "Navy" },
  { hex: "#4D6E9A", name: "Steel blue" },
  { hex: "#4A4744", name: "Charcoal" },
  { hex: "#9C968F", name: "Dove grey" },
  { hex: "#12100E", name: "Black" },
]

export const colourName = (hex: string) => palette.find((p) => p.hex.toLowerCase() === hex.toLowerCase())?.name ?? hex.toUpperCase()

/* ---------------------------------------------------------------- outfit */

export type TopSpec = { on: boolean; length: TopLength; fit: TopFit; sleeve: Sleeve; colour: string }
export type SkirtSpec = { on: boolean; length: SkirtLength; fit: SkirtFit; colour: string }
export type TrouserSpec = { on: boolean; length: TrouserLength; fit: TrouserFit; colour: string }

export type Outfit = { body: Body; top: TopSpec; skirt: SkirtSpec; trousers: TrouserSpec }

export const defaultOutfit: Outfit = {
  body: "female",
  top: { on: true, length: "waist", fit: "regular", sleeve: "short", colour: "#F3EEE6" },
  skirt: { on: true, length: "midi", fit: "a-line", colour: "#B88A57" },
  trousers: { on: true, length: "full", fit: "regular", colour: "#1F2E4D" },
}

/** Which bottoms each figure wears for now. */
export const bottomFor = (body: Body): "skirt" | "trousers" => (body === "female" ? "skirt" : "trousers")

/** A one-line description, for the stage's accessible label and the booking note. */
export function describeOutfit(o: Outfit) {
  const parts: string[] = []
  const label = <T extends string>(list: Option<T>[], id: T) => list.find((x) => x.id === id)!.label.toLowerCase()
  if (o.top.on) {
    const sleeve = o.top.sleeve === "none" ? "sleeveless" : `${label(sleeves, o.top.sleeve)} sleeves`
    parts.push(`${colourName(o.top.colour)} ${label(topFits, o.top.fit)} ${label(topLengths, o.top.length)}-length top, ${sleeve}`)
  }
  const bottom = bottomFor(o.body)
  if (bottom === "skirt" && o.skirt.on) parts.push(`${colourName(o.skirt.colour)} ${label(skirtLengths, o.skirt.length)} ${label(skirtFits, o.skirt.fit)} skirt`)
  if (bottom === "trousers" && o.trousers.on) parts.push(`${colourName(o.trousers.colour)} ${label(trouserFits, o.trousers.fit)} ${label(trouserLengths, o.trousers.length)} trousers`)
  return parts.length ? parts.join("; ") : "Nothing yet"
}
