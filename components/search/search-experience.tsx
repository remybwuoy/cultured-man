"use client"

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { ArrowUpRight, Search, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { categories, type Category } from "@/lib/looks"
import { search } from "@/lib/search"
import { popularSearches } from "@/lib/site"
import { LookCard } from "@/components/look-card"
import { PillButton } from "@/components/ui/pill-button"
import { Highlight } from "@/components/search/highlight"

/**
 * The search page: results update as you type, can be narrowed by category, and the query
 * is kept in the address (/search?q=…) so results can be shared and survive a refresh.
 */
export function SearchExperience({ initialQuery }: { initialQuery: string }) {
  const [query, setQuery] = useState(initialQuery)
  const [category, setCategory] = useState<Category | null>(null)
  const deferred = useDeferredValue(query)
  const results = useMemo(() => search(deferred), [deferred])
  const inputRef = useRef<HTMLInputElement>(null)
  const q = deferred.trim()

  // Keep the URL in step without a navigation (and without the page curtain).
  useEffect(() => {
    const t = window.setTimeout(() => {
      const url = q ? `/search?q=${encodeURIComponent(q)}` : "/search"
      if (window.location.pathname + window.location.search !== url) window.history.replaceState(window.history.state, "", url)
    }, 300)
    return () => window.clearTimeout(t)
  }, [q])

  useEffect(() => setCategory(null), [q])

  const shown = category ? results.looks.filter((h) => h.item.category === category) : results.looks
  const countLabel = `${results.looks.length} ${results.looks.length === 1 ? "look" : "looks"}`

  return (
    <>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          inputRef.current?.blur()
        }}
        className="flex items-center gap-4 border-b border-ink/20 pb-4 transition-colors focus-within:border-ink"
        data-reveal="up"
      >
        <Search className="size-6 shrink-0 text-mute md:size-8" strokeWidth={1.5} aria-hidden="true" />
        <label htmlFor="search-page-input" className="sr-only">
          Search looks and pages
        </label>
        <input
          ref={inputRef}
          id="search-page-input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Try navy, wedding or bow tie"
          autoComplete="off"
          className="w-full bg-transparent font-display text-[clamp(1.75rem,4.5vw,3.5rem)] font-light tracking-tight placeholder:text-ink/25 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("")
              inputRef.current?.focus()
            }}
            aria-label="Clear search"
            className="grid size-11 shrink-0 place-items-center rounded-full border border-ink/15 transition-colors hover:bg-ink hover:text-paper"
          >
            <X className="size-4" />
          </button>
        )}
      </form>

      <p className="mt-5 min-h-6 text-sm text-mute" role="status" aria-live="polite">
        {!q
          ? "Search by colour, cloth, occasion or garment."
          : results.looks.length
            ? results.partial
              ? `Nothing matches every word, so here are the closest ${countLabel}.`
              : `${countLabel} for “${q}”`
            : results.pages.length
              ? "No looks match, but these pages might help."
              : `Nothing matches “${q}”.`}
      </p>

      {!q || (!results.looks.length && !results.pages.length) ? (
        <div className="mt-12 max-w-2xl">
          {results.suggestion && (
            <p className="mb-8 font-display text-display-sm font-medium">
              Did you mean{" "}
              <button type="button" onClick={() => setQuery(results.suggestion!)} className="accent link-ul">
                {results.suggestion}
              </button>
              ?
            </p>
          )}
          <p className="field-label">Popular searches</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {popularSearches.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setQuery(s)}
                className="rounded-full border border-ink/20 px-5 py-2.5 text-sm transition-colors hover:border-ink hover:bg-ink hover:text-paper"
              >
                {s}
              </button>
            ))}
          </div>
          {q && (
            <div className="mt-12 flex flex-wrap gap-3">
              <PillButton href="/lookbook" label="Browse the lookbook" arrow />
              <PillButton href="/contact" label="Ask us" variant="ghost" />
            </div>
          )}
        </div>
      ) : (
        <>
          {results.categories.length > 1 && (
            <div className="mt-10 flex flex-wrap gap-2" role="group" aria-label="Narrow by category">
              {[null, ...categories.filter((c) => results.categories.some((r) => r.category === c))].map((c) => {
                const count = c ? results.categories.find((r) => r.category === c)!.count : results.looks.length
                return (
                  <button
                    key={c ?? "all"}
                    type="button"
                    aria-pressed={category === c}
                    onClick={() => setCategory(c)}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm transition-all duration-500 ease-expo",
                      category === c ? "border-ink bg-ink text-paper" : "border-ink/20 hover:border-ink",
                    )}
                  >
                    {c ?? "All"}
                    <span className={cn("text-xs tabular-nums", category === c ? "text-paper/60" : "text-mute")}>{count}</span>
                  </button>
                )
              })}
            </div>
          )}

          {shown.length > 0 && (
            <ul className="mt-14 grid gap-x-6 gap-y-16 sm:grid-cols-2 lg:grid-cols-3" aria-label="Looks">
              {shown.map((hit, i) => (
                <li
                  key={hit.item.id}
                  className="animate-in fade-in slide-in-from-bottom-6 duration-700"
                  style={{ animationDelay: `${Math.min(i, 6) * 60}ms`, animationFillMode: "both" }}
                >
                  <LookCard look={hit.item} priority={i < 3} title={<Highlight text={hit.item.name} terms={hit.terms} />} />
                </li>
              ))}
            </ul>
          )}

          {results.pages.length > 0 && (
            <div className="mt-24">
              <p className="field-label">Pages</p>
              <ul className="mt-6 grid gap-3 md:grid-cols-2">
                {results.pages.map((hit) => (
                  <li key={hit.item.href} className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <Link prefetch={false}
                      href={hit.item.href}
                      className="group flex items-center justify-between gap-6 rounded-[22px] border border-ink/10 bg-paper-deep p-6 transition-colors duration-500 hover:border-ink hover:bg-ink hover:text-paper"
                    >
                      <span>
                        <span className="block font-display text-2xl font-medium">
                          <Highlight text={hit.item.title} terms={hit.terms} />
                        </span>
                        <span className="mt-1 block text-sm opacity-70">{hit.item.text}</span>
                      </span>
                      <ArrowUpRight className="size-5 shrink-0 transition-transform duration-700 ease-expo group-hover:rotate-45" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </>
  )
}
