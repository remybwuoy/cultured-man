/**
 * Site search: looks and pages, ranked.
 *
 * Small enough to run in the browser as you type. Each query word is matched against the words of
 * every field (name, category, occasions, tags, copy), allowing for plurals, prefixes ("tux" while
 * typing), small typos ("burgandy") and a few synonyms ("gray", "office", "groom"). A result must
 * match every query word; if nothing does, results that match some of them are shown instead.
 */

import { looks, type Category, type Look } from "./looks"
import { highlightParts, normalize, stem, tokenize } from "./search-text"
import { popularSearches } from "./site"

export type PageEntry = { href: string; title: string; text: string; keywords: string }

export const pages: PageEntry[] = [
  { href: "/book", title: "Book a fitting", text: "Request a consultation, fitting or wedding-party appointment at the atelier.", keywords: "appointment booking book consultation fitting measure measurements schedule visit groom" },
  { href: "/lookbook", title: "Lookbook", text: "Every look in the collection, by occasion.", keywords: "collection suits gallery all looks browse" },
  { href: "/ai-stylist", title: "AI stylist", text: "Answer a few questions and get looks suggested for your occasion.", keywords: "recommendation advice style quiz help me choose" },
  { href: "/contact?interest=accessories", title: "Accessories", text: "Neckties, bow ties, cufflinks and socks with African artistry.", keywords: "tie necktie bowtie bow cufflinks socks pocket square accessory" },
  { href: "/about", title: "About us", text: "Bespoke tailoring infused with African influences.", keywords: "story heritage brand mission craft who we are" },
  { href: "/contact", title: "Contact", text: "Call, email or visit the atelier.", keywords: "email phone call address location map directions visit enquiry" },
  { href: "/help", title: "Help", text: "Answers on consultations, the AI stylist and the collection.", keywords: "faq support question problem" },
  { href: "/privacy", title: "Privacy policy", text: "How we handle your information.", keywords: "data personal information cookies" },
]

export { normalize, stem, tokenize, highlightParts }

const STOP = new Set(["the", "a", "an", "and", "or", "for", "of", "with", "in", "to", "my", "me", "i", "look", "outfit"])

/** Query words that should also find other words. Keys and values are stemmed. */
const SYNONYMS: Record<string, string[]> = {
  gray: ["grey"],
  tux: ["tuxedo"],
  groom: ["wedding", "ceremonial"],
  bride: ["wedding"],
  bridal: ["wedding"],
  marriage: ["wedding"],
  nuptial: ["wedding"],
  wedding: ["ceremonial"],
  office: ["business", "corporate"],
  work: ["business", "corporate"],
  business: ["corporate"],
  corporate: ["business"],
  job: ["interview"],
  gala: ["formal", "tie"],
  formal: ["tie"],
  party: ["casual", "dinner"],
  date: ["date"],
  blue: ["navy", "azure"],
  navy: ["blue", "azure"],
  maroon: ["burgundy"],
  wine: ["burgundy"],
  red: ["burgundy"],
  beige: ["camel"],
  tan: ["camel"],
  brown: ["camel"],
  coat: ["jacket", "blazer"],
  jacket: ["blazer"],
  blazer: ["jacket"],
  bowtie: ["bow"],
  african: ["heritage"],
  kente: ["african"],
  casual: ["smart"],
}

function editDistance(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    let best = i
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      best = Math.min(best, row[j])
    }
    if (best > max) return max + 1
    prev = row
  }
  return prev[b.length]
}

/** How well one query word matches one indexed word, 0–1. */
function wordScore(q: string, w: string) {
  if (q === w) return 1
  if (q.length >= 2 && w.startsWith(q)) return 0.75
  if (SYNONYMS[q]?.includes(w)) return 0.7
  if (q.length >= 4 && w.length >= 4) {
    const allowed = q.length >= 7 ? 2 : 1
    if (editDistance(q, w, allowed) <= allowed) return 0.55
  }
  return 0
}

/* ------------------------------------------------------------------ index */

type Field = { words: string[]; weight: number }
type Doc<T> = { item: T; fields: Field[]; title: string }

const field = (text: string, weight: number): Field => ({ words: tokenize(text), weight })

const lookDocs: Doc<Look>[] = looks.map((l) => ({
  item: l,
  title: normalize(l.name),
  fields: [
    field(l.name, 5),
    field(l.category, 4),
    field(l.occasions.join(" "), 3),
    field(l.tags.join(" "), 3),
    field(l.alt, 1.5),
    field(l.summary, 1.5),
    field(l.details ?? "", 1),
  ],
}))

const pageDocs: Doc<PageEntry>[] = pages.map((p) => ({
  item: p,
  title: normalize(p.title),
  fields: [field(p.title, 5), field(p.keywords, 3), field(p.text, 1.5)],
}))

/** All indexed words, for typo suggestions. */
const vocabulary = Array.from(new Set([...lookDocs, ...pageDocs].flatMap((d) => d.fields.flatMap((f) => f.words)))).filter((w) => w.length > 2)

/* ----------------------------------------------------------------- search */

export type Hit<T> = { item: T; score: number; terms: string[] }

function rank<T>(docs: Doc<T>[], words: string[], phrase: string) {
  const scored = docs.map((doc) => {
    let score = 0
    let matched = 0
    const terms = new Set<string>()
    for (const q of words) {
      // The best field counts in full; other fields that also match add a little, so a look
      // that is a wedding look in its occasions *and* its category ranks above one that isn't.
      let best = 0
      let rest = 0
      for (const f of doc.fields) {
        let fieldBest = 0
        for (const w of f.words) {
          const s = wordScore(q, w) * f.weight
          if (s > 0) {
            if (s > fieldBest) fieldBest = s
            terms.add(w)
          }
        }
        if (fieldBest > best) {
          rest += best
          best = fieldBest
        } else rest += fieldBest
      }
      if (best > 0) matched++
      score += best + rest * 0.25
    }
    if (phrase.length > 2 && doc.title.includes(phrase)) score += 4
    return { item: doc.item, score, matched, terms: Array.from(terms) }
  })
  const all = scored.filter((h) => h.matched === words.length && h.score > 0)
  const pool = all.length ? all : scored.filter((h) => h.matched > 0)
  return { hits: pool.sort((a, b) => b.score - a.score) as Hit<T>[], partial: !all.length && pool.length > 0 }
}

export type SearchResult = {
  query: string
  looks: Hit<Look>[]
  pages: Hit<PageEntry>[]
  /** true when no result matched every word, so these match only some of them */
  partial: boolean
  /** a corrected query when nothing matched at all */
  suggestion?: string
  categories: { category: Category; count: number }[]
}

export function search(query: string): SearchResult {
  const phrase = normalize(query)
  const words = tokenize(query).filter((w) => !STOP.has(w))
  const empty: SearchResult = { query, looks: [], pages: [], partial: false, categories: [] }
  if (!words.length) return empty

  const lookRank = rank(lookDocs, words, phrase)
  const pageRank = rank(pageDocs, words, phrase)
  // Pages only show when they match well, so "navy" doesn't list "About us".
  const pagesShown = pageRank.hits.filter((h) => h.score >= 3).slice(0, 4)

  const counts = new Map<Category, number>()
  for (const h of lookRank.hits) counts.set(h.item.category, (counts.get(h.item.category) ?? 0) + 1)

  const result: SearchResult = {
    query,
    looks: lookRank.hits,
    pages: pagesShown,
    partial: lookRank.partial,
    categories: Array.from(counts, ([category, count]) => ({ category, count })),
  }

  if (!result.looks.length && !result.pages.length) {
    const fixed = words.map((w) => {
      let best = w
      let bestD = 3
      for (const v of vocabulary) {
        const d = editDistance(w, v, 2)
        if (d < bestD) {
          bestD = d
          best = v
        }
      }
      return best
    })
    if (fixed.join(" ") !== words.join(" ")) result.suggestion = fixed.join(" ")
  }
  return result
}

export { popularSearches }
