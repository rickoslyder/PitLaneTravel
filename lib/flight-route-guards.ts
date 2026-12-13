/*
<ai_context>
Input validation and rate limiting for the public flight lookup routes.

The limiter is in-memory, so each server instance counts separately and counts
reset on a cold start. It caps casual abuse of the supplier API from one address;
it is not a hard global quota. A shared store would be needed for that.
</ai_context>
*/

import { z } from "zod"
import rateLimit from "@/lib/rate-limit"

const WINDOW_MS = 60_000

export const FLIGHT_SEARCH_LIMIT_PER_MINUTE = 10
export const AIRPORT_SEARCH_LIMIT_PER_MINUTE = 60
export const SEAT_MAP_LIMIT_PER_MINUTE = 30

const flightSearchLimiter = rateLimit({
  interval: WINDOW_MS,
  uniqueTokenPerInterval: 2000
})
const airportSearchLimiter = rateLimit({
  interval: WINDOW_MS,
  uniqueTokenPerInterval: 2000
})
const seatMapLimiter = rateLimit({
  interval: WINDOW_MS,
  uniqueTokenPerInterval: 2000
})

/**
 * The caller's address as reported by the hosting proxy. Requests with no
 * forwarding header share one bucket, so they are limited together.
 */
export function clientIpFromRequest(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")
  const first = forwarded?.split(",")[0]?.trim()
  if (first) return first
  const real = request.headers.get("x-real-ip")?.trim()
  return real || "unknown"
}

async function allowed(
  limiter: ReturnType<typeof rateLimit>,
  limit: number,
  token: string
): Promise<boolean> {
  try {
    await limiter.check(limit, token)
    return true
  } catch {
    return false
  }
}

export function allowFlightSearch(request: Request): Promise<boolean> {
  return allowed(
    flightSearchLimiter,
    FLIGHT_SEARCH_LIMIT_PER_MINUTE,
    clientIpFromRequest(request)
  )
}

export function allowAirportSearch(request: Request): Promise<boolean> {
  return allowed(
    airportSearchLimiter,
    AIRPORT_SEARCH_LIMIT_PER_MINUTE,
    clientIpFromRequest(request)
  )
}

export function allowSeatMapLookup(userId: string): Promise<boolean> {
  return allowed(seatMapLimiter, SEAT_MAP_LIMIT_PER_MINUTE, userId)
}

const iataCode = z
  .string()
  .trim()
  .regex(/^[A-Za-z]{3}$/)
  .transform(code => code.toUpperCase())

const travelDate = z
  .string()
  .trim()
  .min(8)
  .max(40)
  .refine(value => !Number.isNaN(new Date(value).getTime()))

export const flightSearchSchema = z.object({
  origin: iataCode,
  destination: iataCode,
  departureDate: travelDate,
  returnDate: travelDate.nullish(),
  passengers: z.number().int().min(1).max(9)
})

export type FlightSearchInput = z.infer<typeof flightSearchSchema>

export const AIRPORT_QUERY_MIN_LENGTH = 2
export const AIRPORT_QUERY_MAX_LENGTH = 60

/** A trimmed airport search term, or null when it is too short or too long. */
export function normaliseAirportQuery(raw: string | null): string | null {
  const query = raw?.trim() ?? ""
  if (
    query.length < AIRPORT_QUERY_MIN_LENGTH ||
    query.length > AIRPORT_QUERY_MAX_LENGTH
  ) {
    return null
  }
  return query
}

const duffelId = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9_]{4,80}$/)

export const seatMapQuerySchema = z.object({
  offerId: duffelId,
  sliceId: duffelId
})

export const RATE_LIMITED_BODY = {
  error: "Too many requests. Please wait a minute and try again."
} as const
