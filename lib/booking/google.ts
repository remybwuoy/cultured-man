/**
 * The small part of the Google Calendar API the booking form needs, over plain fetch:
 * OAuth (connect once, then refresh), free/busy, and creating an event with an invitation.
 * Server only: it uses the client secret and refresh token.
 */

import type { Busy } from "./availability"
import type { GoogleCredentials } from "./config"

const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
const TOKEN_URL = "https://oauth2.googleapis.com/token"
const API = "https://www.googleapis.com/calendar/v3"

/** Read free/busy and create events: nothing else in the calendar is read. */
export const GOOGLE_SCOPES = ["https://www.googleapis.com/auth/calendar.freebusy", "https://www.googleapis.com/auth/calendar.events"]

export class GoogleError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
  }
}

/* ------------------------------------------------------------------ OAuth */

export function googleAuthUrl(clientId: string, redirectUri: string, state: string) {
  const url = new URL(AUTH_URL)
  url.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: GOOGLE_SCOPES.join(" "),
    access_type: "offline",
    // always ask, so Google always returns a refresh token
    prompt: "consent",
    include_granted_scopes: "true",
    state,
  }).toString()
  return url.toString()
}

export async function exchangeCode(code: string, clientId: string, clientSecret: string, redirectUri: string) {
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, grant_type: "authorization_code" }),
    cache: "no-store",
  })
  const data = (await res.json().catch(() => ({}))) as { refresh_token?: string; access_token?: string; scope?: string; error_description?: string; error?: string }
  if (!res.ok) throw new GoogleError(data.error_description ?? data.error ?? "Token exchange failed", res.status)
  return data
}

let cachedToken: { key: string; token: string; expires: number } | null = null

async function accessToken(creds: GoogleCredentials) {
  if (cachedToken && cachedToken.key === creds.refreshToken && cachedToken.expires > Date.now() + 60_000) return cachedToken.token
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: creds.clientId, client_secret: creds.clientSecret, refresh_token: creds.refreshToken, grant_type: "refresh_token" }),
    cache: "no-store",
  })
  const data = (await res.json().catch(() => ({}))) as { access_token?: string; expires_in?: number; error?: string; error_description?: string }
  if (!res.ok || !data.access_token) {
    // invalid_grant: the token was revoked, or expired because the Google app is still in "Testing"
    throw new GoogleError(`Could not refresh Google access: ${data.error ?? res.status} ${data.error_description ?? ""}`.trim(), res.status)
  }
  cachedToken = { key: creds.refreshToken, token: data.access_token, expires: Date.now() + (data.expires_in ?? 3600) * 1000 }
  return data.access_token
}

async function api<T>(creds: GoogleCredentials, path: string, init: RequestInit) {
  const res = await fetch(API + path, {
    ...init,
    headers: { Authorization: `Bearer ${await accessToken(creds)}`, "Content-Type": "application/json", ...init.headers },
    cache: "no-store",
  })
  const data = (await res.json().catch(() => ({}))) as T & { error?: { message?: string } }
  if (!res.ok) throw new GoogleError(data.error?.message ?? `Google Calendar request failed (${res.status})`, res.status)
  return data
}

/* -------------------------------------------------------------- calendar */

export async function freeBusy(creds: GoogleCredentials, from: Date, to: Date): Promise<Busy[]> {
  type Res = { calendars: Record<string, { busy?: { start: string; end: string }[]; errors?: { reason: string }[] }> }
  const data = await api<Res>(creds, "/freeBusy", {
    method: "POST",
    body: JSON.stringify({ timeMin: from.toISOString(), timeMax: to.toISOString(), items: [{ id: creds.calendarId }] }),
  })
  const cal = data.calendars[creds.calendarId] ?? Object.values(data.calendars)[0]
  if (!cal || cal.errors?.length) throw new GoogleError(`Calendar "${creds.calendarId}" could not be read (${cal?.errors?.[0]?.reason ?? "not found"})`, 404)
  return (cal.busy ?? []).map((b) => ({ start: Date.parse(b.start), end: Date.parse(b.end) }))
}

export type NewEvent = {
  summary: string
  description: string
  start: string
  end: string
  timeZone: string
  attendee: { email: string; name: string }
}

/** Creates the event and emails the client Google's invitation. */
export async function createEvent(creds: GoogleCredentials, e: NewEvent) {
  return api<{ id: string; htmlLink: string }>(creds, `/calendars/${encodeURIComponent(creds.calendarId)}/events?sendUpdates=all`, {
    method: "POST",
    body: JSON.stringify({
      summary: e.summary,
      description: e.description,
      start: { dateTime: e.start, timeZone: e.timeZone },
      end: { dateTime: e.end, timeZone: e.timeZone },
      attendees: [{ email: e.attendee.email, displayName: e.attendee.name }],
      reminders: { useDefault: true },
      ...(process.env.NEXT_PUBLIC_SITE_URL ? { source: { title: "The Cultured Man website", url: `${process.env.NEXT_PUBLIC_SITE_URL}/book` } } : {}),
    }),
  })
}
