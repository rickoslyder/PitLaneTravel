import { readFileSync } from "node:fs"
import path from "node:path"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { raceCompanionInputForRace } from "@/lib/companion/race-companion-input"
import type { RaceCompanionData } from "@/lib/companion/race-companion"
import type { RaceWithCircuitAndSeries } from "@/types/database"

const SLUG = "belgian-grand-prix-2027-f1-2027"
const RACE_ID = "550e8400-e29b-41d4-a716-446655440000"
const OTHER_UUID = "123e4567-e89b-42d3-a456-426614174000"
const NOW = new Date("2026-12-26T12:00:00.000Z")
const HOUR = 3_600_000

const getRaceBySlugAction = vi.fn()
const getRaceByIdAction = vi.fn()
const loadRaceCompanion = vi.fn()

vi.mock("@/actions/db/races-actions", () => ({
  getRaceBySlugAction: (...args: unknown[]) => getRaceBySlugAction(...args),
  getRaceByIdAction: (...args: unknown[]) => getRaceByIdAction(...args)
}))

vi.mock("@/lib/companion/race-companion", () => ({
  loadRaceCompanion: (...args: unknown[]) => loadRaceCompanion(...args)
}))

const RACE: RaceWithCircuitAndSeries = {
  id: RACE_ID,
  circuit_id: "c1",
  series_id: "s1",
  series: {
    id: "s1",
    name: "Formula 1",
    short_name: "F1",
    slug: "f1",
    event_noun: "Grand Prix",
    accent_color: null
  },
  name: "Belgian Grand Prix 2027",
  date: "2027-07-25T13:00:00.000Z",
  season: 2027,
  round: 12,
  planned_round: null,
  country: "Belgium",
  description: null,
  cancellation_reason: null,
  weekend_start: "2027-07-23T12:00:00.000Z",
  weekend_end: "2027-07-25T13:00:00.000Z",
  status: "upcoming",
  slug: SLUG,
  is_sprint_weekend: false,
  openf1_meeting_key: null,
  openf1_session_key: null,
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-12-20T00:00:00.000Z",
  circuit: {
    id: "c1",
    name: "Circuit de Spa-Francorchamps",
    country: "Belgium",
    location: "Stavelot",
    latitude: 50.4372,
    longitude: 5.971,
    image_url: null,
    track_map_url: null,
    openf1_key: null,
    openf1_short_name: null,
    timezone_id: "Europe/Brussels",
    timezone_name: null,
    website_url: null,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z"
  },
  supporting_series: []
}

const ok = <T>(data: T) => ({ isSuccess: true as const, message: "ok", data })
const notFound = { isSuccess: false as const, message: "Race not found" }

let companion: RaceCompanionData

beforeEach(async () => {
  vi.resetModules()
  vi.useFakeTimers()
  vi.setSystemTime(NOW)
  vi.spyOn(console, "error").mockImplementation(() => undefined)
  getRaceBySlugAction.mockReset()
  getRaceByIdAction.mockReset()
  loadRaceCompanion.mockReset()
  getRaceBySlugAction.mockResolvedValue(ok(RACE))
  getRaceByIdAction.mockResolvedValue(notFound)

  const actual = await vi.importActual<
    typeof import("@/lib/companion/race-companion")
  >("@/lib/companion/race-companion")
  const data = await actual.loadRaceCompanion({
    raceId: RACE_ID,
    raceSlug: SLUG,
    raceDate: RACE.date,
    country: RACE.circuit?.country ?? RACE.country,
    circuitName: RACE.circuit?.name ?? null,
    now: NOW,
    weatherStore: { readForecastRows: async () => [] },
    fxStore: {
      readRates: async () => [
        {
          id: "GBP-EUR",
          rate: "1.17",
          fetchedAt: new Date(NOW.getTime() - 6 * HOUR)
        },
        {
          id: "USD-EUR",
          rate: "0.92",
          fetchedAt: new Date(NOW.getTime() - 6 * HOUR)
        }
      ]
    }
  })
  if (!data) throw new Error("expected companion fixture")
  companion = data
  loadRaceCompanion.mockResolvedValue(companion)
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

async function get(slug: string) {
  const { GET } = await import("./route")
  const response = await GET(
    new Request(`http://localhost/races/${slug}.json`),
    { params: Promise.resolve({ slug }) }
  )
  const text = await response.text()
  return {
    status: response.status,
    contentType: response.headers.get("content-type"),
    link: response.headers.get("link"),
    text,
    body: JSON.parse(text)
  }
}

describe("GET /races/<slug>.json", () => {
  it("serves the race twin with JSON headers, the canonical link and the full companion record", async () => {
    const { status, contentType, link, body } = await get(SLUG)

    expect(status).toBe(200)
    expect(contentType).toBe("application/json")
    expect(link).toBe(`</races/${SLUG}>; rel="alternate"; type="text/html"`)
    expect(body.schema_version).toBe(1)
    expect(body.updated_at).toBe(RACE.updated_at)
    expect(body.canonical_url).toBe(
      `https://www.pitlanetravel.com/races/${SLUG}`
    )
    expect(body.json_url).toBe(
      `https://www.pitlanetravel.com/races/${SLUG}.json`
    )
    expect(body.race).toMatchObject({
      id: RACE_ID,
      slug: SLUG,
      name: "Belgian Grand Prix 2027",
      series: { slug: "f1", name: "Formula 1", short_name: "F1" },
      season: 2027,
      status: "upcoming",
      dates: { label: "July 23–25, 2027" },
      circuit: {
        id: "c1",
        name: "Circuit de Spa-Francorchamps",
        country: "Belgium"
      }
    })
    expect(body.ticket_status).toMatchObject({
      status: "on_sale",
      checked_on: "2026-12-25",
      seller: {
        name: "Official F1 ticket store",
        url: "https://ticketing.formula1.com/belgium/"
      }
    })
    expect(body.companion.country.code).toBe("BE")
    expect(
      body.companion.plugs.plug_types.map((t: { letter: string }) => t.letter)
    ).toEqual(["C", "E"])
    expect(body.companion.packing.list.items.length).toBeGreaterThan(5)
    expect(body.companion.bag_policy).toBeTruthy()
    expect(body.companion.weather.kind).toBe("climatology")
    expect(body.companion.exchange_rates).toHaveLength(2)
    expect(body.companion.exchange_rates[0]).toMatchObject({
      base_currency: "GBP",
      target_currency: "EUR",
      fetched_at: new Date(NOW.getTime() - 6 * HOUR).toISOString()
    })
    expect(body.checked_on.country).toBe("2026-12-24")
    expect(body.checked_on.ticket_status).toBe("2026-12-25")
    expect(body.checked_on.plugs).toBe("2026-12-24")
    expect(body.checked_on.packing).toBe("2026-12-24")
    expect(body.checked_on.bag_policy).toBe("2026-12-24")
    expect(body.sources.length).toBeGreaterThan(0)
    for (const source of body.sources) {
      expect(source.url).toMatch(/^https:\/\//)
      expect(source.checked_on).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(source.applies_to.length).toBeGreaterThan(0)
    }
  })

  it("reads the same companion record as the race page", async () => {
    await get(SLUG)
    expect(getRaceBySlugAction).toHaveBeenCalledWith(SLUG)
    expect(getRaceByIdAction).not.toHaveBeenCalled()

    const pageInput = raceCompanionInputForRace(RACE, {
      country: RACE.circuit?.country ?? RACE.country ?? null,
      circuitName: RACE.circuit?.name ?? null,
      now: NOW
    })
    expect(loadRaceCompanion).toHaveBeenCalledTimes(1)
    expect(loadRaceCompanion).toHaveBeenCalledWith(pageInput)

    const pageSource = readFileSync(
      path.join(process.cwd(), "app/races/[id]/page.tsx"),
      "utf8"
    )
    expect(pageSource).toMatch(
      /loadRaceCompanion\(\s*raceCompanionInputForRace\(/
    )
    expect(pageSource).toContain("raceCompanionInputForRace(raceRow, {")
  })

  it("returns 404 JSON for a UUID without reading the database", async () => {
    const { status, contentType, body } = await get(OTHER_UUID)

    expect(status).toBe(404)
    expect(contentType).toBe("application/json")
    expect(body).toEqual({ error: "Race not found" })
    expect(getRaceBySlugAction).not.toHaveBeenCalled()
    expect(getRaceByIdAction).not.toHaveBeenCalled()
    expect(loadRaceCompanion).not.toHaveBeenCalled()
  })

  it("returns 404 JSON for an unknown slug and never falls back to an id lookup", async () => {
    getRaceBySlugAction.mockResolvedValue(notFound)
    const { status, contentType, body } = await get("no-such-race-2099")

    expect(status).toBe(404)
    expect(contentType).toBe("application/json")
    expect(body).toEqual({ error: "Race not found" })
    expect(getRaceBySlugAction).toHaveBeenCalledWith("no-such-race-2099")
    expect(getRaceByIdAction).not.toHaveBeenCalled()
    expect(loadRaceCompanion).not.toHaveBeenCalled()
  })

  it("returns 500 JSON when the race read fails", async () => {
    getRaceBySlugAction.mockRejectedValue(new Error("EMAXCONN"))
    const { status, contentType, body } = await get(SLUG)

    expect(status).toBe(500)
    expect(contentType).toBe("application/json")
    expect(body).toEqual({ error: "Failed to load race" })
  })

  it("is rewritten from /races/:slug.json in next.config.mjs", () => {
    const config = readFileSync(
      path.join(process.cwd(), "next.config.mjs"),
      "utf8"
    )
    expect(config).toMatch(/source:\s*"\/races\/:slug\.json"/)
    expect(config).toMatch(/destination:\s*"\/race-json\/:slug"/)
  })
})
