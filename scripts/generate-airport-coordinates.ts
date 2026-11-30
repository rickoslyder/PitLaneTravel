/**
 * Regenerate data/airport-coordinates.json from the OurAirports public-domain
 * airports CSV. This runs by hand, not at build time.
 *
 *   curl -sSL -o /tmp/airports.csv \
 *     https://davidmegginson.github.io/ourairports-data/airports.csv
 *   npx tsx scripts/generate-airport-coordinates.ts /tmp/airports.csv
 *
 * The output maps IATA code to [latitude, longitude] for every large and
 * medium airport that has an IATA code, plus any small airport whose IATA code
 * appears in this repo's travel content. Airports listed by name without an
 * IATA code are keyed by their OurAirports ICAO ident instead. Curated
 * coordinates in lib/airport-transfer.ts still take priority at lookup time.
 */
import { readFileSync, readdirSync, writeFileSync } from "node:fs"
import path from "node:path"
import { AIRPORT_IDENT_BY_NAME } from "../lib/airport-idents"

type CsvRow = Record<string, string>

function parseCsv(source: string): CsvRow[] {
  const rows: string[][] = []
  let field = ""
  let row: string[] = []
  let quoted = false
  for (let i = 0; i < source.length; i += 1) {
    const char = source[i]
    if (quoted) {
      if (char === '"') {
        if (source[i + 1] === '"') {
          field += '"'
          i += 1
        } else {
          quoted = false
        }
      } else {
        field += char
      }
    } else if (char === '"') {
      quoted = true
    } else if (char === ",") {
      row.push(field)
      field = ""
    } else if (char === "\n") {
      row.push(field)
      field = ""
      if (row.length > 1) rows.push(row)
      row = []
    } else if (char !== "\r") {
      field += char
    }
  }
  if (field || row.length) {
    row.push(field)
    if (row.length > 1) rows.push(row)
  }
  const [header, ...body] = rows
  if (!header) return []
  return body.map(values =>
    Object.fromEntries(header.map((name, index) => [name, values[index] ?? ""]))
  )
}

function codesIn(source: string): Set<string> {
  const found = new Set<string>()
  for (const match of source.matchAll(/\b[A-Z]{3}\b/g)) found.add(match[0])
  return found
}

function repoAirportCodes(): Set<string> {
  const root = process.cwd()
  const codes = new Set<string>()

  const hubDir = path.join(root, "content/circuit-hubs")
  for (const file of readdirSync(hubDir)) {
    if (!file.endsWith(".json")) continue
    const text = readFileSync(path.join(hubDir, file), "utf8")
    for (const match of text.matchAll(/"code"\s*:\s*"([A-Z]{3})"/g)) {
      codes.add(match[1])
    }
  }

  for (const file of [
    "lib/travel-hub-circuits.ts",
    "lib/travel-hub-circuits.test.ts",
    "lib/official-airport-urls.ts"
  ]) {
    for (const code of codesIn(readFileSync(path.join(root, file), "utf8"))) {
      codes.add(code)
    }
  }

  const transfer = readFileSync(
    path.join(root, "lib/airport-transfer.ts"),
    "utf8"
  )
  for (const match of transfer.matchAll(/airportCode:\s*"([A-Z]{3})"/g)) {
    codes.add(match[1])
  }

  return codes
}

function main(): void {
  const csvPath = process.argv[2] ?? "/tmp/airports.csv"
  const rows = parseCsv(readFileSync(csvPath, "utf8"))
  const wanted = repoAirportCodes()
  const wantedIdents = new Set(
    Object.values(AIRPORT_IDENT_BY_NAME).map(ident => ident.toUpperCase())
  )
  const coordinates: Record<string, [number, number]> = {}

  for (const row of rows) {
    const ident = (row.ident ?? "").trim().toUpperCase()
    const code = (row.iata_code ?? "").trim().toUpperCase()
    const latitude = Number(row.latitude_deg)
    const longitude = Number(row.longitude_deg)
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) continue
    const round = (value: number) => Math.round(value * 10000) / 10000
    if (wantedIdents.has(ident) && !coordinates[ident]) {
      coordinates[ident] = [round(latitude), round(longitude)]
    }
    if (!/^[A-Z]{3}$/.test(code)) continue
    const type = row.type
    const keep =
      type === "large_airport" ||
      type === "medium_airport" ||
      (type === "small_airport" && wanted.has(code))
    if (!keep) continue
    if (coordinates[code]) continue
    coordinates[code] = [round(latitude), round(longitude)]
  }

  const sorted = Object.fromEntries(
    Object.keys(coordinates)
      .sort()
      .map(code => [code, coordinates[code]])
  )
  const body = Object.entries(sorted)
    .map(([code, value]) => `  "${code}": [${value[0]}, ${value[1]}]`)
    .join(",\n")
  const output = `{\n${body}\n}\n`
  const target = path.join(process.cwd(), "data/airport-coordinates.json")
  writeFileSync(target, output)

  const missing = [...wanted, ...wantedIdents]
    .filter(key => !sorted[key])
    .sort()
  console.log(`Wrote ${Object.keys(sorted).length} airports to ${target}`)
  if (missing.length) {
    console.log(`Repo codes not found in CSV: ${missing.join(", ")}`)
  }
}

main()
