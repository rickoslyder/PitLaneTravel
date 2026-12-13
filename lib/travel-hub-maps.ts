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

export function separatePins<T extends { x: number; y: number }>(
  pins: readonly T[],
  minDist = 16,
  options: { maxOffset?: number } = {}
): T[] {
  const origin = pins.map(pin => ({ x: pin.x, y: pin.y }))
  const out = pins.map(pin => ({ ...pin }))
  const maxOffset = options.maxOffset
  const clamp = () => {
    if (maxOffset == null) return
    for (let i = 0; i < out.length; i += 1) {
      const dx = out[i].x - origin[i].x
      const dy = out[i].y - origin[i].y
      const dist = Math.hypot(dx, dy)
      if (dist <= maxOffset || dist === 0) continue
      out[i].x = origin[i].x + (dx / dist) * maxOffset
      out[i].y = origin[i].y + (dy / dist) * maxOffset
    }
  }
  for (let pass = 0; pass < 10; pass += 1) {
    for (let i = 0; i < out.length; i += 1) {
      for (let j = i + 1; j < out.length; j += 1) {
        const dx = out[j].x - out[i].x
        const dy = out[j].y - out[i].y
        const dist = Math.hypot(dx, dy) || 0.01
        if (dist >= minDist) continue
        const push = (minDist - dist) / 2
        const ux = dx / dist
        const uy = dy / dist
        out[i].x -= ux * push
        out[i].y -= uy * push
        out[j].x += ux * push
        out[j].y += uy * push
      }
    }
    clamp()
  }
  return out
}

/**
 * Closest two pin centres, in CSS pixels, drawn separately on the world map.
 * Wide enough for a 24 px target around each.
 */
export const WORLD_CLUSTER_PX = 24

export type PinCluster<T> = {
  /** Mean position of the members. */
  x: number
  y: number
  members: T[]
}

/**
 * Group pins until no two group centres are closer than `minDist`. The closest
 * pair merges first, so the result does not depend on input order beyond ties,
 * and every pin belongs to exactly one group.
 */
export function clusterPins<T extends { x: number; y: number }>(
  pins: readonly T[],
  minDist: number
): PinCluster<T>[] {
  const clusters: PinCluster<T>[] = pins.map(pin => ({
    x: pin.x,
    y: pin.y,
    members: [pin]
  }))
  for (;;) {
    let first = -1
    let second = -1
    let closest = minDist
    for (let i = 0; i < clusters.length; i += 1) {
      for (let j = i + 1; j < clusters.length; j += 1) {
        const gap = Math.hypot(
          clusters[j]!.x - clusters[i]!.x,
          clusters[j]!.y - clusters[i]!.y
        )
        if (gap >= closest) continue
        first = i
        second = j
        closest = gap
      }
    }
    if (first < 0) return clusters
    const [absorbed] = clusters.splice(second, 1)
    const members = [...clusters[first]!.members, ...absorbed!.members]
    clusters[first] = {
      x: members.reduce((sum, pin) => sum + pin.x, 0) / members.length,
      y: members.reduce((sum, pin) => sum + pin.y, 0) / members.length,
      members
    }
  }
}

/** True when at least two European circuits would overlap on the world map. */
export function europePinsOverlapOnWorld(
  circuits: readonly {
    longitude: number | null
    latitude: number | null
  }[],
  minDist = 16
): boolean {
  const european = circuits.filter(
    circuit =>
      circuit.longitude != null &&
      circuit.latitude != null &&
      projectOnMap(EUROPE_MAP, circuit.longitude, circuit.latitude) != null
  )
  const pins = european.flatMap(circuit => {
    if (circuit.longitude == null || circuit.latitude == null) return []
    const point = projectOnMap(WORLD_MAP, circuit.longitude, circuit.latitude)
    return point ? [point] : []
  })
  for (let i = 0; i < pins.length; i += 1) {
    for (let j = i + 1; j < pins.length; j += 1) {
      if (Math.hypot(pins[j].x - pins[i].x, pins[j].y - pins[i].y) < minDist) {
        return true
      }
    }
  }
  return false
}
