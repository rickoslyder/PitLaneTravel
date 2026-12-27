import { KM_PER_MILE } from "@/lib/format-distance"

/** A stored weather dataset: "us" holds wind in mph, "metric" in km/h. */
export type WeatherUnitGroup = "us" | "metric"

/**
 * A stored wind speed in the unit the reader picked. It converts only when the
 * dataset's own unit differs, and otherwise shows the value as stored.
 */
export function formatWindSpeed(
  speed: string | number,
  dataset: WeatherUnitGroup,
  useMiles: boolean
): string {
  const unit = useMiles ? "mph" : "km/h"
  if ((dataset === "us") === useMiles) return `${speed} ${unit}`
  const factor = useMiles ? 1 / KM_PER_MILE : KM_PER_MILE
  return `${Math.round(Number(speed) * factor)} ${unit}`
}
