import { z } from "zod"
import type { RaceWeatherDay } from "@/lib/cron/race-weather-write"

/**
 * Boundary parsing for Visual Crossing timeline responses.
 *
 * The provider adds fields over time and returns `null` for values it cannot
 * supply (pressure, visibility, sometimes precipitation on distant days), so
 * this schema ignores unknown fields on purpose. The payloads this repo
 * returns to visitors are the strict ones, in `lib/companion/weather-fx.ts`.
 *
 * A day missing a value the `race_weather` table requires is skipped and
 * counted, rather than stored with an invented zero or allowed to fail the
 * whole race.
 */

export const VISUAL_CROSSING_TIMELINE_URL =
  "https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline"

export const VISUAL_CROSSING_FETCH_TIMEOUT_MS = 15_000

const optionalNumber = z.number().finite().nullable().optional()

const dayCandidateSchema = z.object({
  datetime: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  tempmax: z.number().finite(),
  tempmin: z.number().finite(),
  temp: z.number().finite(),
  feelslike: z.number().finite(),
  humidity: z.number().finite(),
  precip: z.number().finite(),
  precipprob: z.number().finite(),
  windspeed: z.number().finite(),
  sunrise: z.string().min(1),
  sunset: z.string().min(1),
  conditions: z.string().min(1),
  icon: z.string().min(1),
  dew: optionalNumber,
  winddir: optionalNumber,
  pressure: optionalNumber,
  cloudcover: optionalNumber,
  visibility: optionalNumber,
  uvindex: optionalNumber
})

const timelineSchema = z.object({ days: z.array(z.unknown()).min(1) })

export type ParsedTimeline = {
  days: RaceWeatherDay[]
  /** Days dropped because a required value was missing or not a number. */
  skippedDays: number
}

/** Returns null when the response is not a timeline or has no usable day. */
export function parseVisualCrossingTimeline(
  data: unknown
): ParsedTimeline | null {
  const timeline = timelineSchema.safeParse(data)
  if (!timeline.success) return null

  const days: RaceWeatherDay[] = []
  let skippedDays = 0
  for (const candidate of timeline.data.days) {
    const day = dayCandidateSchema.safeParse(candidate)
    if (day.success) days.push(day.data)
    else skippedDays += 1
  }
  return days.length > 0 ? { days, skippedDays } : null
}
