import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { raceCompanionInputForRace } from "@/lib/companion/race-companion-input"
import type { RaceCompanionData } from "@/lib/companion/race-companion"
import { FORBIDDEN_PUBLIC_COPY } from "@/lib/public-content-hygiene"
import type { RaceWithCircuitAndSeries } from "@/types/database"

const NOW = new Date("2026-12-26T12:00:00.000Z")
const HOUR = 3_600_000
const SLUG = "belgian-grand-prix-2027-f1-2027"

const getRacesAction = vi.fn()
const getHubCircuitsAction = vi.fn()
const getRaceBySlugAction = vi.fn()
const getRaceByIdAction = vi.fn()
const loadRaceCompanion = vi.fn()

vi.mock("@/actions/db/races-actions", () => ({
  getRacesAction: (...args: unknown[]) => getRacesAction(...args),
  getRaceBySlugAction: (...args: unknown[]) => getRaceBySlugAction(...args),
  getRaceByIdAction: (...args: unknown[]) => getRaceByIdAction(...args)
}))

vi.mock("@/actions/db/circuits-actions", () => ({
  getHubCircuitsAction: (...args: unknown[]) => getHubCircuitsAction(...args)
}))

vi.mock("@/lib/nascar/repo-race", () => ({
  nascarRepoRaceSlugs: () => [],
  nascarRepoRace: () => null
}))

vi.mock("@/lib/companion/race-companion", () => ({
  loadRaceCompanion: (...args: unknown[]) => loadRaceCompanion(...args)
}))

const ok = <T>(data: T) => ({ isSuccess: true as const, message: "ok", data })

const RACE: RaceWithCircuitAndSeries = {
  id: "550e8400-e29b-41d4-a716-446655440000",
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

const PAST_RACE: RaceWithCircuitAndSeries = {
  ...RACE,
  id: "11111111-1111-4111-8111-111111111111",
  name: "Belgian Grand Prix 2026",
  slug: "belgian-grand-prix-2026-f1-2026",
  date: "2026-07-26T13:00:00.000Z",
  weekend_start: "2026-07-24T12:00:00.000Z",
  weekend_end: "2026-07-26T13:00:00.000Z",
  season: 2026,
  status: "completed"
}

let companion: RaceCompanionData

beforeEach(async () => {
  vi.resetModules()
  vi.useFakeTimers()
  vi.setSystemTime(NOW)
  vi.spyOn(console, "error").mockImplementation(() => undefined)
  getRacesAction.mockReset()
  getHubCircuitsAction.mockReset()
  loadRaceCompanion.mockReset()
  getRacesAction.mockResolvedValue(ok([PAST_RACE, RACE]))
  getHubCircuitsAction.mockResolvedValue(ok([]))

  const actual = await vi.importActual<
    typeof import("@/lib/companion/race-companion")
  >("@/lib/companion/race-companion")
  const data = await actual.loadRaceCompanion({
    raceId: RACE.id,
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

async function get() {
  const { GET } = await import("./route")
  const response = await GET()
  return {
    status: response.status,
    contentType: response.headers.get("content-type"),
    link: response.headers.get("link"),
    text: await response.text()
  }
}

describe("GET /llms-full.txt", () => {
  it("serves the factual corpus for upcoming races with provenance and checked dates", async () => {
    const { status, contentType, link, text } = await get()
    expect(status).toBe(200)
    expect(contentType).toBe("text/plain; charset=utf-8")
    expect(link).toContain("</llms.txt>")

    expect(text).toContain("# Pit Lane Travel — full factual corpus")
    expect(text).toContain("Generated: December 26, 2026 at 12:00 UTC")

    // Every upcoming race, with dates, circuit and twin links.
    expect(text).toContain("## Belgian Grand Prix 2027")
    expect(text).toContain(`URL: https://www.pitlanetravel.com/races/${SLUG}`)
    expect(text).toContain(
      `JSON: https://www.pitlanetravel.com/races/${SLUG}.json`
    )
    expect(text).toContain("Series: Formula 1")
    expect(text).toContain("Dates: July 23–25, 2027")
    expect(text).toContain(
      "Circuit: Circuit de Spa-Francorchamps, Stavelot, Belgium"
    )
    expect(text).toContain("Race record updated: December 20, 2026")
    expect(text).not.toContain("Belgian Grand Prix 2026")

    // Ticket status with its checked date.
    expect(text).toContain("Ticket status: On sale")
    expect(text).toContain("checked December 25, 2026")
    expect(text).toContain("Official F1 ticket store")

    // Country practicalities.
    expect(text).toContain("Country practicalities: Belgium (BE)")
    expect(text).toContain("Currency: Euro (EUR, €)")
    expect(text).toContain("Emergency number: 112 (police 101)")
    expect(text).toContain("Driving side: right")
    expect(text).toContain("Languages: Dutch, French, German and English")
    expect(text).toContain("Plugs: Type C and E sockets at 230 V and 50 Hz")
    expect(text).toContain(
      "Adapter guidance: From the UK: bring an adapter for Type C and E"
    )
    expect(text).toContain("Plugs checked: December 24, 2026")
    expect(text).toContain("Country facts checked: December 24, 2026")

    // Practicalities, bag policy, packing.
    expect(text).toContain("Practicalities:")
    expect(text).toContain("No cash machine at the circuit")
    expect(text).toContain("Bag policy:")
    expect(text).toContain("Prohibited items:")
    expect(text).toContain("Policy checked: December 24, 2026")
    expect(text).toContain("Packing list (")
    expect(text).toContain("Waterproof jacket")

    // Climate normals are labelled historical, never a forecast.
    expect(text).toContain("Climate normals (historical, not a forecast):")
    expect(text).toContain("July: daytime high")
    expect(text).toContain("not a forecast")
    expect(text).toContain("Climate checked: December 24, 2026")

    // Exchange rates with timestamps.
    expect(text).toContain("Exchange rates:")
    expect(text).toContain("1 GBP is about 1.1700 EUR")
    expect(text).toContain("Fetched December 26, 2026 at 06:00 UTC")

    expect(text).not.toContain("undefined")
    for (const { label, pattern } of FORBIDDEN_PUBLIC_COPY) {
      expect(pattern.test(text), label).toBe(false)
    }
  })

  it("reads the companion record through the same shared input as the race page", async () => {
    await get()
    expect(loadRaceCompanion).toHaveBeenCalledTimes(1)
    expect(loadRaceCompanion).toHaveBeenCalledWith(
      raceCompanionInputForRace(RACE, { now: NOW })
    )
  })

  it("states honestly when a race has no companion facts", async () => {
    loadRaceCompanion.mockResolvedValue(null)
    const { text } = await get()
    expect(text).toContain(
      "Companion facts: none available for this race; check the organiser's site."
    )
  })
})
