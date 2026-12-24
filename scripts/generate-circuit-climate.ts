/**
 * Builds data/companion/circuit-climate.ts from NOAA NCEI GHCN-Daily.
 *
 * For each circuit it finds the nearest station with daily rain and
 * temperature records that cover the reference period, computes monthly
 * normals from the daily values, and writes them with the station named. The
 * output is historical climate normals, never a forecast.
 *
 *   npx tsx scripts/generate-circuit-climate.ts            # writes the data file
 *   npx tsx scripts/generate-circuit-climate.ts --report   # prints the table only
 *
 * Downloads are cached in CLIMATE_CACHE_DIR (default: the OS temp directory).
 * Circuit positions come from data/travel-hub-maps/locator-circuits.json and
 * data/nascar/venue-coordinates.ts. They only choose the station; the
 * published record keeps the station's own position and distance.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import locatorCircuits from "@/data/travel-hub-maps/locator-circuits.json"
import { NASCAR_VENUE_COORDINATES } from "@/data/nascar/venue-coordinates"
import { NASCAR_VENUE_SEEDS } from "@/data/nascar/venues"
import { slugify } from "@/lib/series"

const BASE = "https://www.ncei.noaa.gov"
const STATIONS_URL = `${BASE}/pub/data/ghcn/daily/ghcnd-stations.txt`
const INVENTORY_URL = `${BASE}/pub/data/ghcn/daily/ghcnd-inventory.txt`
const stationCsvUrl = (id: string) =>
  `${BASE}/data/global-historical-climatology-network-daily/access/${id}.csv`

const CACHE = process.env.CLIMATE_CACHE_DIR ?? path.join(os.tmpdir(), "ghcnd")
const MAX_KM = 100
const MAX_CANDIDATES = 12

/** Reference periods in order of preference. */
const PERIODS = [
  { from: 1991, to: 2020, minYears: 24 },
  { from: 2006, to: 2025, minYears: 16 }
] as const

type Period = { from: number; to: number; minYears: number }

interface Place {
  slug: string
  name: string
  lat: number
  lng: number
}

interface Station {
  id: string
  name: string
  lat: number
  lng: number
  elevation: number
}

async function cached(url: string, file: string): Promise<string> {
  mkdirSync(CACHE, { recursive: true })
  const target = path.join(CACHE, file)
  if (existsSync(target)) return readFileSync(target, "utf8")
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url)
      if (!response.ok) throw new Error(`${response.status} for ${url}`)
      const text = await response.text()
      writeFileSync(target, text)
      return text
    } catch (error) {
      if (attempt === 3) throw error
      await new Promise(resolve => setTimeout(resolve, 1500 * attempt))
    }
  }
  throw new Error("unreachable")
}

function places(): Place[] {
  const hubs = (
    locatorCircuits as { name: string; latitude: number; longitude: number }[]
  ).map(c => ({
    slug: slugify(c.name),
    name: c.name,
    lat: c.latitude,
    lng: c.longitude
  }))
  const seen = new Set(hubs.map(h => h.slug))
  const nascar: Place[] = []
  for (const seed of NASCAR_VENUE_SEEDS) {
    if (seen.has(seed.circuitSlug)) continue
    const exact = NASCAR_VENUE_COORDINATES[seed.trackId]
    nascar.push({
      slug: seed.circuitSlug,
      name: seed.shortName,
      lat: exact?.latitude ?? seed.location.latitude,
      lng: exact?.longitude ?? seed.location.longitude
    })
  }
  return [...hubs, ...nascar]
}

function haversineKm(a: [number, number], b: [number, number]): number {
  const rad = Math.PI / 180
  const dLat = (b[0] - a[0]) * rad
  const dLng = (b[1] - a[1]) * rad
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLng / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}

function parseStations(text: string): Map<string, Station> {
  const stations = new Map<string, Station>()
  for (const line of text.split("\n")) {
    if (line.length < 71) continue
    const id = line.slice(0, 11)
    stations.set(id, {
      id,
      lat: Number(line.slice(12, 20)),
      lng: Number(line.slice(21, 30)),
      elevation: Number(line.slice(31, 37)),
      name: line.slice(41, 71).trim()
    })
  }
  return stations
}

/** Station ids whose inventory spans the period for rain and both temperatures. */
function parseInventory(text: string): Map<string, Set<string>> {
  const covering = new Map<string, Set<string>>()
  for (const line of text.split("\n")) {
    if (line.length < 45) continue
    const element = line.slice(31, 35)
    if (element !== "PRCP" && element !== "TMAX" && element !== "TMIN") continue
    const id = line.slice(0, 11)
    const first = Number(line.slice(36, 40))
    const last = Number(line.slice(41, 45))
    const key = `${first}-${last}`
    const elements = covering.get(id) ?? new Set<string>()
    elements.add(`${element}:${key}`)
    covering.set(id, elements)
  }
  return covering
}

function inventorySpans(
  elements: Set<string> | undefined,
  period: Period
): boolean {
  if (!elements) return false
  for (const element of ["PRCP", "TMAX", "TMIN"]) {
    let ok = false
    for (const entry of elements) {
      const [name, range] = entry.split(":")
      if (name !== element) continue
      const [first, last] = range.split("-").map(Number)
      if (first <= period.from + 4 && last >= period.to - 3) ok = true
    }
    if (!ok) return false
  }
  return true
}

/** Split one quoted CSV line into fields. */
function splitCsv(line: string): string[] {
  const fields: string[] = []
  let current = ""
  let quoted = false
  for (const ch of line) {
    if (ch === '"') quoted = !quoted
    else if (ch === "," && !quoted) {
      fields.push(current)
      current = ""
    } else current += ch
  }
  fields.push(current)
  return fields
}

const daysIn = (year: number, month: number) =>
  new Date(Date.UTC(year, month, 0)).getUTCDate()

export interface MonthNormal {
  month: number
  mean_c: number
  mean_max_c: number
  mean_min_c: number
  precipitation_mm: number
  rain_days_1mm: number
  rain_days_10mm: number
}

interface Normals {
  months: MonthNormal[]
  minYears: number
}

/** Monthly normals, or null when any month lacks enough complete years. */
function computeNormals(csv: string, period: Period): Normals | null {
  const lines = csv.split("\n")
  const header = splitCsv(lines[0])
  const col = (name: string) => header.indexOf(name)
  const iDate = col("DATE")
  const iP = col("PRCP")
  const iX = col("TMAX")
  const iN = col("TMIN")
  // year-month -> element -> values
  const acc = new Map<string, { p: number[]; x: number[]; n: number[] }>()
  const goodFlag = (attr: string | undefined) => {
    if (attr === undefined) return true
    const parts = attr.split(",")
    return (parts[1] ?? "") === "" // blank quality flag
  }
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i]
    if (!line) continue
    const f = splitCsv(line)
    const date = f[iDate]
    const year = Number(date.slice(0, 4))
    if (year < period.from || year > period.to) continue
    const key = date.slice(0, 7)
    let bucket = acc.get(key)
    if (!bucket) {
      bucket = { p: [], x: [], n: [] }
      acc.set(key, bucket)
    }
    const read = (idx: number, target: number[]) => {
      const raw = f[idx]?.trim()
      if (!raw || !goodFlag(f[idx + 1])) return
      const value = Number(raw)
      if (Number.isFinite(value)) target.push(value / 10)
    }
    read(iP, bucket.p)
    read(iX, bucket.x)
    read(iN, bucket.n)
  }

  const months: MonthNormal[] = []
  let minYears = 99
  for (let month = 1; month <= 12; month++) {
    const maxes: number[] = []
    const mins: number[] = []
    const totals: number[] = []
    const wet1: number[] = []
    const wet10: number[] = []
    for (let year = period.from; year <= period.to; year++) {
      const bucket = acc.get(`${year}-${String(month).padStart(2, "0")}`)
      if (!bucket) continue
      const need = Math.ceil(daysIn(year, month) * 0.9)
      if (bucket.x.length >= need)
        maxes.push(bucket.x.reduce((a, b) => a + b, 0) / bucket.x.length)
      if (bucket.n.length >= need)
        mins.push(bucket.n.reduce((a, b) => a + b, 0) / bucket.n.length)
      if (bucket.p.length >= need) {
        totals.push(bucket.p.reduce((a, b) => a + b, 0))
        wet1.push(bucket.p.filter(v => v >= 1).length)
        wet10.push(bucket.p.filter(v => v >= 10).length)
      }
    }
    const years = Math.min(maxes.length, mins.length, totals.length)
    if (years < period.minYears) return null
    minYears = Math.min(minYears, years)
    const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length
    const max = avg(maxes)
    const min = avg(mins)
    const r1 = (v: number) => Math.round(v * 10) / 10
    months.push({
      month,
      mean_c: r1((max + min) / 2),
      mean_max_c: r1(max),
      mean_min_c: r1(min),
      precipitation_mm: r1(avg(totals)),
      rain_days_1mm: r1(avg(wet1)),
      rain_days_10mm: r1(avg(wet10))
    })
  }
  // Rounding must not break mean_min <= mean <= mean_max.
  for (const m of months) {
    m.mean_c = Math.min(m.mean_max_c, Math.max(m.mean_min_c, m.mean_c))
  }
  return { months, minYears }
}

export interface Result {
  slug: string
  name: string
  basis: "station_normals" | "modelled_reanalysis"
  /** Station for station_normals; the grid point asked for modelled data. */
  station: {
    id: string
    name: string
    lat: number
    lng: number
    elevation_m: number
    distance_km: number
  }
  period: { from: number; to: number }
  min_years: number
  months: MonthNormal[]
}

const POWER_URL = "https://power.larc.nasa.gov/api/temporal/daily/point"
const POWER_PERIOD: Period = { from: 1991, to: 2020, minYears: 28 }

/** Modelled daily values for the grid cell at a point, from NASA POWER (MERRA-2). */
async function modelledNormals(place: Place): Promise<Result | null> {
  const query = new URLSearchParams({
    parameters: "T2M_MAX,T2M_MIN,PRECTOTCORR",
    community: "RE",
    longitude: String(place.lng),
    latitude: String(place.lat),
    start: `${POWER_PERIOD.from}0101`,
    end: `${POWER_PERIOD.to}1231`,
    format: "JSON"
  })
  const text = await cached(`${POWER_URL}?${query}`, `power-${place.slug}.json`)
  const body = JSON.parse(text) as {
    geometry: { coordinates: [number, number, number] }
    properties: { parameter: Record<string, Record<string, number>> }
  }
  const {
    T2M_MAX: tmax,
    T2M_MIN: tmin,
    PRECTOTCORR: rain
  } = body.properties.parameter
  // Reuse the station code path by writing the values as GHCN-style rows.
  const header =
    '"STATION","DATE","LATITUDE","LONGITUDE","ELEVATION","NAME","PRCP","PRCP_ATTRIBUTES","TMAX","TMAX_ATTRIBUTES","TMIN","TMIN_ATTRIBUTES"'
  const rows = [header]
  const tenth = (v: number | undefined) =>
    v === undefined || v === -999 ? "" : String(Math.round(v * 10))
  for (const day of Object.keys(tmax)) {
    const date = `${day.slice(0, 4)}-${day.slice(4, 6)}-${day.slice(6, 8)}`
    rows.push(
      `"P","${date}","","","","",${tenth(rain[day])},",,",${tenth(tmax[day])},",,",${tenth(tmin[day])},",,"`
    )
  }
  const normals = computeNormals(rows.join("\n"), POWER_PERIOD)
  if (!normals) return null
  const [lng, lat, elevation] = body.geometry.coordinates
  return {
    slug: place.slug,
    name: place.name,
    basis: "modelled_reanalysis",
    station: {
      id: "NASA-POWER-MERRA2",
      name: "NASA POWER grid cell (MERRA-2 reanalysis)",
      lat,
      lng,
      elevation_m: elevation,
      distance_km:
        Math.round(haversineKm([place.lat, place.lng], [lat, lng]) * 10) / 10
    },
    period: { from: POWER_PERIOD.from, to: POWER_PERIOD.to },
    min_years: normals.minYears,
    months: normals.months
  }
}

async function main() {
  const report = process.argv.includes("--report")
  const stations = parseStations(await cached(STATIONS_URL, "stations.txt"))
  const inventory = parseInventory(await cached(INVENTORY_URL, "inventory.txt"))
  const results: Result[] = []
  const failures: string[] = []

  for (const place of places()) {
    const nearby = [...stations.values()]
      .map(s => ({
        s,
        km: haversineKm([place.lat, place.lng], [s.lat, s.lng])
      }))
      .filter(c => c.km <= MAX_KM)
      .sort((a, b) => a.km - b.km)
    let found: Result | null = null
    for (const period of PERIODS) {
      const candidates = nearby
        .filter(c => inventorySpans(inventory.get(c.s.id), period))
        .slice(0, MAX_CANDIDATES)
      for (const { s, km } of candidates) {
        let csv: string
        try {
          csv = await cached(stationCsvUrl(s.id), `${s.id}.csv`)
        } catch {
          continue
        }
        const normals = computeNormals(csv, period)
        if (!normals) continue
        found = {
          slug: place.slug,
          name: place.name,
          basis: "station_normals",
          station: {
            id: s.id,
            name: s.name,
            lat: s.lat,
            lng: s.lng,
            elevation_m: s.elevation,
            distance_km: Math.round(km * 10) / 10
          },
          period: { from: period.from, to: period.to },
          min_years: normals.minYears,
          months: normals.months
        }
        break
      }
      if (found) break
    }
    if (!found) found = await modelledNormals(place)
    if (found) {
      results.push(found)
      console.log(
        `${place.slug}: ${found.station.name} (${found.station.id}) ${found.station.distance_km} km, ${found.period.from}-${found.period.to}, min ${found.min_years} years`
      )
    } else {
      failures.push(place.slug)
      console.log(`${place.slug}: NO STATION`)
    }
  }
  console.log(`\n${results.length} with climate, ${failures.length} without`)
  console.log(failures.join("\n"))
  if (report) return
  const target = path.join(process.cwd(), "data/companion/circuit-climate.ts")
  writeFileSync(
    target,
    emit(results.sort((a, b) => a.slug.localeCompare(b.slug)))
  )
  console.log(`wrote ${target}`)
}

const titleCase = (name: string) =>
  name
    .toLowerCase()
    .replace(/\b([a-z])/g, c => c.toUpperCase())
    .replace(/\bAp\b/g, "AP")
    .replace(/\bIntl\b/g, "Intl")

function caveatFor(r: Result): string | null {
  if (r.basis === "modelled_reanalysis") {
    return "Modelled values for a grid cell about 31 miles (50 km) across, not a station reading. Rain-day counts from this kind of model usually run higher than a rain gauge records."
  }
  if (r.station.distance_km >= 25) {
    const miles = r.station.distance_km * 0.621371
    const shown = miles >= 5 ? Math.round(miles) : Math.round(miles * 10) / 10
    return `The station is ${shown} miles (${Math.round(r.station.distance_km)} km) from the circuit at ${Math.round(r.station.elevation_m)} m, so conditions at the circuit can differ.`
  }
  return null
}

function emit(results: Result[]): string {
  const records = results.map(r => {
    const rows = r.months
      .map(
        m =>
          `[${[m.mean_c, m.mean_max_c, m.mean_min_c, m.precipitation_mm, m.rain_days_1mm, m.rain_days_10mm].join(", ")}]`
      )
      .join(",\n")
    const caveat = caveatFor(r)
    const sources =
      r.basis === "station_normals"
        ? `[ghcnStationSource("${r.station.id}"), NOAA_GHCND_DATASET]`
        : `[NASA_POWER_DAILY_POINT]`
    return `  {
    circuit_slug: ${JSON.stringify(r.slug)},
    basis: ${JSON.stringify(r.basis)},
    reference_period: "${r.period.from}-${r.period.to}",
    station: {
      id: ${JSON.stringify(r.station.id)},
      name: ${JSON.stringify(r.basis === "station_normals" ? titleCase(r.station.name) : r.station.name)},
      lat: ${r.station.lat},
      lng: ${r.station.lng},
      elevation_m: ${r.station.elevation_m},
      distance_km: ${r.station.distance_km}
    },
    min_years_per_month: ${r.min_years},
    months: months([
${rows}
    ]),${caveat ? `\n    caveat: ${JSON.stringify(caveat)},` : ""}
    sources: ${sources},
    verified_at: PACKING_VERIFIED_AT,
    review_by: CLIMATE_REVIEW_BY
  }`
  })
  return `/**
 * Generated by scripts/generate-circuit-climate.ts. Do not edit by hand.
 *
 * Historical climate normals for ${period()} at each circuit: monthly means of
 * daily values, never a forecast. Where a NOAA GHCN-Daily station within
 * ${MAX_KM} km has complete records, the normals come from that station
 * ("station_normals"). Elsewhere they are modelled values for the grid cell
 * from NASA POWER ("modelled_reanalysis"), and each record says so.
 */
import type { CircuitClimate } from "@/lib/companion/schemas"
import {
  CLIMATE_REVIEW_BY,
  NASA_POWER_DAILY_POINT,
  NOAA_GHCND_DATASET,
  PACKING_VERIFIED_AT,
  ghcnStationSource
} from "@/data/companion/packing-sources"

/** [mean_c, mean_max_c, mean_min_c, precipitation_mm, rain_days_1mm, rain_days_10mm] for months 1 to 12. */
type Row = [number, number, number, number, number, number]

const months = (rows: Row[]): CircuitClimate["months"] =>
  rows.map(
    ([mean_c, mean_max_c, mean_min_c, precipitation_mm, rain_days_1mm, rain_days_10mm], i) => ({
      month: i + 1,
      mean_c,
      mean_max_c,
      mean_min_c,
      precipitation_mm,
      rain_days_1mm,
      rain_days_10mm
    })
  )

export const circuitClimates: CircuitClimate[] = [
${records.join(",\n")}
]
`
}

const period = () => `${PERIODS[0].from}-${PERIODS[0].to}`

main()
