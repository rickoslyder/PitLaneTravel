import worldMap from "@/data/travel-hub-maps/world.json"

export type TravelHubMapOutline = {
  w: number
  h: number
  d: string
  bbox: [number, number, number, number]
}

export const WORLD_MAP = worldMap as TravelHubMapOutline

/** Equirectangular projection used to build the committed land outline. */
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
