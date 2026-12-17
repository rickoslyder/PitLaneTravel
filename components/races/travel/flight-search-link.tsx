import { Plane } from "lucide-react"
import { formatRaceCalendarDate } from "@/lib/race-datetime"
import { flightSearchUrl } from "@/lib/flight-search-link"
import type { StayWindow } from "@/lib/stay-window"

const DAY = {
  weekday: "short",
  month: "short",
  day: "numeric"
} as const

/**
 * One black button that opens a flight search for the nearest airport on the
 * days in the plan strip. It is a link, so it works on the first render with
 * no form to fill in. It is not a buy button, so it is never red.
 */
export function FlightSearchLink({
  airportCode,
  window
}: {
  airportCode: string | null | undefined
  window: StayWindow | null
}) {
  const href = flightSearchUrl({ airportCode, window })
  if (!href || !window) return null
  const code = airportCode!.trim().toUpperCase()
  const days = `${formatRaceCalendarDate(`${window.arrive}T12:00:00Z`, DAY, "UTC")} to ${formatRaceCalendarDate(`${window.leave}T12:00:00Z`, DAY, "UTC")}`
  return (
    <div className="space-y-2" data-flight-search-link="">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="rg-btn rg-btn-ink"
      >
        <Plane aria-hidden="true" />
        Search flights to {code}
      </a>
      <p className="rg-disc">
        Opens Google Flights in a new tab for {days}. PitLane Travel
        doesn&apos;t sell flights or earn from this link.
      </p>
    </div>
  )
}
