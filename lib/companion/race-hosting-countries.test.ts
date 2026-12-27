import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { daysBetween } from "@/lib/companion/dates"
import { normalizeCountryCode } from "@/lib/companion/country-normaliser"
import { getCompanionDataset } from "@/lib/companion/loader"

/**
 * Every country that hosts a Formula 1, MotoGP, Formula E, WEC, IndyCar or
 * NASCAR race, or has a circuit hub, must have a sourced country record, so no
 * race page can render an empty practicalities section.
 */

const ROOT = process.cwd()

function readJson(relativePath: string): unknown {
  return JSON.parse(readFileSync(path.join(ROOT, relativePath), "utf8"))
}

/** Every string stored under a `country` key, at any depth. */
function collectCountryNames(value: unknown, found: string[] = []): string[] {
  if (Array.isArray(value)) {
    for (const item of value) collectCountryNames(item, found)
  } else if (value !== null && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      if (key === "country" && typeof child === "string") found.push(child)
      else collectCountryNames(child, found)
    }
  }
  return found
}

/** Seed calendars: the races the site stores or has stored. */
const SEED_FILES = [
  "data/seeds/f1-2026-calendar.json",
  "data/seeds/f1-2026-cancelled.json",
  "data/seeds/multi-series-2026-calendars.json",
  "data/seeds/sample-series-calendars.json",
  "data/seeds/race-mapping-data.json"
]

/**
 * Circuit hubs carry no country field, so each hub slug is mapped to its ISO-2
 * code here. A new hub without a line below fails the test, which is the
 * prompt to add its country.
 */
const HUB_COUNTRY: Record<string, string> = {
  "adelaide-street-circuit": "AU",
  "albert-park-circuit": "AU",
  "autodromo-enzo-e-dino-ferrari": "IT",
  "autodromo-hermanos-rodriguez": "MX",
  "autodromo-internacional-ayrton-senna": "BR",
  "autodromo-internacional-do-algarve": "PT",
  "autodromo-internazionale-del-mugello": "IT",
  "autodromo-jose-carlos-pace": "BR",
  "autodromo-nazionale-monza": "IT",
  "autodromo-oscar-y-juan-galvez": "AR",
  "automotodrom-brno": "CZ",
  "bahrain-international-circuit": "BH",
  "baku-city-circuit": "AZ",
  "balaton-park-circuit": "HU",
  "barber-motorsports-park": "US",
  "brands-hatch": "GB",
  "bristol-motor-speedway": "US",
  "bugatti-circuit": "FR",
  "chang-international-circuit": "TH",
  "charlotte-motor-speedway": "US",
  "chicagoland-speedway": "US",
  "circuit-de-barcelona-catalunya": "ES",
  "circuit-de-la-sarthe": "FR",
  "circuit-de-monaco": "MC",
  "circuit-de-spa-francorchamps": "BE",
  "circuit-gilles-villeneuve": "CA",
  "circuit-of-the-americas": "US",
  "circuit-ricardo-tormo": "ES",
  "circuit-zandvoort": "NL",
  "circuito-de-jerez-angel-nieto": "ES",
  "circuito-del-jarama": "ES",
  "darlington-raceway": "US",
  "daytona-international-speedway": "US",
  "dover-motor-speedway": "US",
  "echopark-speedway": "US",
  "excel-london-circuit": "GB",
  "fuji-speedway": "JP",
  "homestead-miami-speedway": "US",
  hungaroring: "HU",
  "indianapolis-motor-speedway": "US",
  "indianapolis-motor-speedway-road-course": "US",
  "iowa-speedway": "US",
  "istanbul-park": "TR",
  "jeddah-corniche-circuit": "SA",
  "kansas-speedway": "US",
  "las-vegas-motor-speedway": "US",
  "las-vegas-strip-circuit": "US",
  "lusail-international-circuit": "QA",
  madring: "ES",
  "marina-bay-street-circuit": "SG",
  "martinsville-speedway": "US",
  "miami-international-autodrome": "US",
  "michigan-international-speedway": "US",
  "mid-ohio-sports-car-course": "US",
  "milwaukee-mile": "US",
  "misano-world-circuit-marco-simoncelli": "IT",
  "mobility-resort-motegi": "JP",
  "motorland-aragon": "ES",
  "nashville-superspeedway": "US",
  "new-hampshire-motor-speedway": "US",
  "north-wilkesboro-speedway": "US",
  "pertamina-mandalika-international-circuit": "ID",
  "petronas-sepang-international-circuit": "MY",
  "phillip-island-grand-prix-circuit": "AU",
  "phoenix-raceway": "US",
  "pocono-raceway": "US",
  "portland-international-raceway": "US",
  "red-bull-ring": "AT",
  "richmond-raceway": "US",
  "road-america": "US",
  sachsenring: "DE",
  "san-diego-street-course": "US",
  "sanya-street-circuit-haitang-bay-circuit": "CN",
  "sao-paulo-street-circuit": "BR",
  "shanghai-international-circuit": "CN",
  "silverstone-circuit": "GB",
  "sonoma-raceway": "US",
  "streets-of-arlington": "US",
  "streets-of-detroit": "US",
  "streets-of-long-beach": "US",
  "streets-of-markham": "CA",
  "streets-of-st-petersburg": "US",
  "streets-of-washington-temporary-circuit-around-the-national-mall": "US",
  "suzuka-international-racing-course": "JP",
  "talladega-superspeedway": "US",
  "tempelhof-airport-street-circuit": "DE",
  "texas-motor-speedway": "US",
  "tokyo-street-circuit": "JP",
  "tt-circuit-assen": "NL",
  "watkins-glen-international": "US",
  "weathertech-raceway-laguna-seca": "US",
  "world-wide-technology-raceway-gateway": "US",
  "yas-marina-circuit": "AE"
}

function raceHostingCountryCodes(): { codes: string[]; unresolved: string[] } {
  const names = SEED_FILES.flatMap(file => collectCountryNames(readJson(file)))
  const unresolved: string[] = []
  const codes = new Set<string>()
  for (const name of new Set(names)) {
    const code = normalizeCountryCode(name)
    if (code) codes.add(code)
    else unresolved.push(name)
  }
  for (const code of Object.values(HUB_COUNTRY)) codes.add(code)
  return { codes: [...codes].sort(), unresolved }
}

describe("race-hosting countries", () => {
  const { codes, unresolved } = raceHostingCountryCodes()
  const dataset = getCompanionDataset()
  const byCode = new Map(dataset.countries.map(c => [c.code, c]))

  it("resolves every seed country name to an ISO-2 code", () => {
    expect(unresolved).toEqual([])
  })

  it("maps every circuit hub to a country", () => {
    const hubs = readdirSync(path.join(ROOT, "content/circuit-hubs"))
      .filter(file => file.endsWith(".json"))
      .map(file => file.replace(/\.json$/, ""))
      .sort()
    expect(Object.keys(HUB_COUNTRY).sort()).toEqual(hubs)
    for (const code of Object.values(HUB_COUNTRY)) {
      expect(code).toMatch(/^[A-Z]{2}$/)
    }
  })

  it("finds the 30 race-hosting countries", () => {
    expect(codes).toHaveLength(30)
    for (const code of ["QA", "BH", "SA", "ES", "GB", "US", "BE"]) {
      expect(codes).toContain(code)
    }
  })

  it("has a sourced country record for every race-hosting country", () => {
    const missing = codes.filter(code => !byCode.has(code))
    expect(missing).toEqual([])
    for (const code of codes) {
      const country = byCode.get(code)!
      expect(country.sources.length, `${code} sources`).toBeGreaterThan(0)
      expect(country.currency.code, `${code} currency`).toMatch(/^[A-Z]{3}$/)
      expect(country.time_zones.length, `${code} time zones`).toBeGreaterThan(0)
      expect(country.emergency.general, `${code} emergency`).toMatch(
        /^\d{3,4}$/
      )
      expect(country.languages?.length, `${code} languages`).toBeGreaterThan(0)
    }
  })

  it("lists every optional fact that is still unsourced, and no others", () => {
    // Each gap is an official source nobody has found yet. Fill it, then
    // delete the line; a new gap must be added here on purpose.
    const expected = [
      "AZ: driving_side",
      "BH: driving_side",
      "MC: driving_side",
      "MC: payment_norms"
    ]
    const actual: string[] = []
    for (const code of codes) {
      const country = byCode.get(code)!
      if (country.driving_side === undefined)
        actual.push(`${code}: driving_side`)
      if (country.payment_norms === undefined)
        actual.push(`${code}: payment_norms`)
    }
    expect(actual.sort()).toEqual(expected)
  })

  it("holds no country record for a country that hosts no race", () => {
    const extra = dataset.countries
      .map(country => country.code)
      .filter(code => !codes.includes(code))
    expect(extra).toEqual([])
  })

  it("reviews country facts yearly and local apps and connectivity quarterly", () => {
    for (const country of dataset.countries) {
      const days = daysBetween(country.verified_at, country.review_by)
      expect(days, `${country.code} review window`).toBeGreaterThanOrEqual(360)
      expect(days, `${country.code} review window`).toBeLessThanOrEqual(366)
    }
    const quarterly = dataset.practicality_notes.filter(
      note =>
        note.scope.type === "country" &&
        (note.kind === "apps" || note.kind === "connectivity")
    )
    expect(quarterly.length).toBeGreaterThan(0)
    for (const note of quarterly) {
      const days = daysBetween(note.verified_at, note.review_by)
      expect(days, `${note.id} review window`).toBeGreaterThanOrEqual(85)
      expect(days, `${note.id} review window`).toBeLessThanOrEqual(92)
    }
  })

  it("scopes every country note to a country that has a record", () => {
    for (const note of dataset.practicality_notes) {
      if (note.scope.type === "country") {
        expect(byCode.has(note.scope.country_code), note.id).toBe(true)
      }
    }
  })
})
