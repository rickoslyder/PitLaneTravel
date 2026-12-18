import type { StayWindow } from "@/lib/stay-window"

const AIRPORT_CODE = /^[A-Z]{3}$/

/**
 * A plain flight search for the nearest airport on the days to plan for. It
 * opens a public search page with the airport and dates filled in, carries no
 * partner or tracking parameters, and needs no sign-in.
 */
export function flightSearchUrl(input: {
  airportCode: string | null | undefined
  window: StayWindow | null
}): string | null {
  const code = input.airportCode?.trim().toUpperCase() ?? ""
  if (!AIRPORT_CODE.test(code) || !input.window) return null
  const { arrive, leave } = input.window
  const query = `Flights to ${code} on ${arrive} through ${leave}`
  return `https://www.google.com/travel/flights?q=${encodeURIComponent(query)}`
}
