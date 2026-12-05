"use client"

import { useEffect, useState } from "react"
import { ArrowUpRight, Loader2 } from "lucide-react"

type Props = {
  provider: "calendly" | "google-page"
  url: string
  prefill: { name?: string; email?: string; note?: string }
  /** called when Calendly reports the booking is made (Google pages don't report it) */
  onScheduled?: () => void
}

/**
 * The atelier's own scheduling page (Calendly or a Google Calendar booking page) inside the form.
 * Calendly gets the visitor's name, email and chosen look prefilled, and resizes itself to fit.
 */
export function CalendarEmbed({ provider, url, prefill, onScheduled }: Props) {
  const [src, setSrc] = useState("")
  const [height, setHeight] = useState(provider === "calendly" ? 700 : 760)
  const [loaded, setLoaded] = useState(false)

  // Built in the browser: Calendly needs the page's own domain.
  useEffect(() => {
    const u = new URL(url)
    if (provider === "calendly") {
      u.searchParams.set("embed_domain", window.location.host)
      u.searchParams.set("embed_type", "Inline")
      u.searchParams.set("hide_gdpr_banner", "1")
      // Brand colours (applied on paid Calendly plans, ignored otherwise)
      u.searchParams.set("background_color", "f5f1ea")
      u.searchParams.set("text_color", "12100e")
      u.searchParams.set("primary_color", "8a6238")
      if (prefill.name) u.searchParams.set("name", prefill.name)
      if (prefill.email) u.searchParams.set("email", prefill.email)
      // a1 = the answer to the event's first custom question, if it has one
      if (prefill.note) u.searchParams.set("a1", prefill.note)
    } else {
      u.searchParams.set("gv", "true")
    }
    setLoaded(false)
    setSrc(u.toString())
  }, [provider, url, prefill.name, prefill.email, prefill.note])

  useEffect(() => {
    if (provider !== "calendly") return
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== "https://calendly.com" || typeof e.data !== "object" || !e.data?.event) return
      if (e.data.event === "calendly.page_height") {
        const h = parseInt(String(e.data.payload?.height ?? ""), 10)
        if (h > 300) setHeight(h)
      }
      if (e.data.event === "calendly.event_scheduled") onScheduled?.()
    }
    window.addEventListener("message", onMessage)
    return () => window.removeEventListener("message", onMessage)
  }, [provider, onScheduled])

  return (
    <div>
      <div className="relative overflow-hidden rounded-[22px] border border-ink/10 bg-white" style={{ height }} data-lenis-prevent>
        {!loaded && (
          <div className="absolute inset-0 grid place-items-center bg-paper-deep">
            <span className="inline-flex items-center gap-2 text-sm text-mute">
              <Loader2 className="size-4 animate-spin" /> Loading the calendar…
            </span>
          </div>
        )}
        {src && (
          <iframe
            key={src}
            src={src}
            title={provider === "calendly" ? "Choose a time (Calendly)" : "Choose a time (Google Calendar)"}
            onLoad={() => setLoaded(true)}
            className="absolute inset-0 h-full w-full border-0"
            allow="payment"
          />
        )}
      </div>
      <a href={url} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-xs text-mute hover:text-ink">
        Calendar not loading? Open it in a new tab <ArrowUpRight className="size-3.5" />
      </a>
    </div>
  )
}
