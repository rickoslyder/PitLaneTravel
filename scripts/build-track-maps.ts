/**
 * Build the licensed track-map family.
 *
 * Reads the circuit catalogue from the seed calendars, fetches each outline
 * from OpenStreetMap (a circuit or raceway relation, otherwise highway=raceway
 * ways), projects and simplifies it, and writes:
 *   public/images/track-maps/<slug>.svg
 *   data/track-maps.ts
 *
 * Run: npx tsx scripts/build-track-maps.ts [--only=slug,slug]
 * The drawings use the brand copper. They are not official series graphics.
 *
 * Nothing on disk changes until every drawing has passed its checks. A circuit
 * whose fetch fails, or that yields no usable outline, keeps the drawing and
 * catalogue entry it already has. The command exits non-zero when a circuit
 * that must have a drawing does not get one in this run.
 */

import { createHash } from "node:crypto"
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync
} from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { pathToFileURL } from "node:url"
import { BRAND_COLORS } from "@/lib/brand-colors"
import { slugify } from "@/lib/series"
import {
  TRACK_MAPS,
  type TrackMapRecord,
  type TrackMapUse
} from "@/data/track-maps"

const ROOT = process.cwd()
const OUT_DIR = join(ROOT, "public/images/track-maps")
const DATA_FILE = join(ROOT, "data/track-maps.ts")
const CACHE = "/tmp/plt-track-maps"
const USER_AGENT = "PitLaneTravel/track-maps (layout research; ODbL)"

const VIEW_W = 1920
const VIEW_H = 1080
const PAD = 88
const STROKE = 20
const OSM_COPYRIGHT = "https://www.openstreetmap.org/copyright"
const ODBL = "https://opendatacommons.org/licenses/odbl/"

/** Circuits whose old pages showed an official map. Each one must get a file. */
export const REQUIRED_SLUGS = [
  "albert-park-circuit",
  "autodromo-enzo-e-dino-ferrari",
  "autodromo-hermanos-rodriguez",
  "autodromo-jose-carlos-pace",
  "autodromo-nazionale-monza",
  "bahrain-international-circuit",
  "baku-city-circuit",
  "circuit-de-barcelona-catalunya",
  "circuit-de-monaco",
  "circuit-de-spa-francorchamps",
  "circuit-gilles-villeneuve",
  "circuit-of-the-americas",
  "circuit-zandvoort",
  "hungaroring",
  "jeddah-corniche-circuit",
  "las-vegas-strip-circuit",
  "lusail-international-circuit",
  "marina-bay-street-circuit",
  "miami-international-autodrome",
  "red-bull-ring",
  "shanghai-international-circuit",
  "silverstone-circuit",
  "suzuka-international-racing-course",
  "yas-marina-circuit"
] as const

/** Designed seating maps. The track drawing is not their grandstand figure. */
const SEATING_SLUGS = new Set([
  "autodromo-nazionale-monza",
  "circuit-de-monaco",
  "silverstone-circuit",
  "yas-marina-circuit"
])

/**
 * Preferred OSM relations, in order. The first outline that passes the
 * length and closure checks is drawn.
 */
const RELATION_IDS: Record<string, readonly number[]> = {
  "adelaide-street-circuit": [3121459],
  "albert-park-circuit": [280443],
  "autodromo-enzo-e-dino-ferrari": [9291096],
  "autodromo-hermanos-rodriguez": [16251935, 10715575],
  "autodromo-internacional-ayrton-senna": [15921950],
  "autodromo-internacional-do-algarve": [7509968],
  "autodromo-internazionale-del-mugello": [8487163],
  "autodromo-jose-carlos-pace": [6781071],
  "autodromo-nazionale-monza": [284565],
  "bahrain-international-circuit": [11987743],
  "baku-city-circuit": [11266687],
  "brands-hatch": [7218462],
  "bugatti-circuit": [2725877],
  "circuit-de-barcelona-catalunya": [284540, 21420925],
  "circuit-de-monaco": [148194],
  "circuit-de-spa-francorchamps": [284560],
  "circuit-gilles-villeneuve": [284595],
  "circuit-of-the-americas": [6537729],
  "circuit-zandvoort": [13545573],
  "circuito-del-jarama": [21391190],
  hungaroring: [284557],
  "indianapolis-motor-speedway": [20573682],
  "indianapolis-motor-speedway-road-course": [20573734],
  "las-vegas-strip-circuit": [16696508],
  "lusail-international-circuit": [21297662],
  madring: [18813472],
  "marina-bay-street-circuit": [421263],
  "misano-world-circuit-marco-simoncelli": [8671383],
  "nashville-superspeedway": [20393904],
  "petronas-sepang-international-circuit": [284496],
  "red-bull-ring": [5309181],
  sachsenring: [2148312],
  "shanghai-international-circuit": [2094941],
  "silverstone-circuit": [51160],
  "streets-of-detroit": [17665938],
  "streets-of-st-petersburg": [8668325],
  "suzuka-international-racing-course": [284570],
  "world-wide-technology-raceway-gateway": [20448916],
  "yas-marina-circuit": [11378665]
}

/**
 * Preferred raceway ways, in order. Used for circuits whose racing line is a
 * single named `highway=raceway` way rather than a relation. Fetched directly
 * from the OSM API 0.6 so it does not depend on Overpass.
 */
const WAY_IDS: Record<string, readonly number[]> = {
  "kansas-speedway": [37552701]
}

const RADIUS: Record<string, number> = {
  "circuit-de-la-sarthe": 11000,
  "bugatti-circuit": 4500,
  "circuit-de-spa-francorchamps": 5500,
  "road-america": 5000,
  "silverstone-circuit": 3500,
  "phillip-island-grand-prix-circuit": 4000,
  "tt-circuit-assen": 4000,
  "fuji-speedway": 4500,
  "motorland-aragon": 4500,
  "autodromo-internacional-do-algarve": 4500,
  "mobility-resort-motegi": 4500,
  "pertamina-mandalika-international-circuit": 4000
}

type LatLon = { lat: number; lon: number }

export type CircuitJob = {
  slug: string
  name: string
  latitude: number
  longitude: number
  radius: number
  relationIds: readonly number[]
  wayIds: readonly number[]
}

type Outline = {
  points: LatLon[]
  start: LatLon | null
  sourceUrl: string
  lengthM: number
}

type OsmElement = {
  type: string
  id: number
  lat?: number
  lon?: number
  tags?: Record<string, string>
  nodes?: number[]
  geometry?: LatLon[]
  members?: {
    type: string
    ref: number
    role?: string
    geometry?: LatLon[]
  }[]
  center?: LatLon
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

function loadCircuits(): CircuitJob[] {
  const aliases = JSON.parse(
    readFileSync(join(ROOT, "data/seeds/circuit-aliases.json"), "utf8")
  ).aliases as Record<string, string>
  const bySlug = new Map<string, CircuitJob>()

  function add(
    name: string | undefined,
    latitude: number | undefined,
    longitude: number | undefined
  ) {
    if (!name) return
    const canonical = aliases[name] ?? name
    const slug = slugify(canonical)
    const prev = bySlug.get(slug)
    const lat =
      typeof latitude === "number" ? latitude : (prev?.latitude ?? Number.NaN)
    const lon =
      typeof longitude === "number"
        ? longitude
        : (prev?.longitude ?? Number.NaN)
    bySlug.set(slug, {
      slug,
      name: canonical,
      latitude: lat,
      longitude: lon,
      radius: RADIUS[slug] ?? 3200,
      relationIds: RELATION_IDS[slug] ?? [],
      wayIds: WAY_IDS[slug] ?? []
    })
  }

  const f1 = JSON.parse(
    readFileSync(join(ROOT, "data/seeds/f1-2026-calendar.json"), "utf8")
  ) as { races: { circuit: string; latitude?: number; longitude?: number }[] }
  for (const race of f1.races) add(race.circuit, race.latitude, race.longitude)

  const cancelled = JSON.parse(
    readFileSync(join(ROOT, "data/seeds/f1-2026-cancelled.json"), "utf8")
  ) as { races: { circuit: string }[] }
  for (const race of cancelled.races) add(race.circuit, undefined, undefined)

  const multi = JSON.parse(
    readFileSync(
      join(ROOT, "data/seeds/multi-series-2026-calendars.json"),
      "utf8"
    )
  ) as {
    series: Record<
      string,
      { rounds: { circuit: string; latitude?: number; longitude?: number }[] }
    >
  }
  for (const series of Object.values(multi.series)) {
    for (const race of series.rounds) {
      add(race.circuit, race.latitude, race.longitude)
    }
  }

  add("Bahrain International Circuit", 26.0325, 50.5106)
  add("Jeddah Corniche Circuit", 21.6319, 39.1044)
  add("Istanbul Park", 40.9517, 29.405)
  add("Adelaide Street Circuit", -34.9275, 138.617)
  add("Brands Hatch", 51.3569, 0.2631)
  add("Kansas Speedway", 39.116, -94.831)

  return [...bySlug.values()]
    .filter(
      job => Number.isFinite(job.latitude) && Number.isFinite(job.longitude)
    )
    .sort((a, b) => a.name.localeCompare(b.name, "en-GB"))
}

function metres(a: LatLon, b: LatLon): number {
  const radius = 6371000
  const dLat = ((b.lat - a.lat) * Math.PI) / 180
  const dLon = ((b.lon - a.lon) * Math.PI) / 180
  const lat1 = (a.lat * Math.PI) / 180
  const lat2 = (b.lat * Math.PI) / 180
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2
  return 2 * radius * Math.asin(Math.min(1, Math.sqrt(h)))
}

function pathLength(points: LatLon[]): number {
  let total = 0
  for (let i = 1; i < points.length; i++)
    total += metres(points[i - 1], points[i])
  return total
}

function keyOf(point: LatLon): string {
  return `${point.lat.toFixed(5)},${point.lon.toFixed(5)}`
}

function isPitName(name: string | undefined): boolean {
  if (!name) return false
  return /\bpit ?lane\b|\bpitlane\b|\bpaddock\b|\bgrid\b/i.test(name)
}

function isStartTag(tags: Record<string, string> | undefined): boolean {
  if (!tags) return false
  const raceway = tags.raceway ?? ""
  if (/^start\b/i.test(raceway) || /start\/finish/i.test(raceway)) return true
  if (tags.start_finish || tags["start:finish"]) return true
  return false
}

type Segment = { pts: LatLon[]; length: number }

function clusterKeys(
  segments: Segment[],
  tolerance: number
): (point: LatLon) => string {
  if (tolerance <= 0) return keyOf
  const ends: { key: string; point: LatLon }[] = []
  for (const segment of segments) {
    ends.push({ key: keyOf(segment.pts[0]), point: segment.pts[0] })
    ends.push({
      key: keyOf(segment.pts[segment.pts.length - 1]),
      point: segment.pts[segment.pts.length - 1]
    })
  }
  const parent = new Map<string, string>()
  const find = (key: string): string => {
    let root = key
    while (parent.get(root) !== root) root = parent.get(root)!
    return root
  }
  const union = (a: string, b: string) => {
    const left = find(a)
    const right = find(b)
    if (left !== right) parent.set(left, right)
  }
  for (const end of ends) parent.set(end.key, end.key)
  for (let i = 0; i < ends.length; i++) {
    for (let j = i + 1; j < ends.length; j++) {
      if (metres(ends[i].point, ends[j].point) <= tolerance) {
        union(ends[i].key, ends[j].key)
      }
    }
  }
  const roots = new Map(ends.map(end => [end.key, find(end.key)]))
  return point => roots.get(keyOf(point)) ?? keyOf(point)
}

function longestLoop(segments: Segment[], snapMetres = 0): LatLon[] | null {
  const usable = segments.filter(segment => segment.pts.length >= 2)
  if (!usable.length) return null
  const nodeKey = clusterKeys(usable, snapMetres)

  const adj = new Map<string, { seg: number; atStart: boolean }[]>()
  function push(key: string, seg: number, atStart: boolean) {
    const list = adj.get(key) ?? []
    list.push({ seg, atStart })
    adj.set(key, list)
  }
  usable.forEach((segment, index) => {
    push(nodeKey(segment.pts[0]), index, true)
    push(nodeKey(segment.pts[segment.pts.length - 1]), index, false)
  })

  let best: LatLon[] | null = null
  let bestLen = 0
  function consider(points: LatLon[]) {
    if (points.length < 4) return
    const gap = metres(points[0], points[points.length - 1])
    if (gap > 45) return
    const length = pathLength(points)
    if (length > bestLen) {
      bestLen = length
      best = points
    }
  }

  for (const segment of usable) consider(segment.pts)

  for (let start = 0; start < usable.length; start++) {
    const used = new Set<number>([start])
    const points = [...usable[start].pts]
    for (let guard = 0; guard < usable.length + 1; guard++) {
      const endKey = nodeKey(points[points.length - 1])
      if (
        endKey === nodeKey(points[0]) &&
        points.length > usable[start].pts.length
      ) {
        break
      }
      const options = (adj.get(endKey) ?? []).filter(
        option => !used.has(option.seg)
      )
      if (!options.length) break
      options.sort((a, b) => usable[b.seg].length - usable[a.seg].length)
      const pick = options[0]
      used.add(pick.seg)
      const next = usable[pick.seg].pts
      const sequence = pick.atStart ? next : [...next].reverse()
      points.push(...sequence.slice(1))
    }
    consider(points)
  }
  return best
}

function segmentsFromWays(elements: OsmElement[]): Segment[] {
  return elements
    .filter(
      element =>
        element.type === "way" &&
        element.geometry &&
        element.geometry.length >= 2
    )
    .filter(element => !isPitName(element.tags?.name))
    .map(element => {
      const pts = element.geometry!
      return { pts, length: pathLength(pts) }
    })
    .filter(segment => segment.length >= 0.5)
}

function segmentsFromRelation(
  relation: OsmElement,
  ways: Map<number, OsmElement>
): Segment[] {
  const seen = new Set<number>()
  const segments: Segment[] = []
  for (const member of relation.members ?? []) {
    if (member.type !== "way") continue
    if (/pit/i.test(member.role ?? "")) continue
    if (seen.has(member.ref)) continue
    seen.add(member.ref)
    const way = ways.get(member.ref)
    const geometry = member.geometry ?? way?.geometry
    let pts: LatLon[] | null = null
    if (geometry && geometry.length >= 2) {
      pts = geometry.map(point => ({ lat: point.lat, lon: point.lon }))
    } else if (way?.nodes) {
      pts = null
    }
    if (!pts && way?.nodes) {
      // Node coordinates are attached later by the caller when present.
      continue
    }
    if (!pts) continue
    if (member.role === "backward" || member.role === "reverse") pts.reverse()
    const name = way?.tags?.name
    if (isPitName(name)) continue
    const length = pathLength(pts)
    if (length < 0.5) continue
    segments.push({ pts, length })
  }
  return segments
}

function relationFromFull(elements: OsmElement[]): {
  segments: Segment[]
  starts: LatLon[]
  relation: OsmElement
} | null {
  const relation = elements.find(element => element.type === "relation")
  if (!relation) return null
  const nodes = new Map<number, OsmElement>()
  const ways = new Map<number, OsmElement>()
  for (const element of elements) {
    if (element.type === "node") nodes.set(element.id, element)
    if (element.type === "way") ways.set(element.id, element)
  }
  for (const way of ways.values()) {
    if (!way.geometry && way.nodes) {
      const geometry: LatLon[] = []
      for (const id of way.nodes) {
        const node = nodes.get(id)
        if (node?.lat != null && node.lon != null) {
          geometry.push({ lat: node.lat, lon: node.lon })
        }
      }
      way.geometry = geometry
    }
  }
  const segments = segmentsFromRelation(relation, ways)
  const starts = [...nodes.values()]
    .filter(
      node => isStartTag(node.tags) && node.lat != null && node.lon != null
    )
    .map(node => ({ lat: node.lat!, lon: node.lon! }))
  return { segments, starts, relation }
}

function assess(points: LatLon[]): {
  length: number
  closed: boolean
  diagonal: number
} {
  const length = pathLength(points)
  const closed = metres(points[0], points[points.length - 1]) <= 45
  let minLat = 90
  let maxLat = -90
  let minLon = 180
  let maxLon = -180
  for (const point of points) {
    minLat = Math.min(minLat, point.lat)
    maxLat = Math.max(maxLat, point.lat)
    minLon = Math.min(minLon, point.lon)
    maxLon = Math.max(maxLon, point.lon)
  }
  const diagonal = metres(
    { lat: minLat, lon: minLon },
    { lat: maxLat, lon: maxLon }
  )
  return { length, closed, diagonal }
}

function acceptable(points: LatLon[]): boolean {
  const { length, closed, diagonal } = assess(points)
  return closed && length >= 1100 && length <= 26000 && diagonal >= 350
}

function nearestStart(points: LatLon[], starts: LatLon[]): LatLon | null {
  let best: LatLon | null = null
  let bestD = 80
  for (const start of starts) {
    for (const point of points) {
      const distance = metres(start, point)
      if (distance < bestD) {
        bestD = distance
        best = start
      }
    }
  }
  return best
}

/** Relation members are already in racing order. */
function chainOrdered(segments: Segment[]): LatLon[] | null {
  if (!segments.length) return null
  const points = [...segments[0].pts]
  for (let index = 1; index < segments.length; index++) {
    const part = segments[index].pts
    const end = points[points.length - 1]
    const toStart = metres(end, part[0])
    const toEnd = metres(end, part[part.length - 1])
    const sequence = toEnd < toStart ? [...part].reverse() : part
    if (Math.min(toStart, toEnd) > 40) return null
    points.push(...sequence.slice(1))
  }
  return points
}

function outlineFromSegments(
  segments: Segment[],
  starts: LatLon[],
  sourceUrl: string
): Outline | null {
  const ordered = chainOrdered(segments)
  const strict = longestLoop(segments)
  const loose = longestLoop(segments, 3)
  const loop =
    (ordered && acceptable(ordered) ? ordered : null) ??
    (strict && acceptable(strict) ? strict : null) ??
    (loose && acceptable(loose) ? loose : null)
  if (!loop) return null
  return {
    points: loop,
    start: nearestStart(loop, starts),
    sourceUrl,
    lengthM: pathLength(loop)
  }
}

async function cached(
  key: string,
  load: () => Promise<string>
): Promise<string> {
  mkdirSync(CACHE, { recursive: true })
  const file = join(CACHE, key.replace(/[^a-z0-9._-]+/gi, "_").slice(0, 180))
  try {
    return readFileSync(file, "utf8")
  } catch {
    const body = await load()
    writeFileSync(file, body)
    return body
  }
}

async function fetchJson(url: string, init?: RequestInit): Promise<unknown> {
  const key = createHash("sha256")
    .update(url)
    .update("\n")
    .update(String(init?.body ?? ""))
    .digest("hex")
  const text = await cached(key, async () => {
    let last = ""
    for (let attempt = 0; attempt < 5; attempt++) {
      const response = await fetch(url, {
        ...init,
        signal: AbortSignal.timeout(70_000),
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "application/json",
          ...(init?.headers ?? {})
        }
      })
      if (response.ok) {
        const body = await response.text()
        if (!body.trim().startsWith("{")) {
          throw new Error(`not json ${response.status} ${url}`)
        }
        return body
      }
      last = `${response.status}`
      if (response.status !== 429 && response.status < 500) {
        throw new Error(`${response.status} ${url}`)
      }
      await sleep(1500 * (attempt + 1))
    }
    throw new Error(`${last} ${url}`)
  })
  return JSON.parse(text) as unknown
}

async function fetchRelation(id: number): Promise<Outline | null> {
  const url = `https://www.openstreetmap.org/api/0.6/relation/${id}/full.json`
  const payload = (await fetchJson(url)) as { elements?: OsmElement[] }
  const parsed = relationFromFull(payload.elements ?? [])
  if (!parsed) return null
  await sleep(250)
  return outlineFromSegments(
    parsed.segments,
    parsed.starts,
    `https://www.openstreetmap.org/relation/${id}`
  )
}

/** A single named raceway way, drawn as one racing line. */
async function fetchWay(id: number): Promise<Outline | null> {
  const url = `https://www.openstreetmap.org/api/0.6/way/${id}/full.json`
  const payload = (await fetchJson(url)) as { elements?: OsmElement[] }
  const elements = payload.elements ?? []
  const way = elements.find(element => element.type === "way" && element.id === id)
  if (!way?.nodes) return null
  const nodes = new Map<number, OsmElement>()
  for (const element of elements) {
    if (element.type === "node") nodes.set(element.id, element)
  }
  const geometry: LatLon[] = []
  for (const nodeId of way.nodes) {
    const node = nodes.get(nodeId)
    if (node?.lat != null && node.lon != null) {
      geometry.push({ lat: node.lat, lon: node.lon })
    }
  }
  if (geometry.length < 4) return null
  const segment = { pts: geometry, length: pathLength(geometry) }
  await sleep(250)
  return outlineFromSegments(
    [segment],
    [],
    `https://www.openstreetmap.org/way/${id}`
  )
}

async function fetchOverpass(job: CircuitJob): Promise<Outline | null> {
  const radius = job.radius
  const query = `[out:json][timeout:55];
(
  relation["type"="circuit"](around:${radius},${job.latitude},${job.longitude});
  relation["route"="raceway"](around:${radius},${job.latitude},${job.longitude});
  way["highway"="raceway"](around:${radius},${job.latitude},${job.longitude});
  node["raceway"~"start",i](around:${radius},${job.latitude},${job.longitude});
);
out geom;`
  const payload = (await fetchJson("https://overpass-api.de/api/interpreter", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `data=${encodeURIComponent(query)}`
  })) as { elements?: OsmElement[] }
  const elements = payload.elements ?? []
  const starts = elements
    .filter(element => element.type === "node" && isStartTag(element.tags))
    .filter(element => element.lat != null && element.lon != null)
    .map(element => ({ lat: element.lat!, lon: element.lon! }))

  const relations = elements.filter(
    element =>
      element.type === "relation" &&
      (element.tags?.type === "circuit" || element.tags?.route === "raceway")
  )
  const ranked = relations
    .map(relation => {
      const center = relationCenter(relation)
      return {
        relation,
        distance: center
          ? metres(center, { lat: job.latitude, lon: job.longitude })
          : 99_000,
        score: nameScore(job.name, relation.tags?.name ?? "")
      }
    })
    .filter(item => item.distance < radius)
    .sort((a, b) => b.score - a.score || a.distance - b.distance)

  for (const item of ranked.slice(0, 3)) {
    const ways = new Map<number, OsmElement>()
    const outline = outlineFromSegments(
      segmentsFromRelation(item.relation, ways),
      starts,
      `https://www.openstreetmap.org/relation/${item.relation.id}`
    )
    if (outline) return outline
  }

  return outlineFromSegments(
    segmentsFromWays(elements),
    starts,
    `https://www.openstreetmap.org/#map=16/${job.latitude}/${job.longitude}`
  )
}

function relationCenter(relation: OsmElement): LatLon | null {
  const points: LatLon[] = []
  for (const member of relation.members ?? []) {
    for (const point of member.geometry ?? []) points.push(point)
  }
  if (!points.length && relation.center) return relation.center
  if (!points.length) return null
  const lat = points.reduce((sum, point) => sum + point.lat, 0) / points.length
  const lon = points.reduce((sum, point) => sum + point.lon, 0) / points.length
  return { lat, lon }
}

function nameScore(circuit: string, relation: string): number {
  const stop = new Set([
    "circuit",
    "international",
    "street",
    "the",
    "grand",
    "prix",
    "autodromo",
    "autodrome",
    "raceway",
    "motor",
    "speedway"
  ])
  const tokens = (value: string) =>
    new Set(
      slugify(value)
        .split("-")
        .filter(token => token.length > 2 && !stop.has(token))
    )
  const left = tokens(circuit)
  const right = tokens(relation)
  if (!left.size || !right.size) return 0
  let shared = 0
  for (const token of left) if (right.has(token)) shared++
  return shared / Math.max(left.size, right.size)
}

function project(points: LatLon[], origin: LatLon): { x: number; y: number }[] {
  const cos = Math.cos((origin.lat * Math.PI) / 180)
  return points.map(point => ({
    x: (point.lon - origin.lon) * cos * 111_320,
    y: (point.lat - origin.lat) * 110_540
  }))
}

/**
 * A closed ring starts and ends on the same point, so Douglas-Peucker would
 * see a zero-length chord and drop the whole outline. Split the ring first.
 */
function simplifyRing(
  points: { x: number; y: number }[],
  tolerance: number
): { x: number; y: number }[] {
  if (points.length < 4) return points
  const closed =
    Math.hypot(
      points[0].x - points[points.length - 1].x,
      points[0].y - points[points.length - 1].y
    ) < 2
  const open = closed ? points.slice(0, -1) : points
  if (!closed || open.length < 4) return simplify(open, tolerance)
  let far = 1
  let max = 0
  for (let index = 1; index < open.length; index++) {
    const distance = Math.hypot(
      open[index].x - open[0].x,
      open[index].y - open[0].y
    )
    if (distance > max) {
      max = distance
      far = index
    }
  }
  const first = simplify(open.slice(0, far + 1), tolerance)
  const second = simplify([...open.slice(far), open[0]], tolerance)
  return [...first, ...second.slice(1)]
}

function simplify(points: { x: number; y: number }[], tolerance: number) {
  if (points.length < 3) return points
  const keep = new Array<boolean>(points.length).fill(false)
  keep[0] = true
  keep[points.length - 1] = true
  const stack: [number, number][] = [[0, points.length - 1]]
  while (stack.length) {
    const [start, end] = stack.pop()!
    let farthest = -1
    let max = 0
    const a = points[start]
    const b = points[end]
    const dx = b.x - a.x
    const dy = b.y - a.y
    const denom = Math.hypot(dx, dy) || 1
    for (let i = start + 1; i < end; i++) {
      const point = points[i]
      const distance =
        Math.abs(dy * point.x - dx * point.y + b.x * a.y - b.y * a.x) / denom
      if (distance > max) {
        max = distance
        farthest = i
      }
    }
    if (farthest >= 0 && max > tolerance) {
      keep[farthest] = true
      stack.push([start, farthest], [farthest, end])
    }
  }
  return points.filter((_, index) => keep[index])
}

export function renderSvg(name: string, outline: Outline): string {
  const origin = {
    lat:
      outline.points.reduce((sum, point) => sum + point.lat, 0) /
      outline.points.length,
    lon:
      outline.points.reduce((sum, point) => sum + point.lon, 0) /
      outline.points.length
  }
  const projected = project(outline.points, origin)
  let drawn = simplifyRing(projected, 10)
  if (drawn.length > 420) drawn = simplifyRing(projected, 18)
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const point of drawn) {
    minX = Math.min(minX, point.x)
    minY = Math.min(minY, point.y)
    maxX = Math.max(maxX, point.x)
    maxY = Math.max(maxY, point.y)
  }
  const spanX = Math.max(maxX - minX, 1)
  const spanY = Math.max(maxY - minY, 1)
  const scale = Math.min((VIEW_W - PAD * 2) / spanX, (VIEW_H - PAD * 2) / spanY)
  const offsetX = (VIEW_W - spanX * scale) / 2
  const offsetY = (VIEW_H - spanY * scale) / 2
  const mapPoint = (point: { x: number; y: number }) => ({
    x: offsetX + (point.x - minX) * scale,
    y: offsetY + (maxY - point.y) * scale
  })
  const mapped = drawn.map(mapPoint)
  const commands = mapped
    .map((point, index) => {
      const x = point.x.toFixed(1)
      const y = point.y.toFixed(1)
      return `${index === 0 ? "M" : "L"}${x} ${y}`
    })
    .join("")
  const closed =
    metres(outline.points[0], outline.points[outline.points.length - 1]) <= 45
  const path = `${commands}${closed ? "Z" : ""}`

  let startMark = ""
  if (outline.start) {
    const start = project([outline.start], origin)[0]
    const placed = mapPoint(start)
    let nearestD = Infinity
    let anchor = placed
    let direction = { x: 1, y: 0 }
    for (let i = 1; i < mapped.length; i++) {
      const a = mapped[i - 1]
      const b = mapped[i]
      const dx = b.x - a.x
      const dy = b.y - a.y
      const len2 = dx * dx + dy * dy || 1
      const t = Math.max(
        0,
        Math.min(1, ((placed.x - a.x) * dx + (placed.y - a.y) * dy) / len2)
      )
      const x = a.x + t * dx
      const y = a.y + t * dy
      const distance = Math.hypot(placed.x - x, placed.y - y)
      if (distance < nearestD) {
        nearestD = distance
        anchor = { x, y }
        direction = { x: dx, y: dy }
      }
    }
    if (nearestD <= 80) {
      const length = Math.hypot(direction.x, direction.y) || 1
      const px = -direction.y / length
      const py = direction.x / length
      const half = 34
      startMark = `<path class="trace" d="M${(anchor.x - px * half).toFixed(1)} ${(anchor.y - py * half).toFixed(1)} L${(anchor.x + px * half).toFixed(1)} ${(anchor.y + py * half).toFixed(1)}" stroke-width="${STROKE + 8}"/>`
    }
  }

  const stroke = BRAND_COLORS.light.brand.toUpperCase()
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEW_W} ${VIEW_H}" role="img">
  <title>${escapeXml(name)}</title>
  <style>
    .trace { fill: none; stroke: ${stroke}; stroke-linecap: round; stroke-linejoin: round; }
  </style>
  <path class="trace" d="${path}" stroke-width="${STROKE}"/>
${startMark ? `  ${startMark}\n` : ""}</svg>
`
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
}

type RecordOut = {
  slug: string
  name: string
  src: string
  author: string
  licence: string
  licenceUrl: string
  sourceUrl: string
  note: string
  source: "openstreetmap"
  lengthM: number
  hasStart: boolean
}

/** How one circuit came out of a run. */
export type BuildOutcome =
  | { kind: "ok"; record: RecordOut; svg: string }
  | { kind: "failed"; reason: string }
  | { kind: "gap"; reason: string }

/** The fewest line segments a drawing needs to show a circuit. */
export const MIN_DRAWING_COMMANDS = 12

/**
 * The check a new drawing passes before it replaces the one on disk: one
 * racing line with enough segments to be more than a dot. Applied where a run
 * publishes, so nothing that fails it reaches the site.
 */
export function passesChecks(svg: string): boolean {
  const line = /<path class="trace" d="([^"]+)"/.exec(svg)?.[1]
  if (!line) return false
  return (line.match(/[ML]/g)?.length ?? 0) >= MIN_DRAWING_COMMANDS
}

type CatalogueRow = Pick<
  TrackMapRecord,
  | "slug"
  | "name"
  | "src"
  | "author"
  | "licence"
  | "licenceUrl"
  | "sourceUrl"
  | "note"
  | "source"
> & { usedOn?: readonly TrackMapUse[] }

let grandstandGuides: Set<string> | null = null

function hasGrandstandGuide(slug: string): boolean {
  if (!grandstandGuides) {
    const seeds = JSON.parse(
      readFileSync(join(ROOT, "data/seeds/grandstands.json"), "utf8")
    ) as { circuits: Record<string, unknown> }
    grandstandGuides = new Set(Object.keys(seeds.circuits).map(slugify))
  }
  return grandstandGuides.has(slug)
}

/** The public pages that show a circuit's drawing. */
function usesOf(slug: string): TrackMapUse[] {
  return [
    { href: `/circuits/${slug}`, name: "the circuit guide" },
    ...(SEATING_SLUGS.has(slug) || !hasGrandstandGuide(slug)
      ? []
      : [{ href: `/circuits/${slug}/grandstands`, name: "the grandstand guide" }])
  ]
}

/**
 * The catalogue module for these records, in name order. It carries the parts
 * that are not generated along with the drawings, so a run never drops them.
 * A record lists the pages it already named; a new one gets the defaults.
 */
export function renderCatalogue(records: readonly CatalogueRow[]): string {
  const rows = records
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name, "en-GB"))
    .map(
      record =>
        `  {
    slug: ${JSON.stringify(record.slug)},
    name: ${JSON.stringify(record.name)},
    src: ${JSON.stringify(record.src)},
    author: ${JSON.stringify(record.author)},
    licence: ${JSON.stringify(record.licence)},
    licenceUrl: ${JSON.stringify(record.licenceUrl)},
    sourceUrl: ${JSON.stringify(record.sourceUrl)},
    note: ${JSON.stringify(record.note)},
    source: ${JSON.stringify(record.source)},
    usedOn: ${JSON.stringify(record.usedOn ?? usesOf(record.slug))}
  }`
    )
    .join(",\n")

  const required = REQUIRED_SLUGS.map(slug => JSON.stringify(slug)).join(
    ",\n  "
  )
  return `/**
 * Licensed track maps, keyed by circuit slug.
 * Generated by scripts/build-track-maps.ts. Edit the script, then regenerate.
 */

export type TrackMapSource = "openstreetmap" | "wikimedia-commons"

export type TrackMapUse = {
  href: string
  name: string
}

export type TrackMapRecord = {
  slug: string
  name: string
  src: string
  author: string
  licence: string
  licenceUrl: string
  sourceUrl: string
  /** How this drawing was derived from the source. */
  note: string
  source: TrackMapSource
  /** Public pages that show this drawing. */
  usedOn: readonly TrackMapUse[]
}

export const TRACK_MAPS: readonly TrackMapRecord[] = [
${rows}
]

const BY_SLUG = new Map(TRACK_MAPS.map(map => [map.slug, map]))

export function trackMapForSlug(
  slug: string | null | undefined
): TrackMapRecord | null {
  if (!slug) return null
  return BY_SLUG.get(slug) ?? null
}

/**
 * Why a circuit's Track Map slot shows a facts card instead of a drawing.
 * Visitor-facing wording. The default covers any layout without a diagram;
 * overrides describe a circuit whose facility is mapped but has no single
 * published racing line.
 */
export const DEFAULT_NO_MAP_REASON =
  "We don't have a map of this layout yet. The key facts are below."

export const TRACK_MAP_GAP_REASONS: Readonly<Record<string, string>> = {
  "autodromo-oscar-y-juan-galvez":
    "We don't have a map of the Grand Prix layout yet. The key facts are below."
}

/** The visitor-facing reason a circuit has no drawing. */
export function noMapReason(slug: string | null | undefined): string | null {
  if (!slug) return null
  return TRACK_MAP_GAP_REASONS[slug] ?? DEFAULT_NO_MAP_REASON
}

/**
 * Circuits whose pages previously showed an official circuit graphic.
 * Each one has a licensed drawing in TRACK_MAPS.
 */
export const PREVIOUS_OFFICIAL_MAP_SLUGS = [
  ${required}
] as const
`
}

/**
 * The catalogue after a run: every record it already held, with the drawings
 * built in this run in place of the old ones. A circuit that was not redrawn
 * keeps its entry, and a redrawn one keeps the pages its entry already named.
 */
export function mergeCatalogue(
  existing: readonly TrackMapRecord[],
  records: readonly RecordOut[]
): CatalogueRow[] {
  const bySlug = new Map<string, CatalogueRow>(
    existing.map(record => [record.slug, record])
  )
  for (const record of records) {
    const pages = bySlug.get(record.slug)?.usedOn ?? usesOf(record.slug)
    bySlug.set(record.slug, { ...record, usedOn: pages })
  }
  return [...bySlug.values()]
}

export function parseOnly(argv: string[]): Set<string> | null {
  const arg = argv.find(flag => flag.startsWith("--only="))
  if (!arg) return null
  const slugs = arg
    .slice("--only=".length)
    .split(",")
    .map(slug => slug.trim())
    .filter(Boolean)
  return slugs.length ? new Set(slugs) : null
}

/** Fetches and draws one circuit. A fetch that fails produces no drawing. */
async function buildOne(job: CircuitJob): Promise<BuildOutcome> {
  let outline: Outline | null = null
  try {
    for (const id of job.relationIds) {
      outline = await fetchRelation(id)
      if (outline) break
    }
    if (!outline) {
      for (const id of job.wayIds) {
        outline = await fetchWay(id)
        if (outline) break
      }
    }
    if (!outline) outline = await fetchOverpass(job)
  } catch (error) {
    return {
      kind: "failed",
      reason: error instanceof Error ? error.message : "fetch failed"
    }
  }
  if (!outline) return { kind: "gap", reason: "no closed raceway outline" }
  return {
    kind: "ok",
    svg: renderSvg(job.name, outline),
    record: {
      slug: job.slug,
      name: job.name,
      src: `/images/track-maps/${job.slug}.svg`,
      author: "OpenStreetMap contributors",
      licence: "ODbL",
      licenceUrl: ODBL,
      sourceUrl: outline.sourceUrl,
      note: outline.start
        ? "Simplified and redrawn from OpenStreetMap geometry. The start/finish mark is where OpenStreetMap marks it."
        : "Simplified and redrawn from OpenStreetMap geometry.",
      source: "openstreetmap",
      lengthM: outline.lengthM,
      hasStart: Boolean(outline.start)
    }
  }
}

export type RunOptions = {
  argv?: string[]
  outDir?: string
  dataFile?: string
  /** The catalogue as it stands before the run. */
  existing?: readonly TrackMapRecord[]
  jobs?: readonly CircuitJob[]
  build?: (job: CircuitJob) => Promise<BuildOutcome>
  log?: (line: string) => void
}

/** What a run did, for the caller as well as the log. */
export type RunResult = {
  /** Circuits whose new drawing was published this run. */
  written: string[]
  /** Circuits that kept an older drawing because this run drew nothing usable. */
  kept: { slug: string; reason: string }[]
  /** Circuits with no drawing before or after the run. */
  gaps: { slug: string; name: string; reason: string }[]
  /** Catalogue entries whose circuit is no longer in the seed calendars. */
  stale: string[]
  /** Circuits that must have a drawing and did not get one this run. */
  failedRequired: string[]
  exitCode: number
}

/**
 * Draws every requested circuit into a temporary directory, then publishes
 * the drawings that passed the checks and rewrites the catalogue from them.
 * A circuit that was not redrawn keeps its drawing and its entry, so a failed
 * fetch can never remove a map the site already shows.
 */
export async function runCli(options: RunOptions = {}): Promise<RunResult> {
  const only = parseOnly(options.argv ?? process.argv)
  const outDir = options.outDir ?? OUT_DIR
  const dataFile = options.dataFile ?? DATA_FILE
  const existing = options.existing ?? TRACK_MAPS
  const build = options.build ?? buildOne
  const log = options.log ?? (line => console.log(line))
  const nothing: Omit<RunResult, "exitCode"> = {
    written: [],
    kept: [],
    gaps: [],
    stale: [],
    failedRequired: []
  }

  const circuits = options.jobs ?? loadCircuits()
  const unknown = only
    ? [...only].filter(slug => !circuits.some(job => job.slug === slug))
    : []
  if (unknown.length) {
    log(`unknown --only circuit: ${unknown.join(", ")}`)
    return { ...nothing, exitCode: 1 }
  }
  const jobs = circuits.filter(job => !only || only.has(job.slug))
  const hasDrawing = (slug: string) =>
    existing.some(record => record.slug === slug) &&
    existsSync(join(outDir, `${slug}.svg`))

  mkdirSync(outDir, { recursive: true })
  log(`circuits ${jobs.length}`)
  const written: string[] = []
  const kept: RunResult["kept"] = []
  const gaps: RunResult["gaps"] = []
  const records: RecordOut[] = []

  const stage = mkdtempSync(join(tmpdir(), "plt-track-maps-"))
  try {
    for (const job of jobs) {
      log(`.. ${job.slug}`)
      const built = await build(job)
      // Checked here, at the point of publication, whatever drew it.
      const outcome: BuildOutcome =
        built.kind === "ok" && !passesChecks(built.svg)
          ? { kind: "gap", reason: "outline simplified to a dot" }
          : built
      if (outcome.kind === "ok") {
        writeFileSync(join(stage, `${job.slug}.svg`), outcome.svg)
        records.push(outcome.record)
        written.push(job.slug)
        const { record } = outcome
        const km = (record.lengthM / 1000).toFixed(2)
        const start = record.hasStart ? "yes" : "no"
        log(`OK   ${job.slug} ${km} km start=${start} ${record.sourceUrl}`)
      } else if (hasDrawing(job.slug)) {
        kept.push({ slug: job.slug, reason: outcome.reason })
        log(`KEEP ${job.slug} previous drawing kept: ${outcome.reason}`)
      } else {
        gaps.push({ slug: job.slug, name: job.name, reason: outcome.reason })
        const label = outcome.kind === "failed" ? "FAIL" : "GAP "
        log(`${label} ${job.slug} ${outcome.reason}`)
      }
    }
    // The drawings go out first; the catalogue only lists files that are there.
    for (const slug of written) {
      copyFileSync(join(stage, `${slug}.svg`), join(outDir, `${slug}.svg`))
    }
  } finally {
    rmSync(stage, { recursive: true, force: true })
  }

  const catalogue = mergeCatalogue(existing, records)
  writeFileSync(dataFile, renderCatalogue(catalogue))
  const stale = catalogue
    .filter(record => !circuits.some(job => job.slug === record.slug))
    .map(record => record.slug)
  const failedRequired = REQUIRED_SLUGS.filter(
    slug => (!only || only.has(slug)) && !written.includes(slug)
  )

  log(`\nwritten ${written.length}`)
  log(`kept ${kept.length}`)
  log(`gaps ${gaps.length}`)
  for (const gap of gaps) log(`  gap ${gap.slug}: ${gap.reason}`)
  for (const entry of kept) log(`  kept ${entry.slug}: ${entry.reason}`)
  log(`stale ${stale.length}`)
  for (const slug of stale) log(`  stale ${slug}: entry kept`)
  if (failedRequired.length) {
    log(`missing required: ${failedRequired.join(", ")}`)
  }
  return {
    written,
    kept,
    gaps,
    stale,
    failedRequired,
    exitCode: failedRequired.length ? 1 : 0
  }
}

export function isDirectCliExecution(
  metaUrl: string,
  argv1: string | undefined
): boolean {
  if (!argv1) return false
  try {
    return pathToFileURL(resolve(argv1)).href === metaUrl
  } catch {
    return false
  }
}

if (isDirectCliExecution(import.meta.url, process.argv[1])) {
  runCli()
    .then(result => {
      process.exitCode = result.exitCode
    })
    .catch(error => {
      console.error(error)
      process.exitCode = 1
    })
}
