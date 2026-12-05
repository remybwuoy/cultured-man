"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { cn } from "@/lib/utils"
import { PillButton } from "@/components/ui/pill-button"
import { contact, getLook } from "@/lib/looks"

const interests = ["Consultation & fitting", "A look from the collection", "Accessories", "Something else"] as const

/**
 * Enquiry form. There is no backend yet, so on submit it opens the visitor's email app with
 * the message composed to the atelier. Links such as /contact?outfit=<id> prefill it.
 */
export function ContactForm() {
  const params = useSearchParams()
  const [interest, setInterest] = useState<(typeof interests)[number]>(interests[0])
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [message, setMessage] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    const look = getLook(params.get("outfit") ?? "")
    if (look) {
      setInterest("A look from the collection")
      setMessage(`I'm interested in ${look.name} and would like to arrange a consultation.`)
    } else if (params.get("interest") === "accessories") {
      setInterest("Accessories")
    }
  }, [params])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return setError("Please tell us your name.")
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Please enter a valid email address.")
    if (!message.trim()) return setError("Please add a short message.")
    setError(null)
    const body = [message.trim(), "", `Name: ${name.trim()}`, `Email: ${email.trim()}`, phone.trim() && `Phone: ${phone.trim()}`].filter(Boolean).join("\n")
    window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(`${interest} · ${name.trim()}`)}&body=${encodeURIComponent(body)}`
    setSent(true)
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-10">
      <fieldset>
        <legend className="field-label mb-4">I&apos;m interested in</legend>
        <div className="flex flex-wrap gap-2">
          {interests.map((opt) => (
            <label
              key={opt}
              className={cn(
                "cursor-pointer rounded-full border px-4 py-2.5 text-sm transition-all duration-500 ease-expo has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-camel",
                interest === opt ? "border-ink bg-ink text-paper" : "border-ink/20 hover:border-ink",
              )}
            >
              <input type="radio" name="interest" value={opt} checked={interest === opt} onChange={() => setInterest(opt)} className="sr-only" />
              {opt}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-10 sm:grid-cols-2">
        <label className="block">
          <span className="field-label">Name</span>
          <input className="field mt-2" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
        </label>
        <label className="block">
          <span className="field-label">Email</span>
          <input className="field mt-2" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        </label>
      </div>
      <label className="block">
        <span className="field-label">Phone (optional)</span>
        <input className="field mt-2" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
      </label>
      <label className="block">
        <span className="field-label">Message</span>
        <textarea className="field mt-2 min-h-32 resize-y" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} required />
      </label>

      {error && (
        <p role="alert" className="rounded-2xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}
      {sent && !error && (
        <p role="status" className="rounded-2xl bg-camel/15 px-4 py-3 text-sm">
          Your email app should now be open with your message ready to send. If nothing happened, write to us at{" "}
          <a href={`mailto:${contact.email}`} className="underline">
            {contact.email}
          </a>
          .
        </p>
      )}

      <div className="flex flex-wrap items-center gap-6">
        <PillButton type="submit" label="Send message" magnetic arrow />
        <p className="max-w-xs text-xs leading-relaxed text-mute">Opens your email app with the message addressed to us.</p>
      </div>
    </form>
  )
}
