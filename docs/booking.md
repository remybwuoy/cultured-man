# Connecting a calendar to the booking page

The booking page (`/book`) works with whichever calendar the atelier uses. Pick one of these options and set its
environment variables. No code changes are needed.

| Option | What visitors see | Setup |
| --- | --- | --- |
| **Google Calendar (connected)** | The site's own picker, showing only times that are free in your calendar. The booking goes straight into the calendar and Google emails the client an invitation. | About 15 minutes, once |
| **Calendly** | Your Calendly page inside the booking form, with the chosen look passed along | Paste a link |
| **Google booking page** | Your Google Calendar *appointment schedule* page inside the booking form | Paste a link |
| **Email** (default) | The visitor picks a preferred day and time of day, and their email app opens with the request written out | Nothing |

If more than one is configured, the first in the list above wins. To choose one explicitly, set
`BOOKING_PROVIDER` to `google`, `calendly`, `google-page` or `email`. If the chosen option isn't fully set up,
the page falls back to email.

After changing environment variables, restart the site (or redeploy).

---

## Option 1: Connect a Google Calendar

This works with any Google account, personal Gmail or Google Workspace. The site only asks for two permissions:
**see when you're busy** (not what the events are) and **add events**.

### 1. Create Google credentials (once)

1. Go to <https://console.cloud.google.com/> and create a project (for example "Cultured Man website").
2. **APIs & Services → Library**: search for **Google Calendar API** and click **Enable**.
3. **Google Auth Platform → Branding**: enter an app name (for example "The Cultured Man bookings") and a support email.
4. **Google Auth Platform → Audience**: choose **External**, then click **Publish app** so its status is
   **In production**.
   > Important: while the app is in *Testing*, Google cancels the connection after 7 days and bookings stop working.
   > You don't need Google's verification: only you will sign in to it.
5. **Google Auth Platform → Clients → Create client**: choose **Web application**. Under **Authorised redirect URIs** add:
   - `https://YOUR-DOMAIN/api/booking/google/callback`
   - and, for testing on your computer, `http://localhost:3000/api/booking/google/callback`
6. Copy the **Client ID** and **Client secret**.

### 2. Add them to the site

```
GOOGLE_CLIENT_ID=…apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=…
BOOKING_SETUP_KEY=any-long-random-text-only-you-know
NEXT_PUBLIC_SITE_URL=https://YOUR-DOMAIN
```

Restart the site.

### 3. Connect the calendar

1. Open `https://YOUR-DOMAIN/api/booking/google/connect?key=YOUR-BOOKING_SETUP_KEY`
2. Sign in with the Google account whose calendar should take the bookings, and tick both permissions.
   Google may warn that the app isn't verified. That's expected for your own app: choose **Advanced → Go to … (unsafe)**.
3. The page shows a **refresh token**. Add it to the site and restart:

```
GOOGLE_REFRESH_TOKEN=1//…
```

That's it: `/book` now shows live free times.

- **Use a calendar other than the main one:** set `GOOGLE_CALENDAR_ID` to its ID
  (Google Calendar → the calendar's **Settings → Integrate calendar → Calendar ID**). The account you connected must be
  able to make changes to it.
- **Switch to a different Google account:** repeat step 3 while signed in as that account.
- **Disconnect:** remove the site's access at <https://myaccount.google.com/permissions>, or delete `GOOGLE_REFRESH_TOKEN`.
- Once connected, you can delete `BOOKING_SETUP_KEY` to switch the connect page off.

### 4. Set your hours

Free times are your **opening hours minus anything already in the calendar**. Edit `bookingSchedule` in
`lib/atelier.ts`:

- `openingHours`: the hours for each day of the week (an empty list means closed)
- `slotStepMinutes`: how often a slot can start (default every 30 minutes)
- `minNoticeHours`: the shortest notice you accept (default 12 hours)
- `bufferMinutes`: the gap kept around other events (default 15 minutes)
- `timeZone`: your time zone (default `Africa/Accra`); `BOOKING_TIMEZONE` overrides it

Each appointment type's length is `minutes` in `appointmentTypes` in the same file.

Every booking is checked against the calendar again just before it is saved, so two people can't take the same slot.

---

## Option 2: Calendly

1. In Calendly, create an event type for appointments (or one per type) and copy its link, for example
   `https://calendly.com/the-cultured-man/consultation`.
2. Add it to the site:

```
CALENDLY_URL=https://calendly.com/the-cultured-man/consultation
# optional: a different event for one appointment type
CALENDLY_URL_WEDDING=https://calendly.com/the-cultured-man/wedding-party
CALENDLY_URL_FITTING=…
CALENDLY_URL_ACCESSORIES=…
CALENDLY_URL_CONSULTATION=…
```

- If the visitor chose a look, it is passed to Calendly as the answer to your event's **first custom question**.
  Add one (for example "Anything we should know?") to receive it.
- The booking form shows "Booked" as soon as Calendly confirms the booking.
- Brand colours in the embed only apply on paid Calendly plans; otherwise Calendly's own colours show.

---

## Option 3: Google Calendar booking page (no setup in Google Cloud)

1. In Google Calendar, create an **appointment schedule** (Create → Appointment schedule).
2. Open it, click **Share**, and copy the **booking page link**. For the cleanest embed, choose **Website embed**
   and copy the address inside `src="…"`.
3. Add it to the site:

```
GOOGLE_BOOKING_PAGE_URL=https://calendar.google.com/calendar/appointments/schedules/…
# optional, per type: GOOGLE_BOOKING_PAGE_URL_WEDDING=…
```

Google doesn't tell the site when a booking is made, so the form's summary doesn't change to "Booked". Google
emails the client a confirmation.

---

## All settings

| Variable | Used by | Meaning |
| --- | --- | --- |
| `BOOKING_PROVIDER` | all | Force `google`, `calendly`, `google-page` or `email` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google | From Google Cloud (step 1) |
| `GOOGLE_REFRESH_TOKEN` | Google | From the connect page (step 3) |
| `GOOGLE_CALENDAR_ID` | Google | Calendar to use (default: the account's main calendar) |
| `BOOKING_SETUP_KEY` | Google | Unlocks `/api/booking/google/connect` (at least 12 characters) |
| `BOOKING_TIMEZONE` | Google | Overrides `bookingSchedule.timeZone` |
| `CALENDLY_URL`, `CALENDLY_URL_<TYPE>` | Calendly | Scheduling links |
| `GOOGLE_BOOKING_PAGE_URL`, `GOOGLE_BOOKING_PAGE_URL_<TYPE>` | Google booking page | Booking page links |
| `NEXT_PUBLIC_SITE_URL` | all | The live address, e.g. `https://theculturedman.com` |

`<TYPE>` is `CONSULTATION`, `FITTING`, `WEDDING` or `ACCESSORIES`.

Keep `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN` and `BOOKING_SETUP_KEY` secret: set them in your host's
environment settings, never in the code.
