import type { NextRequest } from "next/server"
import { exchangeCode, GOOGLE_SCOPES } from "@/lib/booking/google"
import { CALLBACK_PATH, escapeHtml, redirectUri, setupPage, STATE_COOKIE } from "@/lib/booking/setup"

export const dynamic = "force-dynamic"

/**
 * Step 2 of connecting a Google Calendar: Google sends the owner back here with a one-time code,
 * which is exchanged for a refresh token. The token is shown once, to be saved as
 * GOOGLE_REFRESH_TOKEN; nothing is stored by the site itself.
 */
export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams
  const state = params.get("state")
  const expected = req.cookies.get(STATE_COOKIE)?.value

  const done = (res: Response) => {
    res.headers.append("Set-Cookie", `${STATE_COOKIE}=; Path=${CALLBACK_PATH}; Max-Age=0; HttpOnly; SameSite=Lax`)
    return res
  }

  if (!state || !expected || state !== expected) {
    return done(setupPage("Link expired", "<p>This sign-in link has expired or was opened in another browser. Start again from the connect link.</p>", 400))
  }
  if (params.get("error")) {
    return done(setupPage("Not connected", `<p>Google returned: <code>${escapeHtml(params.get("error")!)}</code>. Nothing was changed.</p>`, 400))
  }

  const code = params.get("code")
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim()
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim()
  if (!code || !clientId || !clientSecret) return done(setupPage("Not connected", "<p>Missing details from Google. Start again from the connect link.</p>", 400))

  try {
    const tokens = await exchangeCode(code, clientId, clientSecret, redirectUri(req.nextUrl.origin))
    const granted = (tokens.scope ?? "").split(" ")
    const missing = GOOGLE_SCOPES.filter((s) => !granted.includes(s))
    if (!tokens.refresh_token) {
      return done(setupPage("Almost there", "<p>Google didn't return a refresh token. Remove this app's access at <a href=\"https://myaccount.google.com/permissions\">myaccount.google.com/permissions</a>, then start again from the connect link.</p>", 400))
    }
    return done(
      setupPage(
        "Google Calendar connected",
        `<p>Save this as the <code>GOOGLE_REFRESH_TOKEN</code> environment variable, then restart or redeploy the site:</p>
<pre>${escapeHtml(tokens.refresh_token)}</pre>
${missing.length ? `<p><strong>Note:</strong> some permissions weren't granted (${missing.map(escapeHtml).join(", ")}). Tick every box on Google's screen, or bookings won't work. Start again from the connect link to fix this.</p>` : ""}
<p>Bookings go into the account's main calendar. To use another calendar, set <code>GOOGLE_CALENDAR_ID</code> to its ID (Google Calendar → the calendar's settings → <em>Integrate calendar</em>).</p>
<p class=note>Keep this token private: it lets the site see when you're busy and add events. You can revoke it any time at myaccount.google.com/permissions. Close this tab when you've copied it.</p>`,
      ),
    )
  } catch (err) {
    console.error("[booking] Google code exchange failed:", err)
    return done(setupPage("Not connected", `<p>Google refused the sign-in: <code>${escapeHtml(err instanceof Error ? err.message : "unknown error")}</code>.</p><p class=note>Check that the redirect URI registered in Google Cloud is exactly <code>${escapeHtml(redirectUri(req.nextUrl.origin))}</code>.</p>`, 400))
  }
}
