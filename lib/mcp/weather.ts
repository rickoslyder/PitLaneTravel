import { daysBetween, todayIso } from "@/lib/companion/dates"
import { CompanionFailure } from "@/lib/companion/errors"
import { formatRainfall, formatTemperature } from "@/lib/companion/format"
import {
  CLIMATE_DISCLAIMER,
  getCircuitClimateProfile
} from "@/lib/companion/packing"
import {
  FORECAST_WINDOW_DAYS,
  getCompanionRaceWeather,
  type CompanionWeather,
  type WeatherStore
} from "@/lib/companion/weather-fx"
import type { McpToolContext } from "@/lib/mcp/context"
import {
  failureFromCompanion,
  type ProvenanceBuilder,
  type ToolFailure
} from "@/lib/mcp/results"

/** Weather for the tools: a labelled forecast, or normals that say so. */

export type WeatherView = {
  data: Record<string, unknown>
  text: string
}

const fahrenheit = (c: number) => Math.round((c * 9) / 5 + 32)
const inches = (mm: number) => Math.round((mm / 25.4) * 10) / 10

export function climateView(
  circuitSlug: string,
  month: number,
  provenance: ProvenanceBuilder,
  forecastUnavailableReason: string | null = null
): WeatherView | ToolFailure {
  let profile
  try {
    profile = getCircuitClimateProfile(circuitSlug, month)
  } catch (error) {
    if (error instanceof CompanionFailure) {
      return failureFromCompanion(error.companion)
    }
    throw error
  }
  const n = profile.normals
  const period = profile.reference_period.replace("-", "–")
  const label = `Typical ${profile.month_name} weather from ${period} historical normals at ${profile.station.name}. This is not a forecast.`
  provenance.addRecord(`${profile.month_name} climate normals`, profile)
  provenance.addNotice(CLIMATE_DISCLAIMER)
  if (profile.caveat) provenance.addNotice(profile.caveat)
  return {
    data: {
      kind: "historical_normals",
      is_forecast: false,
      label,
      month,
      month_name: profile.month_name,
      reference_period: profile.reference_period,
      basis: profile.basis,
      station: {
        name: profile.station.name,
        distance_km: profile.station.distance_km,
        elevation_m: profile.station.elevation_m
      },
      caveat: profile.caveat,
      forecast_unavailable_reason: forecastUnavailableReason,
      normals: {
        mean_max_c: n.mean_max_c,
        mean_max_f: fahrenheit(n.mean_max_c),
        mean_min_c: n.mean_min_c,
        mean_min_f: fahrenheit(n.mean_min_c),
        mean_c: n.mean_c,
        precipitation_mm: n.precipitation_mm,
        precipitation_inches: inches(n.precipitation_mm),
        rain_days_1mm: n.rain_days_1mm,
        rain_days_10mm: n.rain_days_10mm
      }
    },
    text: `${label}\nAverage high ${formatTemperature(n.mean_max_c)}, average low ${formatTemperature(n.mean_min_c)}. Rain ${formatRainfall(n.precipitation_mm)} in the month, with about ${Math.round(n.rain_days_1mm)} days of 1 mm (0.04 inches) or more.`
  }
}

/** A store that has no rows, for a race with no database id. */
const NO_ROWS: WeatherStore = { readForecastRows: async () => [] }

export async function raceWeatherView(
  race: { race_slug: string; circuit_slug: string; end: string },
  context: McpToolContext,
  provenance: ProvenanceBuilder,
  preread?: CompanionWeather
): Promise<WeatherView | ToolFailure> {
  let weather = preread
  if (!weather) {
    const raceId = await raceIdFor(race, context)
    weather = await getCompanionRaceWeather({
      circuitSlug: race.circuit_slug,
      raceDate: race.end,
      raceId: raceId ?? "",
      now: context.now,
      store: raceId ? context.weatherStore : NO_ROWS
    })
  }
  if (weather.kind === "unavailable") {
    return failureFromCompanion(weather.error)
  }
  if (weather.kind === "climatology") {
    const reason =
      weather.forecast_fallback_reason === "outside_forecast_window"
        ? null
        : weather.forecast_fallback_reason
    const view = climateView(
      race.circuit_slug,
      weather.month,
      provenance,
      reason
    )
    if (!("data" in view)) return view
    return view
  }
  provenance.addLiveFeed({
    feed: "weather",
    kind: "forecast",
    provider: weather.source,
    source_url: weather.source_url,
    fetched_at: weather.fetched_at,
    as_of: weather.as_of,
    stale: weather.stale,
    is_forecast: true
  })
  const days = weather.days.map(day => ({
    ...day,
    temp_max_f: fahrenheit(day.temp_max_c),
    temp_min_f: fahrenheit(day.temp_min_c),
    precip_inches: inches(day.precip_mm)
  }))
  return {
    data: {
      kind: "forecast",
      is_forecast: true,
      label: weather.label,
      fetched_at: weather.fetched_at,
      stale: weather.stale,
      days_until_race: weather.days_until_race,
      days
    },
    text: [
      weather.label,
      ...days.map(
        d =>
          `${d.date}: ${d.conditions}, high ${formatTemperature(d.temp_max_c)}, low ${formatTemperature(d.temp_min_c)}, rain ${formatRainfall(d.precip_mm)}`
      )
    ].join("\n")
  }
}

/**
 * The race's database id, read only inside the forecast window: outside it no
 * forecast is shown, so there is nothing to look up.
 */
export async function raceIdFor(
  race: { race_slug: string; end: string },
  context: McpToolContext
): Promise<string | null> {
  const days = daysBetween(todayIso(context.now), race.end)
  if (!context.resolveRaceId || days < 0 || days > FORECAST_WINDOW_DAYS) {
    return null
  }
  try {
    return await context.resolveRaceId(race.race_slug)
  } catch (error) {
    console.error("[mcp] race id lookup failed", error)
    return null
  }
}
