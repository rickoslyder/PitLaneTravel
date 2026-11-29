import europeMap from "@/data/travel-hub-maps/europe.json"
import worldMap from "@/data/travel-hub-maps/world.json"

export type TravelHubMapOutline = {
  w: number
  h: number
  d: string
  bbox: [number, number, number, number]
}

export const WORLD_MAP = worldMap as TravelHubMapOutline
export const EUROPE_MAP = europeMap as TravelHubMapOutline

export type MapPin = {
  slug: string
  x: number
  y: number
}

/** Equirectangular projection used to build the committed land outlines. */
export function projectOnMap(
  map: TravelHubMapOutline,
  longitude: number,
  latitude: number
): { x: number; y: number } | null {
  const [lon0, lon1, lat0, lat1] = map.bbox
  if (
    longitude < lon0 ||
    longitude > lon1 ||
    latitude < lat0 ||
    latitude > lat1
  ) {
    return null
  }
  const kx = map.w / (lon1 - lon0)
  return {
    x: (longitude - lon0) * kx,
    y: (lat1 - latitude) * kx
  }
}

export function pinsForCircuits(
  map: TravelHubMapOutline,
  circuits: readonly {
    slug: string
    longitude: number | null
    latitude: number | null
  }[]
): MapPin[] {
  const pins: MapPin[] = []
  for (const circuit of circuits) {
    if (circuit.longitude == null || circuit.latitude == null) continue
    const point = projectOnMap(map, circuit.longitude, circuit.latitude)
    if (!point) continue
    pins.push({ slug: circuit.slug, x: point.x, y: point.y })
  }
  return pins
}
