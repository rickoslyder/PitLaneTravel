/**
 * Regenerates data/travel-hub-maps/usa.json, the lower-48 state outlines drawn
 * under the venue pins on series hubs. Run by hand; neither the build nor CI
 * downloads anything.
 *
 * Download ne_50m_admin_1_states_provinces.geojson from version 5.1.2 of
 * https://github.com/nvkelso/natural-earth-vector (public domain) into a
 * directory outside the repository, then:
 *
 *   npx tsx scripts/generate-usa-map.ts <that directory>
 *
 * The projection is equirectangular with longitudes squeezed by the cosine of
 * 38 degrees north, so the lower 48 keep a familiar shape. `lib/usa-map.ts`
 * holds the matching pin projection; change both together.
 */
import { readFileSync, writeFileSync } from "node:fs"
import path from "node:path"

const BBOX = { west: -125.5, east: -66, south: 24, north: 49.8 }
const WIDTH = 1000
const LAT0 = 38
/** Douglas-Peucker tolerance in map units. */
const TOLERANCE = 0.45

type Position = [number, number]
type Geometry =
  | { type: "Polygon"; coordinates: Position[][] }
  | { type: "MultiPolygon"; coordinates: Position[][][] }

const COS_LAT0 = Math.cos((LAT0 * Math.PI) / 180)
/** Map units per degree of latitude. */
const SCALE = WIDTH / ((BBOX.east - BBOX.west) * COS_LAT0)
const project = ([lon, lat]: Position): Position => [
  (lon - BBOX.west) * COS_LAT0 * SCALE,
  (BBOX.north - lat) * SCALE
]

function simplify(points: Position[], tolerance: number): Position[] {
  if (points.length < 3) return points
  const [first, last] = [points[0], points[points.length - 1]]
  let index = 0
  let max = 0
  for (let i = 1; i < points.length - 1; i += 1) {
    const [x, y] = points[i]
    const dx = last[0] - first[0]
    const dy = last[1] - first[1]
    const length = Math.hypot(dx, dy) || 1e-9
    const distance = Math.abs(dy * x - dx * y + last[0] * first[1] - last[1] * first[0]) / length
    if (distance > max) {
      max = distance
      index = i
    }
  }
  if (max <= tolerance) return [first, last]
  return [
    ...simplify(points.slice(0, index + 1), tolerance).slice(0, -1),
    ...simplify(points.slice(index), tolerance)
  ]
}

/** Simplifies a closed ring by splitting it at the point farthest from its start. */
function simplifyRing(ring: Position[], tolerance: number): Position[] {
  let far = 0
  let best = 0
  ring.forEach((point, index) => {
    const distance = Math.hypot(point[0] - ring[0][0], point[1] - ring[0][1])
    if (distance > best) {
      best = distance
      far = index
    }
  })
  if (far === 0) return ring
  return [
    ...simplify(ring.slice(0, far + 1), tolerance).slice(0, -1),
    ...simplify([...ring.slice(far), ring[0]], tolerance)
  ]
}

function main() {
  const directory = process.argv[2]
  if (!directory) throw new Error("Pass the directory with the GeoJSON file")
  const collection = JSON.parse(
    readFileSync(path.join(directory, "ne_50m_admin_1_states_provinces.geojson"), "utf8")
  ) as {
    features: {
      properties: { admin: string; name: string }
      geometry: Geometry | null
    }[]
  }
  const parts: string[] = []
  for (const feature of collection.features) {
    if (feature.properties.admin !== "United States of America") continue
    if (["Alaska", "Hawaii"].includes(feature.properties.name)) continue
    if (!feature.geometry) continue
    const polygons =
      feature.geometry.type === "Polygon"
        ? [feature.geometry.coordinates]
        : feature.geometry.coordinates
    for (const polygon of polygons) {
      const ring = polygon[0]
      const inside = ring.some(
        ([lon, lat]) =>
          lon > BBOX.west && lon < BBOX.east && lat > BBOX.south && lat < BBOX.north
      )
      if (!inside) continue
      const projected = simplifyRing(ring.map(project), TOLERANCE)
      // Drop specks smaller than a pixel or two.
      const xs = projected.map(point => point[0])
      const ys = projected.map(point => point[1])
      if (Math.max(...xs) - Math.min(...xs) < 3 && Math.max(...ys) - Math.min(...ys) < 3) continue
      parts.push(
        `M${projected.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join("L")}Z`
      )
    }
  }
  const height = Math.round((BBOX.north - BBOX.south) * SCALE)
  writeFileSync(
    path.resolve(import.meta.dirname ?? __dirname, "../data/travel-hub-maps/usa.json"),
    `${JSON.stringify({
      w: WIDTH,
      h: height,
      d: parts.join(""),
      bbox: [BBOX.west, BBOX.east, BBOX.south, BBOX.north],
      lat0: LAT0
    })}\n`
  )
  console.log(`Wrote ${parts.length} outlines, ${WIDTH}x${height}`)
}

main()
