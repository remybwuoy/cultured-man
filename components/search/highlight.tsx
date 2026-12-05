import { highlightParts } from "@/lib/search-text"

/** Renders text with the words that matched a search marked like a highlighter pen. */
export function Highlight({ text, terms }: { text: string; terms: string[] }) {
  return (
    <>
      {highlightParts(text, terms).map((part, i) =>
        part.hit ? (
          <mark key={i} className="bg-transparent bg-[linear-gradient(transparent_60%,rgba(184,138,87,0.38)_60%)] text-inherit">
            {part.text}
          </mark>
        ) : (
          part.text
        ),
      )}
    </>
  )
}
