/**
 * The Cultured Man lookbook: every outfit photographed for the brand, in one place.
 * Used by the home page, the lookbook and look pages, search, booking and the AI stylist.
 *
 * Names and descriptions describe what is in each photograph; ceremonial copy is the
 * brand's own. Edit freely: this is the single source for outfit content.
 */

export type Occasion = "Business meeting" | "Wedding" | "Casual event" | "Formal dinner" | "Interview" | "Date night"

export type Category = "Ceremonial" | "Corporate" | "Black tie" | "Red carpet" | "Smart casual"

export type Look = {
  id: string
  name: string
  category: Category
  image: string
  /** intrinsic size of the image file */
  width: number
  height: number
  alt: string
  summary: string
  details?: string
  occasions: Occasion[]
  /** colours, cloth and garment words: used by search, not shown as-is */
  tags: string[]
  isNew?: boolean
}

export const looks: Look[] = [
  {
    id: "ivory-elegance",
    name: "The Ivory Elegance",
    category: "Ceremonial",
    image: "/images/brand/ceremonial-ivory.webp",
    width: 364,
    height: 523,
    alt: "Man in a textured ivory-grey jacket with a black pocket square",
    summary: "A timeless light grey suit in premium Italian wool, for daytime ceremonies and summer events.",
    details:
      "A modern slim fit with a two-button closure, notch lapels and hand-stitched details throughout. Pairs perfectly with our custom Egyptian cotton shirts.",
    occasions: ["Wedding", "Casual event", "Date night"],
    tags: ["ivory", "light grey", "textured wool", "Italian wool", "two-button", "notch lapels", "pocket square", "suit", "summer", "daytime"],
    isNew: true,
  },
  {
    id: "midnight-azure",
    name: "The Midnight Azure",
    category: "Ceremonial",
    image: "/images/brand/ceremonial-navy.webp",
    width: 364,
    height: 523,
    alt: "Smiling man in a navy suit with a white pocket square, adjusting his cuff",
    summary: "Our signature navy suit, for the modern gentleman who appreciates subtle sophistication.",
    details:
      "Super 150s wool with a touch of cashmere for exceptional comfort and drape. Finished with our signature slim lapels and surgeon cuffs.",
    occasions: ["Wedding", "Formal dinner", "Business meeting", "Date night"],
    tags: ["navy", "blue", "wool", "cashmere", "slim lapels", "surgeon cuffs", "pocket square", "suit", "signature"],
    isNew: true,
  },
  {
    id: "the-executive",
    name: "The Executive",
    category: "Ceremonial",
    image: "/images/brand/ceremonial-grey.webp",
    width: 364,
    height: 523,
    alt: "Man in a grey check suit with a burgundy polka-dot tie",
    summary: "A versatile charcoal grey suit that moves seamlessly from the boardroom to formal evenings.",
    details:
      "Durable yet luxurious worsted wool with natural stretch. Half-canvassed construction for a fit that improves with wear.",
    occasions: ["Business meeting", "Interview", "Formal dinner"],
    tags: ["grey", "charcoal", "check", "worsted wool", "half-canvassed", "burgundy tie", "polka dot", "suit", "office"],
    isNew: true,
  },
  {
    id: "boardroom-pinstripe",
    name: "The Boardroom Pinstripe",
    category: "Corporate",
    image: "/images/brand/look-pinstripe.webp",
    width: 337,
    height: 514,
    alt: "Man in glasses wearing a dark pinstripe suit with a striped amber tie",
    summary: "A dark pinstripe two-piece with a crisp white shirt: authority, quietly stated.",
    occasions: ["Business meeting", "Interview"],
    tags: ["pinstripe", "stripe", "dark", "white shirt", "amber tie", "two-piece", "suit", "office"],
  },
  {
    id: "charcoal-lounge",
    name: "The Charcoal Lounge",
    category: "Smart casual",
    image: "/images/brand/look-charcoal.webp",
    width: 337,
    height: 517,
    alt: "Man seated on a staircase in a charcoal suit and open-collar white shirt",
    summary: "Charcoal tailoring worn open-collared, for evenings that don't need a tie.",
    occasions: ["Date night", "Casual event", "Formal dinner"],
    tags: ["charcoal", "grey", "open collar", "no tie", "white shirt", "suit", "evening"],
  },
  {
    id: "jacquard-dinner-jacket",
    name: "The Jacquard Dinner Jacket",
    category: "Red carpet",
    image: "/images/brand/look-floral-tux.webp",
    width: 337,
    height: 515,
    alt: "Man in a blue floral jacquard dinner jacket with beaded black lapels and a bow tie",
    summary: "Blue floral jacquard with embellished shawl lapels, made to be noticed.",
    occasions: ["Formal dinner", "Wedding"],
    tags: ["blue", "floral", "jacquard", "embellished", "beaded", "shawl lapels", "bow tie", "tuxedo", "dinner jacket", "statement"],
  },
  {
    id: "midnight-check-tuxedo",
    name: "The Midnight Check Tuxedo",
    category: "Black tie",
    image: "/images/brand/look-blue-tux.webp",
    width: 337,
    height: 515,
    alt: "Man in a deep blue check tuxedo jacket with a black bow tie",
    summary: "A deep blue check dinner jacket with satin lapels and a classic bow tie.",
    occasions: ["Formal dinner", "Wedding", "Date night"],
    tags: ["deep blue", "navy", "check", "satin lapels", "bow tie", "tuxedo", "dinner jacket", "evening"],
  },
  {
    id: "silver-stripe-dinner-jacket",
    name: "The Silver Stripe",
    category: "Red carpet",
    image: "/images/brand/look-grey-tux.webp",
    width: 498,
    height: 283,
    alt: "Man in a grey striped dinner jacket with a black bow tie",
    summary: "A grey striped dinner jacket over a dress shirt and bow tie: black tie, reconsidered.",
    occasions: ["Formal dinner", "Wedding"],
    tags: ["grey", "silver", "stripe", "bow tie", "tuxedo", "dinner jacket", "black tie", "evening"],
  },
  {
    id: "burgundy-statement",
    name: "The Burgundy Statement",
    category: "Corporate",
    image: "/images/brand/look-burgundy.webp",
    width: 742,
    height: 618,
    alt: "Man seated in a burgundy suit with an African-print tie",
    summary: "Rich burgundy tailoring with an African-print tie: heritage worn with confidence.",
    occasions: ["Business meeting", "Casual event", "Wedding"],
    tags: ["burgundy", "red", "African print", "tie", "suit", "heritage", "colour"],
  },
  {
    id: "essential-black-blazer",
    name: "The Essential Black Blazer",
    category: "Smart casual",
    image: "/images/brand/look-black-blazer.webp",
    width: 269,
    height: 398,
    alt: "Man in a black blazer over a white polo and stone trousers",
    summary: "A black blazer over knitwear: the easiest way to look considered.",
    occasions: ["Casual event", "Date night", "Interview"],
    tags: ["black", "blazer", "jacket", "white polo", "knitwear", "stone trousers", "separates"],
  },
  {
    id: "camel-lounge-suit",
    name: "The Camel Lounge Suit",
    category: "Smart casual",
    image: "/images/brand/seated-beige.webp",
    width: 960,
    height: 1200,
    alt: "Man seated in a sculptural chair wearing a camel suit over a black turtleneck",
    summary: "Soft camel tailoring over a black roll-neck: relaxed, but never casual.",
    occasions: ["Casual event", "Date night", "Business meeting"],
    tags: ["camel", "beige", "tan", "turtleneck", "roll-neck", "black", "suit", "lounge"],
  },
]

export const getLook = (id: string) => looks.find((l) => l.id === id)

export const occasions: Occasion[] = ["Business meeting", "Wedding", "Casual event", "Formal dinner", "Interview", "Date night"]

export const fits = ["Slim fit", "Regular fit", "Relaxed fit", "Tailored fit"] as const
export type Fit = (typeof fits)[number]

export const categories: Category[] = ["Ceremonial", "Corporate", "Black tie", "Red carpet", "Smart casual"]

/** "Black tie" -> "black-tie", for URLs such as /lookbook?category=black-tie */
export const categorySlug = (c: Category) => c.toLowerCase().replace(/\s+/g, "-")
export const categoryFromSlug = (slug: string | undefined) => categories.find((c) => categorySlug(c) === slug)

/** Looks that share the category or occasions, closest first. */
export function relatedLooks(look: Look, count = 3) {
  return looks
    .filter((l) => l.id !== look.id)
    .map((l) => ({ l, score: (l.category === look.category ? 3 : 0) + l.occasions.filter((o) => look.occasions.includes(o)).length }))
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map(({ l }) => l)
}

/** The look before and after this one, wrapping around. */
export function neighbours(look: Look) {
  const i = looks.findIndex((l) => l.id === look.id)
  return { prev: looks[(i - 1 + looks.length) % looks.length], next: looks[(i + 1) % looks.length], index: i }
}

export { contact } from "./site"
