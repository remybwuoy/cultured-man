/**
 * Helpers for the one-time "connect Google Calendar" flow under /api/booking/google.
 * The flow only runs for someone who knows BOOKING_SETUP_KEY.
 */

import { timingSafeEqual } from "crypto"

export const STATE_COOKIE = "cm_google_oauth_state"
export const CALLBACK_PATH = "/api/booking/google/callback"

export function setupKeyMatches(given: string | null) {
  const expected = process.env.BOOKING_SETUP_KEY?.trim()
  if (!expected || expected.length < 12 || !given) return false
  const a = Buffer.from(given)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

/** The redirect URI registered with Google: the live site's address when set, else this request's. */
export function redirectUri(requestOrigin: string) {
  const site = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "")
  return `${site || requestOrigin}${CALLBACK_PATH}`
}

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)

/** A plain, self-contained page for the setup flow's messages. */
export function setupPage(title: string, body: string, status = 200) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${escape(title)}</title>
<style>body{font:16px/1.6 system-ui,sans-serif;background:#F5F1EA;color:#12100E;max-width:42rem;margin:0 auto;padding:4rem 1.5rem}h1{font-size:1.6rem;margin:0 0 1rem}code,pre{background:#EDE7DD;border-radius:8px}code{padding:.1em .35em}pre{padding:1rem;white-space:pre-wrap;word-break:break-all;user-select:all}.note{color:#6B635A;font-size:.9rem}</style></head>
<body><h1>${escape(title)}</h1>${body}</body></html>`
  return new Response(html, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } })
}

export { escape as escapeHtml }
