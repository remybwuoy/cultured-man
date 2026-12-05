/**
 * The Cultured Man lookbook: every outfit photographed for the brand, in one place.
 * Used by the home page, search, the AI stylist and the recommendations page.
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
  },
]

export const getLook = (id: string) => looks.find((l) => l.id === id)

export const occasions: Occasion[] = ["Business meeting", "Wedding", "Casual event", "Formal dinner", "Interview", "Date night"]

export const fits = ["Slim fit", "Regular fit", "Relaxed fit", "Tailored fit"] as const
export type Fit = (typeof fits)[number]

/** Case-insensitive search across name, category, occasion and description. */
export function searchLooks(query: string) {
  const q = query.trim().toLowerCase()
  if (!q) return []
  return looks.filter((l) =>
    [l.name, l.category, l.summary, l.details ?? "", ...l.occasions].some((field) => field.toLowerCase().includes(q)),
  )
}

/** Business details used across the site. */
export const contact = {
  email: "info.theculturedman@gmail.com",
  phoneDisplay: "+233 53 307 8542",
  phoneHref: "tel:+233533078542",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=The+Cultured+Man",
}
