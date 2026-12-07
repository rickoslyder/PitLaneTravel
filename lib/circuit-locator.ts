/**
 * Geometry for the regional locator map. The window is a fixed fraction of
 * the world outline, centred on the pin and slid back inside the outline, so
 * the pin is always in view. Labels are HTML placed by percentage, never
 * text inside the cropped SVG viewport.
 */

import type { TravelHubMapOutline } from "@/lib/travel-hub-maps"

export const LOCATOR_VIEW_WIDTH = 200
const ASPECT = 16 / 9

export type LocatorGeometry = {
  view: { x: number; y: number; w: number; h: number }
  /** Pin position inside the window, as percentages. */
  pin: { left: number; top: number } | null
  /** Which side of the pin the label chip sits on. */
  labelSide: "left" | "right"
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export function locatorGeometry(
  map: Pick<TravelHubMapOutline, "w" | "h">,
  pin: { x: number; y: number } | null
): LocatorGeometry {
  if (!pin) {
    return {
      view: { x: 0, y: 0, w: map.w, h: map.h },
      pin: null,
      labelSide: "right"
    }
  }
  const w = Math.min(LOCATOR_VIEW_WIDTH, map.w)
  const h = Math.min(w / ASPECT, map.h)
  const x = clamp(pin.x - w / 2, 0, map.w - w)
  const y = clamp(pin.y - h / 2, 0, map.h - h)
  const left = clamp(((pin.x - x) / w) * 100, 0, 100)
  const top = clamp(((pin.y - y) / h) * 100, 0, 100)
  return {
    view: { x, y, w, h },
    pin: { left, top },
    labelSide: left > 55 ? "left" : "right"
  }
}

/** Country name from a "City, Region, Country" place line. */
export function countryFromPlace(
  place: string | null | undefined
): string | null {
  const parts = (place ?? "")
    .split(",")
    .map(part => part.trim())
    .filter(Boolean)
  return parts.length > 1 ? parts[parts.length - 1] : null
}

/**
 * The locator's next-race line, with the year written once: the dates carry
 * it, so it is taken out of the race title.
 */
export function nextRaceChipText(title: string, dates: string): string {
  let name = title
  for (const year of dates.match(/\b(?:19|20)\d{2}\b/g) ?? []) {
    name = name.replace(new RegExp(`\\b${year}\\b`, "g"), "")
  }
  name = name
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,:])/g, "$1")
    .replace(/^[\s,–-]+|[\s,–-]+$/g, "")
  return `Next race: ${name || title}, ${dates}`
}
