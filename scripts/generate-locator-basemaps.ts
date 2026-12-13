/**
 * Regenerate the airport locator basemaps in public/maps/locators/ and their
 * manifest from Natural Earth 10m data (public domain). This runs by hand;
 * neither the build nor CI downloads anything.
 *
 * Download these three files from
 * https://github.com/nvkelso/natural-earth-vector/tree/v5.1.2/geojson into one
 * directory outside the repository, then:
 *
 *   npx tsx scripts/generate-locator-basemaps.ts <that directory>
 *
 *   ne_10m_land.geojson
 *   ne_10m_lakes.geojson
 *   ne_10m_admin_0_boundary_lines_land.geojson
 *
 * Each file covers every crop its circuit's locator can show, with a margin.
 * Geometry is clipped to that rectangle, projected to kilometres around the
 * circuit and simplified there. Coordinates are written in units of 100 m.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import {
  LOCATOR_VARIANTS,
  layoutLocator,
  projectLocatorKm
} from "@/lib/locator-crop"
import { slugify } from "@/lib/series"
import { LOCATOR_CIRCUITS, locatorFixtures } from "./locator-fixtures"

/** Simplification tolerance in kilometres. */
const TOLERANCE_KM = 0.2
/** Islands and lakes smaller than this, in km², are under a pixel or two. */
const MIN_ISLAND_KM2 = 0.3
const MIN_LAKE_KM2 = 20
/** Spare coverage around the widest crop, as a share of its longer side. */
const MARGIN_SHARE = 0.12
/** Geometry runs this far past the coverage so clip edges are never seen. */
const BLEED_KM = 5

type Position = [number, number]
type Geometry =
  | { type: "Polygon"; coordinates: Position[][] }
  | { type: "MultiPolygon"; coordinates: Position[][][] }
  | { type: "LineString"; coordinates: Position[] }
  | { type: "MultiLineString"; coordinates: Position[][] }
type Line = { points: Position[]; bbox: [number, number, number, number] }
type Rect = { west: number; north: number; east: number; south: number }

/** Polygon rings or lines, each with its longitude and latitude bounds. */
function readLines(directory: string, file: string): Line[] {
  const collection = JSON.parse(
    readFileSync(path.join(directory, file), "utf8")
  ) as { features: { geometry: Geometry | null }[] }
  return collection.features.flatMap(({ geometry }) => {
    if (!geometry) return []
    const parts: Position[][] =
      geometry.type === "LineString"
        ? [geometry.coordinates]
        : geometry.type === "MultiPolygon"
          ? geometry.coordinates.flat()
          : geometry.coordinates
    return parts.map(points => {
      let [west, south, east, north] = [180, 90, -180, -90]
      for (const [longitude, latitude] of points) {
        west = Math.min(west, longitude)
        east = Math.max(east, longitude)
        south = Math.min(south, latitude)
        north = Math.max(north, latitude)
      }
      return { points, bbox: [west, south, east, north] }
    })
  })
}

/** Sutherland–Hodgman clip of a closed ring. */
function clipRing(ring: Position[], rect: Rect): Position[] {
  const edges: [(p: Position) => number][] = [
    [p => p[0] - rect.west],
    [p => rect.east - p[0]],
    [p => p[1] - rect.north],
    [p => rect.south - p[1]]
  ]
  let output = ring
  for (const [distance] of edges) {
    const input = output
    output = []
    for (let i = 0; i < input.length; i += 1) {
      const current = input[i]!
      const previous = input[(i + input.length - 1) % input.length]!
      const d1 = distance(previous)
      const d2 = distance(current)
      if (d1 >= 0 !== d2 >= 0) {
        const t = d1 / (d1 - d2)
        output.push([
          previous[0] + (current[0] - previous[0]) * t,
          previous[1] + (current[1] - previous[1]) * t
        ])
      }
      if (d2 >= 0) output.push(current)
    }
  }
  return output
}

/** Clip an open line, splitting it where it leaves the rectangle. */
function clipLine(line: Position[], rect: Rect): Position[][] {
  const parts: Position[][] = []
  let part: Position[] = []
  const finish = () => {
    if (part.length > 1) parts.push(part)
    part = []
  }
  for (let i = 1; i < line.length; i += 1) {
    const [x1, y1] = line[i - 1]!
    const [x2, y2] = line[i]!
    const dx = x2 - x1
    const dy = y2 - y1
    let enter = 0
    let leave = 1
    let outside = false
    for (const [p, q] of [
      [-dx, x1 - rect.west],
      [dx, rect.east - x1],
      [-dy, y1 - rect.north],
      [dy, rect.south - y1]
    ] as [number, number][]) {
      if (p === 0) outside ||= q < 0
      else if (p < 0) enter = Math.max(enter, q / p)
      else leave = Math.min(leave, q / p)
    }
    if (outside || enter > leave) {
      finish()
      continue
    }
    if (enter > 0) finish()
    if (part.length === 0) part.push([x1 + dx * enter, y1 + dy * enter])
    part.push([x1 + dx * leave, y1 + dy * leave])
    if (leave < 1) finish()
  }
  finish()
  return parts
}

/** Douglas–Peucker. */
function simplify(points: Position[], tolerance: number): Position[] {
  if (points.length < 3) return points
  const keep = new Uint8Array(points.length)
  keep[0] = 1
  keep[points.length - 1] = 1
  const stack: [number, number][] = [[0, points.length - 1]]
  while (stack.length > 0) {
    const [start, end] = stack.pop()!
    const [ax, ay] = points[start]!
    const [bx, by] = points[end]!
    const length = (bx - ax) ** 2 + (by - ay) ** 2
    let far = -1
    let farthest = tolerance
    for (let i = start + 1; i < end; i += 1) {
      const [px, py] = points[i]!
      const t = length
        ? Math.max(
            0,
            Math.min(
              1,
              ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / length
            )
          )
        : 0
      const distance = Math.hypot(
        px - ax - (bx - ax) * t,
        py - ay - (by - ay) * t
      )
      if (distance > farthest) {
        far = i
        farthest = distance
      }
    }
    if (far >= 0) {
      keep[far] = 1
      stack.push([start, far], [far, end])
    }
  }
  return points.filter((_, index) => keep[index])
}

/** A closed ring is simplified as two halves, so it cannot collapse. */
function simplifyRing(ring: Position[], tolerance: number): Position[] {
  if (ring.length < 5) return ring
  const [ax, ay] = ring[0]!
  let middle = 0
  let farthest = -1
  ring.forEach(([x, y], index) => {
    const distance = Math.hypot(x - ax, y - ay)
    if (distance > farthest) {
      middle = index
      farthest = distance
    }
  })
  const first = simplify(ring.slice(0, middle + 1), tolerance)
  const second = simplify([...ring.slice(middle), ring[0]!], tolerance)
  return [...first, ...second.slice(1, -1)]
}

function areaKm2(ring: Position[]): number {
  let twice = 0
  for (let i = 0; i < ring.length; i += 1) {
    const [x1, y1] = ring[i]!
    const [x2, y2] = ring[(i + 1) % ring.length]!
    twice += x1 * y2 - x2 * y1
  }
  return Math.abs(twice) / 2
}

function containsPoint(rings: Line[], [x, y]: Position): boolean {
  let inside = false
  for (const { points, bbox } of rings) {
    if (x < bbox[0] || x > bbox[2] || y < bbox[1] || y > bbox[3]) continue
    for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
      const [xi, yi] = points[i]!
      const [xj, yj] = points[j]!
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
        inside = !inside
      }
    }
  }
  return inside
}

/** Relative path data in units of 100 m. */
function pathData(points: Position[], closed: boolean): string {
  const units = points
    .map(([x, y]): Position => [Math.round(x * 10), Math.round(y * 10)])
    .filter(
      (point, index, all) =>
        index === 0 ||
        point[0] !== all[index - 1]![0] ||
        point[1] !== all[index - 1]![1]
    )
  if (units.length < (closed ? 3 : 2)) return ""
  const numbers = units
    .slice(1)
    .flatMap(([x, y], index) => [x - units[index]![0], y - units[index]![1]])
  const body = numbers
    .map((value, index) => (index && value >= 0 ? ` ${value}` : `${value}`))
    .join("")
  return `M${units[0]![0]} ${units[0]![1]}l${body}${closed ? "z" : ""}`
}

function main(): void {
  const directory = process.argv[2]
  if (!directory) {
    throw new Error("Pass the directory that holds the Natural Earth files.")
  }
  const land = readLines(directory, "ne_10m_land.geojson")
  const lakes = readLines(directory, "ne_10m_lakes.geojson")
  const borders = readLines(
    directory,
    "ne_10m_admin_0_boundary_lines_land.geojson"
  )
  const outputDirectory = path.join(process.cwd(), "public/maps/locators")
  mkdirSync(outputDirectory, { recursive: true })
  const fixtures = locatorFixtures()
  const manifest: string[] = []
  let total = 0
  let largest = 0

  for (const circuit of LOCATOR_CIRCUITS) {
    const views = fixtures
      .filter(entry => entry.circuitName === circuit.name)
      .flatMap(entry =>
        LOCATOR_VARIANTS.map(
          variant => layoutLocator(entry.input, variant).view
        )
      )
    if (views.length === 0) continue
    const west = Math.min(...views.map(view => view.x))
    const north = Math.min(...views.map(view => view.y))
    const east = Math.max(...views.map(view => view.x + view.w))
    const south = Math.max(...views.map(view => view.y + view.h))
    const margin = Math.max(east - west, south - north) * MARGIN_SHARE
    const coverage: Rect = {
      west: Math.floor(west - margin),
      north: Math.floor(north - margin),
      east: Math.ceil(east + margin),
      south: Math.ceil(south + margin)
    }
    const clip: Rect = {
      west: coverage.west - BLEED_KM,
      north: coverage.north - BLEED_KM,
      east: coverage.east + BLEED_KM,
      south: coverage.south + BLEED_KM
    }
    const origin = {
      latitude: circuit.latitude,
      longitude: circuit.longitude
    }
    const project = ([longitude, latitude]: Position): Position => {
      const point = projectLocatorKm(origin, longitude, latitude)
      return [point.x, point.y]
    }
    // The clip rectangle in degrees, to skip geometry far from the circuit.
    const unit = projectLocatorKm(
      origin,
      origin.longitude + 1,
      origin.latitude - 1
    )
    const near = ({ bbox }: Line) =>
      bbox[2] >= origin.longitude + clip.west / unit.x &&
      bbox[0] <= origin.longitude + clip.east / unit.x &&
      bbox[3] >= origin.latitude - clip.south / unit.y &&
      bbox[1] <= origin.latitude - clip.north / unit.y

    const ringPath = (line: Line, minimum: number) => {
      const ring = clipRing(line.points.slice(0, -1).map(project), clip)
      if (ring.length < 3 || areaKm2(ring) < minimum) return ""
      return pathData(simplifyRing(ring, TOLERANCE_KM), true)
    }
    const nearLand = land.filter(near)
    const landPath = [
      ...nearLand.map(line => ringPath(line, MIN_ISLAND_KM2)),
      // Lakes become holes under the even-odd rule. One the land layer has
      // already cut out is left alone.
      ...lakes
        .filter(near)
        .filter(line => containsPoint(nearLand, line.points[0]!))
        .map(line => ringPath(line, MIN_LAKE_KM2))
    ].join("")
    const borderPath = borders
      .filter(near)
      .flatMap(line => clipLine(line.points.map(project), clip))
      .map(part => pathData(simplify(part, TOLERANCE_KM), false))
      .join("")

    const slug = slugify(circuit.name)
    const viewBox = [
      coverage.west,
      coverage.north,
      coverage.east - coverage.west,
      coverage.south - coverage.north
    ]
      .map(value => value * 10)
      .join(" ")
    const shared = `vector-effect="non-scaling-stroke" stroke-linejoin="round"`
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">` +
      `<!-- Made with Natural Earth (public domain) -->` +
      `<path id="land" fill-rule="evenodd" ${shared} d="${landPath}"/>` +
      `<path id="borders" fill="none" ${shared} d="${borderPath}"/>` +
      `</svg>\n`
    writeFileSync(path.join(outputDirectory, `${slug}.svg`), svg)
    total += svg.length
    largest = Math.max(largest, svg.length)
    manifest.push(`  "${slug}": ${JSON.stringify({ ...origin, ...coverage })}`)
    console.log(`${slug} ${(svg.length / 1024).toFixed(1)} KB`)
  }

  writeFileSync(
    path.join(process.cwd(), "data/travel-hub-maps/locator-basemaps.json"),
    `{\n${manifest.sort().join(",\n")}\n}\n`
  )
  console.log(
    `${manifest.length} basemaps, ${(total / 1024).toFixed(0)} KB, largest ${(largest / 1024).toFixed(1)} KB`
  )
}

main()
