/**
 * How the atelier works: the made-to-measure process and the appointments people can request.
 * Shared by the home page, look pages and the booking page.
 */

export const processSteps = [
  { title: "Consultation", text: "Meet us at the atelier, or start with our AI stylist. We talk occasion, lifestyle and the details you love." },
  { title: "Measurements", text: "A full set of measurements, with notes on your posture and preferences, so the pattern is yours alone." },
  { title: "Fabric & design", text: "Choose your cloth, lapels, linings and finishing touches, down to accessories infused with African artistry." },
  { title: "Fittings", text: "Your garment is refined over fittings until it sits exactly as it should." },
  { title: "Collection", text: "Collect a piece made for you, and come back to us whenever it needs care." },
]

export const appointmentTypes = [
  {
    id: "consultation",
    title: "First consultation",
    text: "Talk through the occasion, your style and the details you love, and have your measurements taken.",
    minutes: 60,
  },
  { id: "fitting", title: "Fitting", text: "For a piece we are already making for you.", minutes: 45 },
  { id: "wedding", title: "Wedding party", text: "For the groom and his party. Tell us how many of you in the notes.", minutes: 90 },
  { id: "accessories", title: "Accessories", text: "Neckties, bow ties, cufflinks and socks with African artistry.", minutes: 30 },
] as const

export type AppointmentType = (typeof appointmentTypes)[number]["id"]
export const getAppointmentType = (id: string) => appointmentTypes.find((t) => t.id === id)

/** Used when bookings go by email: a preferred time of day rather than a slot. */
export const timeWindows = ["Morning", "Afternoon", "Any time"] as const
export type TimeWindow = (typeof timeWindows)[number]

/** How many days ahead the booking calendar offers. */
export const BOOKING_DAYS_AHEAD = 28

/**
 * When appointments can be booked, used when a Google Calendar is connected (see docs/booking.md).
 * Free slots are these opening hours minus anything already in the calendar.
 * PLACEHOLDER HOURS: set them to the atelier's real hours.
 */
export const bookingSchedule = {
  /** IANA time zone of the atelier; slots are shown in it. BOOKING_TIMEZONE overrides it. */
  timeZone: "Africa/Accra",
  /** 0 = Sunday … 6 = Saturday; each day is a list of [open, close] ranges, empty when closed */
  openingHours: {
    0: [],
    1: [["09:00", "17:00"]],
    2: [["09:00", "17:00"]],
    3: [["09:00", "17:00"]],
    4: [["09:00", "17:00"]],
    5: [["09:00", "17:00"]],
    6: [["10:00", "15:00"]],
  } as Record<number, [string, string][]>,
  /** a new slot can start every … minutes */
  slotStepMinutes: 30,
  /** the earliest a slot can be booked, from now */
  minNoticeHours: 12,
  /** kept free before and after other events in the calendar */
  bufferMinutes: 15,
}
