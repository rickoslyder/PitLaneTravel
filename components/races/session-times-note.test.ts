import { createElement, type ComponentType } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { beforeAll, describe, expect, it, vi } from "vitest"
import { RaceDetailsPage } from "@/components/races/RaceDetailsPage"
import { loadRacePageContent } from "@/lib/load-race-page-content"
import { nascarRepoRace } from "@/lib/nascar/repo-race"
import { nascarWeekends } from "@/lib/nascar/weekends"
import { published2027SessionTimesNote } from "@/lib/published-2027-session-times"

/** The lazy sections of the race page, loaded before the first render. */
const lazy = vi.hoisted(() => {
  process.env.GOOGLE_MAPS_API_KEY ||= "test-key"
  process.env.DATABASE_URL ||= "postgres://test:test@127.0.0.1:5432/test"
  return [] as Promise<unknown>[]
})

vi.mock("server-only", () => ({}))
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/races/test",
  useSearchParams: () => new URLSearchParams()
}))
vi.mock("next/dynamic", () => ({
  default: (load: () => Promise<unknown>) => {
    let Loaded: ComponentType<object> | null = null
    lazy.push(
      load().then(mod => {
        Loaded =
          (mod as { default?: ComponentType<object> }).default ??
          (mod as ComponentType<object>)
      })
    )
    return (props: object) => (Loaded ? createElement(Loaded, props) : null)
  }
}))

beforeAll(async () => {
  await Promise.all(lazy)
})

const PUBLISHED_SLUGS = [
  "australian-grand-prix-2027-f1-2027",
  "austrian-grand-prix-2027-f1-2027",
  "azerbaijan-grand-prix-2027-f1-2027",
  "italian-grand-prix-2027-f1-2027",
  "japanese-grand-prix-2027-f1-2027"
]

/** A 2027 race page whose slug is the given one, with no session times. */
function pageFor(slug: string, over: Record<string, unknown> = {}) {
  const base = nascarRepoRace(nascarWeekends()[0].slug)!
  const race = {
    ...base,
    slug,
    series: { ...base.series, slug: "f1", name: "Formula 1" },
    weekend_start: "2027-07-02T08:00:00.000Z",
    weekend_end: "2027-07-04T16:00:00.000Z",
    date: "2027-07-04T13:00:00.000Z",
    ...over
  }
  const content = loadRacePageContent(race as never)
  return renderToStaticMarkup(
    createElement(RaceDetailsPage, {
      race: race as never,
      showHero: false,
      ticketListings: "empty",
      tickets: { tickets: [], packages: [] } as never,
      travelContent: content.travelContent,
      hubHasTravel: content.hubHasTravel,
      raceFacts: null,
      scheduleSessions: []
    })
  )
}

const text = (markup: string) =>
  markup
    .replace(/<style[\s\S]*?<\/style>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, " ")

const occurrences = (haystack: string, needle: string) =>
  haystack.split(needle).length - 1

describe("the published 2027 session-times note", () => {
  it.each(PUBLISHED_SLUGS)("renders once on %s", slug => {
    const note = published2027SessionTimesNote(slug)
    expect(note, slug).toBeTruthy()
    const out = pageFor(slug)
    expect(occurrences(text(out), note as string)).toBe(1)
    expect(occurrences(out, "data-session-times-note")).toBeLessThanOrEqual(1)
  })

  it("keeps the data-session-times-note paragraph, once, when the weekend block has no sentence of its own", () => {
    const slug = "austrian-grand-prix-2027-f1-2027"
    const note = published2027SessionTimesNote(slug) as string
    const out = pageFor(slug, {
      date: null,
      weekend_start: null,
      weekend_end: null
    })
    expect(occurrences(out, "data-session-times-note")).toBe(1)
    expect(occurrences(text(out), note)).toBe(1)
  })

  it("renders once on a MotoGP 2027 page", () => {
    const slug = "german-motogp-2027"
    const note = published2027SessionTimesNote(slug)
    expect(note).toBeTruthy()
    expect(occurrences(text(pageFor(slug)), note as string)).toBe(1)
  })
})
