/**
 * Text helpers shared by the search engine (lib/search.ts) and result highlighting. They don't
 * depend on the looks data, so highlighting doesn't pull the whole search index into a bundle.
 */

/** lower case, no accents, letters and digits only */
export function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
}

/** A light English stemmer: enough to match "suits" with "suit" and "accessories" with "accessory". */
export function stem(word: string) {
  if (word.length > 4 && word.endsWith("ies")) return word.slice(0, -3) + "y"
  if (word.length > 4 && /(sses|shes|ches|xes)$/.test(word)) return word.slice(0, -2)
  if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1)
  return word
}

export const tokenize = (text: string) => normalize(text).split(" ").filter(Boolean).map(stem)

/** Splits text into parts, flagging words that matched the search, for highlighting. */
export function highlightParts(text: string, terms: string[]) {
  if (!terms.length) return [{ text, hit: false }]
  const set = new Set(terms)
  return text.split(/(\s+)/).map((part) => {
    const words = tokenize(part)
    return { text: part, hit: words.length > 0 && words.every((w) => set.has(w)) }
  })
}
