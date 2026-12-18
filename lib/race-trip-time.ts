/**
 * Turns a start time a venue publishes in its own time zone into UK time.
 * Both zones are IANA names handed to Intl, so daylight saving is read for
 * the race day itself: the gap is 5 hours in some weeks and 6 in others.
 */

export interface ClockTime {
  hour: number
  minute: number
}

/** "6:00 PM Central Time" or "18:30" as hours and minutes, or null. */
export function parseClockTime(text: string): ClockTime | null {
  const twelve = /(\d{1,2}):(\d{2})\s*(a\.?m\.?|p\.?m\.?)/i.exec(text)
  if (twelve) {
    const hour = Number(twelve[1])
    const minute = Number(twelve[2])
    if (hour < 1 || hour > 12 || minute > 59) return null
    const pm = twelve[3].toLowerCase().startsWith("p")
    return { hour: (hour % 12) + (pm ? 12 : 0), minute }
  }
  const twentyFour = /\b([01]?\d|2[0-3]):([0-5]\d)\b/.exec(text)
  if (twentyFour) {
    return { hour: Number(twentyFour[1]), minute: Number(twentyFour[2]) }
  }
  return null
}

function zoneOffsetMinutes(instant: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  }).formatToParts(instant)
  const read = (type: string) =>
    Number(parts.find(part => part.type === type)?.value)
  const asUtc = Date.UTC(
    read("year"),
    read("month") - 1,
    read("day"),
    read("hour"),
    read("minute"),
    read("second")
  )
  return Math.round((asUtc - instant.getTime()) / 60000)
}

/** The instant at which a wall-clock time on `date` happens in `timeZone`. */
export function zonedInstant(
  date: string,
  time: ClockTime,
  timeZone: string
): Date {
  const [year, month, day] = date.split("-").map(Number)
  const wall = Date.UTC(year, month - 1, day, time.hour, time.minute)
  let instant = new Date(
    wall - zoneOffsetMinutes(new Date(wall), timeZone) * 60000
  )
  // One more pass settles a time that sits across a clock change.
  instant = new Date(wall - zoneOffsetMinutes(instant, timeZone) * 60000)
  return instant
}

export interface UkStartTime {
  /** "00:00", twenty-four hour clock as UK listings write it. */
  clock: string
  /** "Monday, June 7", month first. */
  day: string
  /** "BST" or "GMT". */
  zone: string
  /** Hours UK time is ahead of the venue on that day. */
  hoursAhead: number
  /** True when UK time falls on a later calendar day than the venue. */
  nextDay: boolean
}

/** UK time for a venue wall-clock time on a race day. */
export function ukStartTime(
  date: string,
  time: ClockTime,
  venueTimeZone: string
): UkStartTime {
  const instant = zonedInstant(date, time, venueTimeZone)
  const clock = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    hourCycle: "h23",
    hour: "2-digit",
    minute: "2-digit"
  }).format(instant)
  const day = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/London",
    weekday: "long",
    month: "long",
    day: "numeric"
  }).format(instant)
  const zone =
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      timeZoneName: "short"
    })
      .formatToParts(instant)
      .find(part => part.type === "timeZoneName")?.value ?? "UK time"
  const hoursAhead =
    (zoneOffsetMinutes(instant, "Europe/London") -
      zoneOffsetMinutes(instant, venueTimeZone)) /
    60
  const venueDay = new Intl.DateTimeFormat("en-CA", {
    timeZone: venueTimeZone
  }).format(instant)
  const ukDay = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/London"
  }).format(instant)
  return { clock, day, zone, hoursAhead, nextDay: ukDay > venueDay }
}
