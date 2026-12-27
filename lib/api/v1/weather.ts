import { z } from "zod"
import { API_BASE_PATH } from "@/lib/api/v1/constants"
import type { EndpointDef } from "@/lib/api/v1/endpoint"
import { errors } from "@/lib/api/v1/errors"
import { recordProvenance } from "@/lib/api/v1/provenance"
import { findRace, slugParamsSchema, toRaceSummary } from "@/lib/api/v1/races"
import { raceWeatherDataSchema } from "@/lib/api/v1/schemas"
import { unavailableError } from "@/lib/api/v1/unavailable"
import { isoDateSchema, todayIso } from "@/lib/companion/dates"
import {
  getCompanionRaceWeather,
  type WeatherStore
} from "@/lib/companion/weather-fx"

const weatherQuerySchema = z
  .object({
    date: isoDateSchema
      .optional()
      .describe(
        "A day of the race weekend, YYYY-MM-DD. Defaults to the last day of the weekend."
      )
  })
  .strict()

export const getRaceWeather: EndpointDef<
  typeof slugParamsSchema,
  typeof weatherQuerySchema,
  typeof raceWeatherDataSchema
> = {
  operationId: "getRaceWeather",
  path: `${API_BASE_PATH}/races/{slug}/weather`,
  summary: "Weather outlook for a race",
  description:
    "A forecast, labelled with its fetch time, when the day is at most 14 days away and a usable forecast is stored. Otherwise long-run climate normals, labelled as not a forecast. Temperatures are in Celsius and precipitation in millimeters.",
  tags: ["Race companion"],
  pathParams: slugParamsSchema,
  query: weatherQuerySchema,
  data: raceWeatherDataSchema,
  example: { params: { slug: "bahrain-grand-prix-2027-f1-2027" }, query: {} },
  errors: ["race_not_found", "feed_unavailable"],
  async run({ params, query, now, deps }) {
    const entry = findRace(params.slug)
    const { date } = query
    if (date !== undefined && (date < entry.start || date > entry.end)) {
      throw errors.invalidParameters([
        {
          parameter: "date",
          message: `Choose a day from ${entry.start} to ${entry.end}.`
        }
      ])
    }
    const forDate = date ?? entry.end

    // The reader only asks for rows inside its forecast window, so the
    // database is not touched for races further out.
    const store: WeatherStore = {
      async readForecastRows({ from, to }) {
        const raceId = await deps.lookupRaceId(entry.race_slug)
        if (!raceId) return []
        const stored = await deps.getWeatherStore()
        return stored.readForecastRows({ raceId, from, to })
      }
    }
    const weather = await getCompanionRaceWeather({
      circuitSlug: entry.circuit_slug,
      raceDate: forDate,
      raceId: entry.race_slug,
      now,
      store
    })
    if (weather.kind === "unavailable") throw unavailableError(weather.error)

    return {
      data: {
        race: toRaceSummary(entry),
        for_date: forDate,
        date_basis: date === undefined ? "weekend_end" : "requested",
        weather
      },
      provenance:
        weather.kind === "forecast"
          ? {
              kind: "live_feed",
              provider: weather.source,
              source_url: weather.source_url,
              fetched_at: weather.fetched_at,
              as_of: weather.as_of,
              age_hours: weather.age_hours,
              stale: weather.stale,
              stale_after_hours: weather.stale_after_hours
            }
          : recordProvenance(
              [
                {
                  label: `climate ${weather.circuit_slug}`,
                  sources: weather.sources,
                  verified_at: weather.verified_at,
                  review_by: weather.review_by
                }
              ],
              todayIso(now)
            )
    }
  }
}
