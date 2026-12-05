import { randomBytes } from "crypto"
import { NextResponse, type NextRequest } from "next/server"
import { googleAuthUrl } from "@/lib/booking/google"
import { CALLBACK_PATH, redirectUri, setupKeyMatches, setupPage, STATE_COOKIE } from "@/lib/booking/setup"

export const dynamic = "force-dynamic"

/**
 * Step 1 of connecting a Google Calendar: /api/booking/google/connect?key=BOOKING_SETUP_KEY
 * sends the calendar's owner to Google to approve access. See docs/booking.md.
 */
export function GET(req: NextRequest) {
  if (!setupKeyMatches(req.nextUrl.searchParams.get("key"))) {
    return setupPage("Not found", "<p>This page doesn't exist.</p>", 404)
  }
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim()
  if (!clientId || !process.env.GOOGLE_CLIENT_SECRET?.trim()) {
    return setupPage(
      "Google isn't set up yet",
      "<p>Add <code>GOOGLE_CLIENT_ID</code> and <code>GOOGLE_CLIENT_SECRET</code> to the site's environment variables, restart it, then open this link again.</p><p class=note>See docs/booking.md for how to create them.</p>",
      400,
    )
  }

  const state = randomBytes(24).toString("base64url")
  const res = NextResponse.redirect(googleAuthUrl(clientId, redirectUri(req.nextUrl.origin), state))
  res.cookies.set(STATE_COOKIE, state, {
    httpOnly: true,
    secure: req.nextUrl.protocol === "https:",
    sameSite: "lax",
    path: CALLBACK_PATH,
    maxAge: 600,
  })
  return res
}
