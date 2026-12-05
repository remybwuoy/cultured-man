"use client"

import { useEffect, useRef, useState } from "react"
import { Moon, Sun } from "lucide-react"
import { cn } from "@/lib/utils"
import { motionAllowed } from "@/lib/motion"

export const THEME_KEY = "cm-theme"
const THEME_COLOR = { light: "#F5F1EA", dark: "#110F0D" }

type Theme = "light" | "dark"

function applyTheme(theme: Theme) {
  const root = document.documentElement
  root.classList.toggle("dark", theme === "dark")
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", THEME_COLOR[theme]))
}

/**
 * Light / dark switch. Follows the system setting until the visitor picks one, which is then
 * remembered. The new theme grows out of the button in a circle where the browser supports it.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const [theme, setTheme] = useState<Theme | null>(null)
  const ref = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const current = document.documentElement.classList.contains("dark") ? "dark" : "light"
    setTheme(current)
    applyTheme(current) // syncs the browser-bar colour with a saved choice
    // Keep following the system until the visitor chooses.
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    const onChange = (e: MediaQueryListEvent) => {
      let stored: string | null = null
      try {
        stored = localStorage.getItem(THEME_KEY)
      } catch {}
      if (stored) return
      const next = e.matches ? "dark" : "light"
      applyTheme(next)
      setTheme(next)
    }
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])

  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark"
    const commit = () => {
      applyTheme(next)
      setTheme(next)
      try {
        localStorage.setItem(THEME_KEY, next)
      } catch {}
    }

    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } }
    const btn = ref.current
    if (!doc.startViewTransition || !btn || !motionAllowed()) return commit()

    const r = btn.getBoundingClientRect()
    const x = r.left + r.width / 2
    const y = r.top + r.height / 2
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
    doc
      .startViewTransition(commit)
      .ready.then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 900, easing: "cubic-bezier(0.76, 0, 0.24, 1)", pseudoElement: "::view-transition-new(root)" },
        )
      })
      .catch(() => {})
  }

  const dark = theme === "dark"
  return (
    <button
      ref={ref}
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={theme ? dark : undefined}
      className={cn("relative grid size-11 place-items-center overflow-hidden rounded-full transition-colors hover:bg-ink/5", className)}
    >
      <Sun
        className={cn("absolute size-[1.1rem] transition-all duration-700 ease-expo", dark ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100")}
        strokeWidth={1.8}
      />
      <Moon
        className={cn("absolute size-[1.05rem] transition-all duration-700 ease-expo", dark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0")}
        strokeWidth={1.8}
      />
    </button>
  )
}
