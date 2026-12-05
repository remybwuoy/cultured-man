"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { Search, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { gsap, EXPO, ScrollTrigger, getLenis, motionAllowed } from "@/lib/motion"
import { PillButton } from "@/components/ui/pill-button"
import { usePageTransition } from "@/components/motion/page-transition"
import { contact } from "@/lib/looks"

const nav = [
  { href: "/#collection", label: "Collection" },
  { href: "/ai-stylist", label: "AI stylist" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
]

const suggestions = ["Wedding", "Tuxedo", "Navy", "Corporate", "Camel"]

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

  const submitSearch = (q: string) => {
    const value = q.trim()
    if (!value) return
    setSearchOpen(false)
    navigate(`/search?q=${encodeURIComponent(value)}`)
  }

  const isActive = (href: string) => (href.startsWith("/#") ? false : pathname === href)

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
            <Link href="/" className="group flex items-center gap-3" aria-label="The Cultured Man, home">
              <Image src="/images/brand/mark-dark.png" alt="" width={38} height={47} className="h-8 w-auto transition-transform duration-700 ease-expo group-hover:rotate-[-8deg] md:h-9" priority />
              <span className="font-display text-[0.95rem] font-semibold uppercase tracking-[0.22em] max-sm:hidden">
                The Cultured Man
              </span>
            </Link>

            <nav aria-label="Main" className="hidden items-center gap-9 lg:flex">
              {nav.map((item) => (
                <Link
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
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search the collection"
                className="grid size-11 place-items-center rounded-full transition-colors hover:bg-ink/5"
              >
                <Search className="size-[1.15rem]" strokeWidth={1.8} />
              </button>
              <PillButton href="/contact" label="Book a fitting" size="sm" magnetic className="hidden md:inline-flex" />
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
            <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} tabIndex={menuOpen ? 0 : -1} className="group flex items-baseline gap-4">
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
            <PillButton href="/contact" label="Book a fitting" variant="light" arrow tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)} />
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
        className="invisible fixed inset-x-0 top-0 z-[60] bg-paper pb-14 pt-8 shadow-[0_40px_80px_-40px_rgba(18,16,14,0.5)]"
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
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Navy, wedding, tuxedo…"
              autoComplete="off"
              tabIndex={searchOpen ? 0 : -1}
              className="w-full bg-transparent font-display text-[clamp(2rem,5vw,4rem)] font-light tracking-tight placeholder:text-ink/25 focus:outline-none"
            />
            <button type="submit" aria-label="Search" className="mb-2 grid size-14 shrink-0 place-items-center rounded-full bg-ink text-paper transition-transform hover:scale-105" tabIndex={searchOpen ? 0 : -1}>
              <Search className="size-5" />
            </button>
          </form>
          <div className="mt-8 flex flex-wrap items-center gap-2" data-search-item>
            <span className="mr-2 text-sm text-mute">Popular:</span>
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => submitSearch(s)}
                tabIndex={searchOpen ? 0 : -1}
                className="rounded-full border border-ink/15 px-4 py-2 text-sm transition-colors hover:border-ink hover:bg-ink hover:text-paper"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
