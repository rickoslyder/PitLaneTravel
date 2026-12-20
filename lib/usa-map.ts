import usaMap from "@/data/travel-hub-maps/usa.json"

export type UsaMapOutline = {
  w: number
  h: number
  /** Closed state outlines as one path. */
  d: string
  /** West, east, south and north bounds in degrees. */
  bbox: [number, number, number, number]
  /** Latitude the longitudes are squeezed at. */
  lat0: number
}

export const USA_MAP = usaMap as UsaMapOutline

/**
 * Pin position on the lower-48 outline. Matches scripts/generate-usa-map.ts:
 * longitudes are scaled by the cosine of the reference latitude. Returns null
 * for a point outside the outline's bounds.
 */
export function projectOnUsaMap(
  longitude: number,
  latitude: number,
  map: UsaMapOutline = USA_MAP
): { x: number; y: number } | null {
  const [west, east, south, north] = map.bbox
  if (
    longitude < west ||
    longitude > east ||
    latitude < south ||
    latitude > north
  ) {
    return null
  }
  const cosLat0 = Math.cos((map.lat0 * Math.PI) / 180)
  const scale = map.w / ((east - west) * cosLat0)
  return {
    x: (longitude - west) * cosLat0 * scale,
    y: (north - latitude) * scale
  }
}
