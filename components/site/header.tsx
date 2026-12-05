"use client"

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { ArrowRight, ArrowUpRight, Search, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { gsap, EXPO, ScrollTrigger, getLenis, motionAllowed } from "@/lib/motion"
import { PillButton } from "@/components/ui/pill-button"
import { usePageTransition } from "@/components/motion/page-transition"
import { contact, popularSearches } from "@/lib/site"
import type { SearchResult } from "@/lib/search"
import { Highlight } from "@/components/search/highlight"
import { ThemeToggle } from "@/components/site/theme-toggle"

const nav = [
  { href: "/lookbook", label: "Lookbook" },
  { href: "/ai-stylist", label: "AI stylist" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
]

type SearchEngine = typeof import("@/lib/search")
const NO_RESULTS: SearchResult = { query: "", looks: [], pages: [], partial: false, categories: [] }

export function Header() {
  const pathname = usePathname()
  const { navigate } = usePageTransition()
  const barRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [active, setActive] = useState(-1)
  const deferredQuery = useDeferredValue(query)
  // The search engine carries the whole looks index, so it is only fetched when search is
  // about to be used (hover or focus on the button, or opening the overlay), not on every page.
  const [engine, setEngine] = useState<SearchEngine | null>(null)
  const loadEngine = useCallback(() => {
    if (!engine) import("@/lib/search").then((m) => setEngine(m))
  }, [engine])
  useEffect(() => {
    if (searchOpen) loadEngine()
  }, [searchOpen, loadEngine])
  const results = useMemo(() => (engine ? engine.search(deferredQuery) : NO_RESULTS), [engine, deferredQuery])
  const options = useMemo(
    () => [
      ...results.looks.slice(0, 4).map((h) => ({ href: `/lookbook/${h.item.id}`, key: h.item.id })),
      ...results.pages.slice(0, 3).map((h) => ({ href: h.item.href, key: h.item.href })),
    ],
    [results],
  )
  const hasQuery = engine !== null && deferredQuery.trim().length > 0

  // Solid bar after the top of the page; hide on scroll down, show on scroll up.
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 40)
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 240)
        last = y
      }
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  // Reading progress line.
  useEffect(() => {
    const el = progressRef.current
    if (!el) return
    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => gsap.set(el, { scaleX: self.progress }),
    })
    return () => st.kill()
  }, [pathname])

  // Close overlays when the route changes.
  useEffect(() => {
    setMenuOpen(false)
    setSearchOpen(false)
  }, [pathname])

  // Pause smooth scrolling behind overlays; Escape closes them.
  useEffect(() => {
    const open = menuOpen || searchOpen
    const lenis = getLenis()
    if (open) lenis?.stop()
    else lenis?.start()
    document.body.style.overflow = open ? "hidden" : ""
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false)
        setSearchOpen(false)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [menuOpen, searchOpen])

  // Menu overlay animation.
  useEffect(() => {
    const el = menuRef.current
    if (!el) return
    const links = el.querySelectorAll(".mask > span")
    const foot = el.querySelectorAll("[data-menu-foot]")
    const d = motionAllowed() ? 1 : 0
    if (menuOpen) {
      gsap
        .timeline()
        .set(el, { visibility: "visible" })
        .fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.9 * d, ease: "expo.inOut" })
        .fromTo(links, { yPercent: 110 }, { yPercent: 0, duration: 1 * d, ease: EXPO, stagger: 0.06 }, "-=0.45")
        .fromTo(foot, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8 * d, ease: EXPO, stagger: 0.08 }, "-=0.7")
    } else {
      gsap
        .timeline()
        .to(el, { clipPath: "inset(0 0 100% 0)", duration: 0.7 * d, ease: "expo.inOut" })
        .set(el, { visibility: "hidden" })
    }
  }, [menuOpen])

  // Search overlay animation.
  useEffect(() => {
    const el = searchRef.current
    if (!el) return
    const d = motionAllowed() ? 1 : 0
    if (searchOpen) {
      gsap
        .timeline({ onComplete: () => searchInputRef.current?.focus() })
        .set(el, { visibility: "visible" })
        .fromTo(el, { yPercent: -100 }, { yPercent: 0, duration: 0.8 * d, ease: "expo.inOut" })
        .fromTo(el.querySelectorAll("[data-search-item]"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8 * d, ease: EXPO, stagger: 0.06 }, "-=0.4")
    } else {
      gsap
        .timeline()
        .to(el, { yPercent: -100, duration: 0.6 * d, ease: "expo.inOut" })
        .set(el, { visibility: "hidden" })
    }
  }, [searchOpen])

  useEffect(() => setActive(-1), [deferredQuery])

  const go = (href: string) => {
    setSearchOpen(false)
    navigate(href)
  }

  const submitSearch = (q: string) => {
    const value = q.trim()
    if (!value) return
    go(`/search?q=${encodeURIComponent(value)}`)
  }

  // Arrow keys move through the live results; Enter opens the highlighted one.
  const onSearchKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!options.length) return
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      const step = e.key === "ArrowDown" ? 1 : -1
      // -1 is the input itself; wrap around past either end.
      setActive((i) => {
        const next = i + step
        if (next < -1) return options.length - 1
        return next >= options.length ? -1 : next
      })
    } else if (e.key === "Enter" && active >= 0 && options[active]) {
      e.preventDefault()
      go(options[active].href)
    }
  }

  const isActive = (href: string) => (href.startsWith("/#") ? false : pathname === href || pathname.startsWith(`${href}/`))

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-transform duration-700 ease-expo",
          hidden && !menuOpen && !searchOpen && "-translate-y-[130%]",
        )}
      >
        <div className="container pt-3 md:pt-4">
          <div
            ref={barRef}
            className={cn(
              "flex h-16 items-center justify-between gap-4 rounded-full pl-5 pr-2 transition-all duration-700 ease-expo md:h-[4.5rem] md:pl-7",
              scrolled || menuOpen
                ? "border border-ink/10 bg-paper/80 shadow-[0_20px_50px_-30px_rgba(18,16,14,0.45)] backdrop-blur-xl"
                : "border border-transparent bg-transparent",
            )}
          >
            <Link prefetch={false} href="/" className="group flex items-center gap-3" aria-label="The Cultured Man, home">
              <span className="relative transition-transform duration-700 ease-expo group-hover:rotate-[-8deg]">
                <Image src="/images/brand/mark-dark.png" alt="" width={38} height={47} className="h-8 w-auto dark:hidden md:h-9" priority />
                <Image src="/images/brand/mark-light.png" alt="" width={38} height={47} className="hidden h-8 w-auto dark:block md:h-9" priority />
              </span>
              <span className="font-display text-[0.95rem] font-semibold uppercase tracking-[0.22em] max-sm:hidden">
                The Cultured Man
              </span>
            </Link>

            <nav aria-label="Main" className="hidden items-center gap-9 lg:flex">
              {nav.map((item) => (
                <Link prefetch={false}
                  key={item.href}
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="link-ul text-[0.8rem] font-semibold uppercase tracking-[0.16em]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-1.5">
              <ThemeToggle />
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                onPointerEnter={loadEngine}
                onFocus={loadEngine}
                aria-label="Search the collection"
                className="grid size-11 place-items-center rounded-full transition-colors hover:bg-ink/5"
              >
                <Search className="size-[1.15rem]" strokeWidth={1.8} />
              </button>
              <PillButton href="/book" label="Book a fitting" size="sm" magnetic className="hidden md:inline-flex" />
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                aria-controls="site-menu"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                className="relative grid size-11 place-items-center rounded-full bg-ink text-paper lg:hidden"
              >
                <span className={cn("absolute h-[1.5px] w-4 bg-current transition-transform duration-500 ease-expo", menuOpen ? "rotate-45" : "-translate-y-[3.5px]")} />
                <span className={cn("absolute h-[1.5px] w-4 bg-current transition-transform duration-500 ease-expo", menuOpen ? "-rotate-45" : "translate-y-[3.5px]")} />
              </button>
            </div>
          </div>
        </div>
        <div ref={progressRef} className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-camel" aria-hidden="true" />
      </header>

      {/* Mobile / tablet menu */}
      <div
        id="site-menu"
        ref={menuRef}
        className="on-dark invisible fixed inset-0 z-40 flex flex-col bg-ink px-6 pb-10 pt-32 text-paper [clip-path:inset(0_0_100%_0)] md:px-12"
        aria-hidden={!menuOpen}
      >
        <nav aria-label="Mobile" className="flex flex-col gap-1">
          {[{ href: "/", label: "Home" }, ...nav].map((item, i) => (
            <Link prefetch={false} key={item.href} href={item.href} onClick={() => setMenuOpen(false)} tabIndex={menuOpen ? 0 : -1} className="group flex items-baseline gap-4">
              <span className="w-7 font-sans text-xs text-paper/40">{String(i + 1).padStart(2, "0")}</span>
              <span className="mask">
                <span className="font-display text-[clamp(2.5rem,11vw,5rem)] font-medium leading-[1.05] tracking-tight transition-colors group-hover:text-camel-light">
                  {item.label}
                </span>
              </span>
            </Link>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div data-menu-foot className="space-y-1 text-sm text-paper/70">
            <a href={`mailto:${contact.email}`} className="block hover:text-paper" tabIndex={menuOpen ? 0 : -1}>
              {contact.email}
            </a>
            <a href={contact.phoneHref} className="block hover:text-paper" tabIndex={menuOpen ? 0 : -1}>
              {contact.phoneDisplay}
            </a>
          </div>
          <div data-menu-foot>
            <PillButton href="/book" label="Book a fitting" variant="light" arrow tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)} />
          </div>
        </div>
      </div>

      {/* Search overlay */}
      <div
        ref={searchRef}
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        aria-hidden={!searchOpen}
        className="invisible fixed inset-x-0 top-0 z-[60] max-h-[100svh] overflow-y-auto overscroll-contain bg-paper pb-14 pt-8 shadow-[0_40px_80px_-40px_rgba(18,16,14,0.5)]"
        data-lenis-prevent
      >
        <div className="container">
          <div className="flex items-center justify-between" data-search-item>
            <span className="eyebrow">Search the collection</span>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="grid size-11 place-items-center rounded-full border border-ink/15 transition-colors hover:bg-ink hover:text-paper"
              tabIndex={searchOpen ? 0 : -1}
            >
              <X className="size-4" />
            </button>
          </div>
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault()
              submitSearch(query)
            }}
            className="mt-10 flex items-end gap-4 border-b border-ink/20 pb-4 focus-within:border-ink"
            data-search-item
          >
            <label htmlFor="site-search" className="sr-only">
              Search
            </label>
            <input
              ref={searchInputRef}
              id="site-search"
              type="search"
              role="combobox"
              aria-expanded={hasQuery && options.length > 0}
              aria-controls="site-search-results"
              aria-autocomplete="list"
              aria-activedescendant={active >= 0 ? `site-search-opt-${active}` : undefined}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onSearchKey}
              placeholder="Navy, wedding, tuxedo…"
              autoComplete="off"
              tabIndex={searchOpen ? 0 : -1}
              className="w-full bg-transparent font-display text-[clamp(2rem,5vw,4rem)] font-light tracking-tight placeholder:text-ink/25 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            <button type="submit" aria-label="See all results" className="mb-2 grid size-14 shrink-0 place-items-center rounded-full bg-ink text-paper transition-transform hover:scale-105" tabIndex={searchOpen ? 0 : -1}>
              <Search className="size-5" />
            </button>
          </form>

          {!hasQuery ? (
            <div className="mt-8 flex flex-wrap items-center gap-2" data-search-item>
              <span className="mr-2 text-sm text-mute">Popular:</span>
              {popularSearches.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setQuery(s)
                    searchInputRef.current?.focus()
                  }}
                  tabIndex={searchOpen ? 0 : -1}
                  className="rounded-full border border-ink/15 px-4 py-2 text-sm transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                >
                  {s}
                </button>
              ))}
            </div>
          ) : options.length === 0 ? (
            <div className="mt-10 animate-in fade-in slide-in-from-bottom-2 duration-500" role="status">
              <p className="text-lg text-mute">Nothing matches &ldquo;{deferredQuery.trim()}&rdquo; yet.</p>
              {results.suggestion && (
                <p className="mt-3 text-lg">
                  Did you mean{" "}
                  <button type="button" onClick={() => setQuery(results.suggestion!)} className="link-ul font-medium" tabIndex={searchOpen ? 0 : -1}>
                    {results.suggestion}
                  </button>
                  ?
                </p>
              )}
            </div>
          ) : (
            <div id="site-search-results" role="listbox" aria-label="Search results" className="mt-10 grid gap-10 lg:grid-cols-[1.7fr_1fr] lg:gap-16">
              <div>
                <p className="field-label" aria-hidden="true">
                  {results.partial ? "Closest looks" : `Looks · ${results.looks.length}`}
                </p>
                <ul className="mt-4 divide-y divide-ink/10" role="presentation">
                  {results.looks.slice(0, 4).map((hit, i) => (
                    <li key={hit.item.id} role="presentation" className="animate-in fade-in slide-in-from-bottom-2 duration-500" style={{ animationDelay: `${i * 40}ms`, animationFillMode: "both" }}>
                      <Link prefetch={false}
                        id={`site-search-opt-${i}`}
                        role="option"
                        aria-selected={active === i}
                        href={`/lookbook/${hit.item.id}`}
                        tabIndex={searchOpen ? 0 : -1}
                        onMouseEnter={() => setActive(i)}
                        className={cn(
                          "group flex items-center gap-5 rounded-2xl px-2 py-3 transition-colors duration-300",
                          active === i ? "bg-paper-deep" : "hover:bg-paper-deep",
                        )}
                      >
                        <span className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-stone">
                          <Image src={hit.item.image} alt="" fill sizes="64px" className="object-cover transition-transform duration-700 ease-expo group-hover:scale-110" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-mute">{hit.item.category}</span>
                          <span className="mt-1 block font-display text-xl font-medium tracking-tight md:text-2xl">
                            <Highlight text={hit.item.name} terms={hit.terms} />
                          </span>
                          <span className="mt-1 block truncate text-sm text-mute">{hit.item.summary}</span>
                        </span>
                        <ArrowUpRight className={cn("size-5 shrink-0 transition-transform duration-500 ease-expo", active === i ? "rotate-45" : "group-hover:rotate-45")} />
                      </Link>
                    </li>
                  ))}
                </ul>
                {results.looks.length === 0 && <p className="mt-4 text-sm text-mute">No looks match, but these pages might help.</p>}
              </div>
              <div>
                {results.pages.length > 0 && (
                  <>
                    <p className="field-label" aria-hidden="true">
                      Pages
                    </p>
                    <ul className="mt-4 space-y-1" role="presentation">
                      {results.pages.slice(0, 3).map((hit, j) => {
                        const i = Math.min(results.looks.length, 4) + j
                        return (
                          <li key={hit.item.href} role="presentation">
                            <Link prefetch={false}
                              id={`site-search-opt-${i}`}
                              role="option"
                              aria-selected={active === i}
                              href={hit.item.href}
                              tabIndex={searchOpen ? 0 : -1}
                              onMouseEnter={() => setActive(i)}
                              className={cn("block rounded-2xl px-4 py-3 transition-colors duration-300", active === i ? "bg-paper-deep" : "hover:bg-paper-deep")}
                            >
                              <span className="block font-medium">
                                <Highlight text={hit.item.title} terms={hit.terms} />
                              </span>
                              <span className="mt-0.5 block text-sm text-mute">{hit.item.text}</span>
                            </Link>
                          </li>
                        )
                      })}
                    </ul>
                  </>
                )}
                {results.looks.length > 0 && (
                  <button
                    type="button"
                    onClick={() => submitSearch(deferredQuery)}
                    tabIndex={searchOpen ? 0 : -1}
                    className="group mt-6 inline-flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.16em]"
                  >
                    <span className="link-ul">
                      See all {results.looks.length} {results.looks.length === 1 ? "result" : "results"}
                    </span>
                    <ArrowRight className="size-4 transition-transform duration-500 ease-expo group-hover:translate-x-1" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
