/**
 * Crop an airport locator to a local view, sized in kilometres rather than
 * raw map units, so a tight cluster is not shown at continent scale.
 */
import type { TravelHubMapOutline } from "@/lib/travel-hub-maps"

export const EARTH_KM_PER_DEG = 111.32
/** Tightest crop: still wide enough that nearby pins and labels can sit apart. */
export const LOCATOR_MIN_VIEW_KM = 300
/** Usual cap when every airport is close to the circuit. */
export const LOCATOR_MAX_VIEW_KM = 500
const VIEW_ASPECT = 16 / 10

export type LocatorCropView = {
  x: number
  y: number
  w: number
  h: number
}

export type LocatorCropPoint = {
  x: number
  y: number
  latitude?: number
}

function mapScale(map: TravelHubMapOutline) {
  const [west, east, south, north] = map.bbox
  return {
    west,
    east,
    south,
    north,
    kx: map.w / (east - west),
    ky: map.h / (north - south)
  }
}

/** Unproject a map y into latitude (equirectangular). */
export function latitudeAtY(map: TravelHubMapOutline, y: number): number {
  const { south, north, ky } = mapScale(map)
  return north - y / ky
}

export function kmPerMapUnitX(
  map: TravelHubMapOutline,
  latitude: number
): number {
  const { kx } = mapScale(map)
  const kmPerDeg =
    EARTH_KM_PER_DEG * Math.max(0.2, Math.cos((latitude * Math.PI) / 180))
  return kmPerDeg / kx
}

export function kmPerMapUnitY(map: TravelHubMapOutline): number {
  const { ky } = mapScale(map)
  return EARTH_KM_PER_DEG / ky
}

/** East–west width of a cropped view, in kilometres, at mid-latitude. */
export function locatorViewWidthKm(
  map: TravelHubMapOutline,
  view: LocatorCropView,
  latitude: number
): number {
  return view.w * kmPerMapUnitX(map, latitude)
}

/**
 * Target width in kilometres: about 2.5× the farthest airport, clamped to
 * 300–500 km so a cluster under 100 km is never shown at continent scale.
 */
export function targetLocatorViewKm(
  farthestAirportKm: number | null | undefined
): number {
  const farthest =
    farthestAirportKm != null &&
    Number.isFinite(farthestAirportKm) &&
    farthestAirportKm > 0
      ? farthestAirportKm
      : 80
  return Math.min(
    LOCATOR_MAX_VIEW_KM,
    Math.max(LOCATOR_MIN_VIEW_KM, farthest * 2.5)
  )
}

function midLatitude(
  map: TravelHubMapOutline,
  points: readonly LocatorCropPoint[]
): number {
  const lats = points
    .map(point => point.latitude)
    .filter((lat): lat is number => lat != null && Number.isFinite(lat))
  if (lats.length > 0) {
    return lats.reduce((sum, lat) => sum + lat, 0) / lats.length
  }
  const midY =
    points.reduce((sum, point) => sum + point.y, 0) / Math.max(points.length, 1)
  return latitudeAtY(map, midY)
}

/**
 * Crop around the plotted pins so the view is about 300–500 km across,
 * unless the pins themselves span more than that.
 */
export function cropLocatorView(
  map: TravelHubMapOutline,
  points: readonly LocatorCropPoint[],
  options: { farthestAirportKm?: number | null } = {}
): LocatorCropView {
  if (points.length === 0) {
    return { x: 0, y: 0, w: map.w, h: map.h }
  }

  const xs = points.map(point => point.x)
  const ys = points.map(point => point.y)
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)
  const midX = (minX + maxX) / 2
  const midY = (minY + maxY) / 2
  const midLat = midLatitude(map, points)

  const unitX = kmPerMapUnitX(map, midLat)
  const unitY = kmPerMapUnitY(map)
  const targetKm = targetLocatorViewKm(options.farthestAirportKm)

  // A little margin so pins and labels are not on the frame edge.
  const padKm = 40
  const contentWkm = Math.max(maxX - minX, 0) * unitX + padKm * 2
  const contentHkm = Math.max(maxY - minY, 0) * unitY + padKm * 2

  let viewWkm = Math.max(targetKm, contentWkm)
  let viewHkm = viewWkm / VIEW_ASPECT
  if (viewHkm < contentHkm) {
    viewHkm = contentHkm
    viewWkm = viewHkm * VIEW_ASPECT
  }

  let w = viewWkm / unitX
  let h = viewHkm / unitY

  // Never larger than the map itself.
  w = Math.min(w, map.w)
  h = Math.min(h, map.h)

  const x = Math.min(Math.max(0, midX - w / 2), map.w - w)
  const y = Math.min(Math.max(0, midY - h / 2), map.h - h)
  return { x, y, w, h }
}
