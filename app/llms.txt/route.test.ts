import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { listGuides } from "@/lib/guides"
import { FORBIDDEN_PUBLIC_COPY } from "@/lib/public-content-hygiene"
import type { RaceWithCircuitAndSeries } from "@/types/database"

const NOW = new Date("2026-12-26T12:00:00.000Z")
const SLUG = "belgian-grand-prix-2027-f1-2027"

const getRacesAction = vi.fn()
const getHubCircuitsAction = vi.fn()
const getRaceBySlugAction = vi.fn()
const getRaceByIdAction = vi.fn()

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
  loadRaceCompanion: async () => null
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

beforeEach(() => {
  vi.resetModules()
  vi.useFakeTimers()
  vi.setSystemTime(NOW)
  vi.spyOn(console, "error").mockImplementation(() => undefined)
  getRacesAction.mockReset()
  getHubCircuitsAction.mockReset()
  getRacesAction.mockResolvedValue(ok([PAST_RACE, RACE]))
  getHubCircuitsAction.mockResolvedValue(
    ok([
      {
        name: "Silverstone Circuit",
        series: [{ slug: "f1", name: "Formula 1", sortOrder: 0 }]
      }
    ])
  )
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

describe("GET /llms.txt", () => {
  it("serves a plain-text map of the site with series, upcoming races, circuits, guides, twins and usage notes", async () => {
    const { status, contentType, link, text } = await get()
    expect(status).toBe(200)
    expect(contentType).toBe("text/plain; charset=utf-8")
    expect(link).toContain("</llms-full.txt>")
    expect(getRacesAction).toHaveBeenCalledWith({ excludeCancelled: true })

    expect(text).toContain("# Pit Lane Travel")
    expect(text).toContain("## Series")
    expect(text).toContain(
      "[Formula 1](https://www.pitlanetravel.com/series/f1)"
    )
    expect(text).toContain("## Upcoming races")
    expect(text).toContain(
      `[Belgian Grand Prix 2027](https://www.pitlanetravel.com/races/${SLUG}): Formula 1, Circuit de Spa-Francorchamps, Stavelot, Belgium, July 23–25, 2027.`
    )
    expect(text).not.toContain("Belgian Grand Prix 2026")
    expect(text).toContain("## Circuits")
    expect(text).toContain(
      "[Silverstone Circuit](https://www.pitlanetravel.com/circuits/silverstone-circuit)"
    )
    expect(text).toContain("## Guides")
    const guide = listGuides()[0]
    expect(text).toContain(
      `[${guide.title}](https://www.pitlanetravel.com/guides/${guide.slug})`
    )
    expect(text).toContain("## JSON twin")
    expect(text).toContain(`/races/${SLUG}.json`)
    expect(text).toContain("schema_version 1")
    expect(text).toContain('rel="alternate"')
    expect(text).toContain("## Usage notes")
    expect(text).toContain("## Attribution")
    expect(text).toContain("https://www.pitlanetravel.com/llms-full.txt")
    expect(text).not.toContain("undefined")
    for (const { label, pattern } of FORBIDDEN_PUBLIC_COPY) {
      expect(pattern.test(text), label).toBe(false)
    }
  })
})
