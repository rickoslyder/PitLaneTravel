import { createElement, type ComponentType } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { beforeAll, describe, expect, it, vi } from "vitest"
import {
  NascarWeekendGuide,
  type NascarGuidePart
} from "@/components/nascar/nascar-weekend-guide"
import { RaceHero } from "@/components/races/hero/RaceHero"
import { RaceDetailsPage } from "@/components/races/RaceDetailsPage"
import { loadRacePageContent } from "@/lib/load-race-page-content"
import { nascarHasAreas, nascarHeroForRaceRow } from "@/lib/nascar/race-page"
import { nascarRepoRace } from "@/lib/nascar/repo-race"
import { nascarWeekends } from "@/lib/nascar/weekends"
import type { NascarWeekend } from "@/lib/nascar/types"

/** The lazy sections of the race page, loaded before the first render. */
const lazy = vi.hoisted(() => {
  // Modules the page imports read these at load; nothing here calls out.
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

const PARTS: readonly NascarGuidePart[] = [
  "glance",
  "weekend",
  "tickets",
  "seats",
  "travel",
  "track",
  "sources"
]

function page(
  weekend: NascarWeekend,
  tickets = { tickets: [] as object[], packages: [] as object[] }
) {
  const race = nascarRepoRace(weekend.slug)!
  const content = loadRacePageContent(race as never)
  return renderToStaticMarkup(
    createElement(RaceDetailsPage, {
      race: race as never,
      showHero: false,
      ticketListings: "empty",
      tickets: tickets as never,
      nascarWeekendSlug: weekend.slug,
      nascarSeatAreas: nascarHasAreas(weekend),
      travelContent: content.travelContent,
      hubHasTravel: content.hubHasTravel,
      raceFacts: content.raceFacts,
      scheduleSessions: content.scheduleSessions
    })
  )
}

function hero(weekend: NascarWeekend) {
  const race = nascarRepoRace(weekend.slug)!
  return renderToStaticMarkup(
    createElement(RaceHero, {
      race: race as never,
      ticketListings: "empty",
      venue: nascarHeroForRaceRow(race as never)
    })
  )
}

const text = (markup: string) =>
  markup
    .replace(/<style[\s\S]*?<\/style>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim()

const headings = (markup: string) =>
  [...markup.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map(match =>
    text(match[2])
  )

/** From a shared section's opening tag to the next shared section. */
function section(markup: string, id: string) {
  const start = markup.indexOf(`data-race-section="${id}"`)
  expect(start, id).toBeGreaterThan(-1)
  const next = markup.indexOf("data-race-section=", start + 20)
  return markup.slice(start, next === -1 ? undefined : next)
}

const repeated = (values: readonly string[]) =>
  values.filter((value, index) => values.indexOf(value) !== index)

describe("NASCAR race page", () => {
  it.each(nascarWeekends().map(weekend => [weekend.slug, weekend] as const))(
    "%s has each heading and anchor once and keeps every guide block",
    (_slug, weekend) => {
      const out = page(weekend)
      const titles = headings(out)
      expect(titles.filter(title => title === "At a glance")).toHaveLength(1)
      expect(titles.filter(title => title === "The race weekend")).toHaveLength(
        1
      )
      expect(repeated(titles)).toEqual([])
      expect(
        repeated([...out.matchAll(/ id="([^"]+)"/g)].map(match => match[1]))
      ).toEqual([])
      for (const part of PARTS) {
        const block = renderToStaticMarkup(
          createElement(NascarWeekendGuide, {
            weekendSlug: weekend.slug,
            part
          })
        )
        expect(out.includes(block), part).toBe(true)
      }
    }
  )

  it("shows one Campspot link and one disclosure on every camping weekend", () => {
    for (const weekend of nascarWeekends()) {
      const out = page(weekend)
      const expected = weekend.venue.circuitType === "street" ? 0 : 1
      expect(
        (out.match(/data-campspot-camping=""/g) ?? []).length,
        weekend.slug
      ).toBe(expected)
      expect(
        (out.match(/aria-label="Affiliate disclosure"/g) ?? []).length,
        weekend.slug
      ).toBe(expected)
    }
  })

  it("names the Daytona ticket seller in the Tickets section, as the hero does", () => {
    const daytona = nascarWeekends().find(
      weekend => weekend.slug === "daytona-500-nascar-2027"
    )!
    const tickets = section(page(daytona), "tickets")
    expect(tickets).toContain('data-ticket-state="seller"')
    expect(text(tickets)).toContain(
      "Tickets are sold by Daytona International Speedway"
    )
    expect(text(tickets)).not.toContain("Tickets aren")
  })

  it("agrees on the ticket seller or status in hero, key facts and Tickets", () => {
    let sellers = 0
    let checked = 0
    for (const weekend of nascarWeekends()) {
      const out = page(weekend)
      const top = hero(weekend)
      const facts = section(out, "glance")
      const tickets = section(out, "tickets")
      const factsRow = facts.match(
        /data-glance-ticket-status="">([\s\S]*?)<\/div>/
      )?.[1]
      expect(factsRow, weekend.slug).toBeDefined()
      const venue = weekend.venue.track.name
      if (weekend.slug === "cracker-barrel-400-nascar-2027") {
        checked += 1
        expect(text(factsRow!)).toContain("On sale (checked December 15, 2026)")
        expect(text(tickets)).toContain("On sale (checked December 15, 2026)")
        expect(text(top)).toContain("Tickets on sale")
        expect(out).not.toContain("Tickets are sold by")
        continue
      }
      sellers += 1
      const sentence = `Tickets are sold by ${venue}`
      for (const [where, markup] of [
        ["hero", top],
        ["key facts", factsRow!],
        ["tickets", tickets]
      ]) {
        expect(text(markup), `${weekend.slug} ${where}`).toContain(sentence)
        const link = markup.match(
          /Tickets are sold by (?:<!-- -->)?<a href="([^"]+)"/
        )?.[1]
        expect(link, `${weekend.slug} ${where}`).toBe(
          (weekend.venue.track.ticketsUrl ??
            weekend.venue.track.siteUrl)!.replace(/&/g, "&amp;")
        )
      }
      expect(text(tickets)).not.toContain("Tickets aren")
    }
    expect([sellers, checked]).toEqual([37, 1])
  })

  it("names no seller in the key facts when the catalogue holds rows", () => {
    const daytona = nascarWeekends().find(
      weekend => weekend.slug === "daytona-500-nascar-2027"
    )!
    const out = page(daytona, {
      tickets: [],
      packages: [{ id: "p1", name: "Weekend package" }]
    })
    expect(section(out, "glance")).not.toContain("Tickets are sold by")
  })
})
