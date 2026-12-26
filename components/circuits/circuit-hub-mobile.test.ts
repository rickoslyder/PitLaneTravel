import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { CircuitHubView } from "@/components/circuits/circuit-hub-view"
import {
  buildCircuitHub,
  type CircuitHubInput,
  type HubRaceInput
} from "@/lib/circuit-hub-data"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() })
}))

const STAMP = new Date("2026-01-01T00:00:00.000Z")
const F1 = { slug: "f1", name: "Formula 1", sortOrder: 0 }

function render(name: string, races: HubRaceInput[]): string {
  const input = {
    circuit: {
      series: [F1],
      id: "circuit-1",
      name,
      location: "Monte Carlo",
      country: "Monaco",
      latitude: "43.7347000",
      longitude: "7.4206000",
      imageUrl: null,
      trackMapUrl: null,
      timezoneId: "Europe/Monaco",
      timezoneName: null,
      openf1Key: null,
      openf1ShortName: null,
      websiteUrl: null,
      createdAt: STAMP,
      updatedAt: STAMP
    },
    races,
    grandstands: [],
    locations: [],
    transport: [],
    now: new Date("2026-11-28T12:00:00.000Z")
  } as unknown as CircuitHubInput
  return renderToStaticMarkup(
    createElement(CircuitHubView, { hub: buildCircuitHub(input) })
  )
}

const monacoRace: HubRaceInput = {
  id: "race-monaco-2027",
  name: "Monaco Grand Prix 2027",
  slug: "monaco-grand-prix-2027-f1-2027",
  season: 2027,
  date: "2027-06-06T00:00:00.000Z",
  weekend_start: "2027-06-04T00:00:00.000Z",
  weekend_end: "2027-06-06T00:00:00.000Z",
  status: "upcoming",
  is_sprint_weekend: false,
  series: { slug: "f1", name: "Formula 1" }
}

const HUBS = [
  ["Circuit de Monaco", monacoRace],
  [
    "Silverstone Circuit",
    {
      ...monacoRace,
      id: "race-british-2027",
      name: "British Grand Prix 2027",
      slug: "british-grand-prix-2027-f1-2027"
    }
  ]
] as const

const css = readFileSync(
  path.join(process.cwd(), "styles/circuit-hub.css"),
  "utf8"
)

function rule(selector: string): string {
  const escaped = selector.replace(/[.[\]()*+?^$|\\]/g, "\\$&")
  const match = css.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{([^}]*)\\}`))
  expect(match, selector).not.toBeNull()
  return match![1]
}

describe.each(HUBS)("circuit hub mobile polish: %s", (name, race) => {
  const html = render(name, [race])

  it("keeps key facts a valid description list", () => {
    const list = html.match(/<dl class="ch-tiles"[^>]*>([\s\S]*?)<\/dl>/)
    expect(list).not.toBeNull()
    const body = list![1]
    // Every direct child of the list is a tile.
    const tiles = [
      ...body.matchAll(/<div class="ch-tile"[^>]*>([\s\S]*?)<\/div>/g)
    ]
    expect(tiles.length).toBeGreaterThan(0)
    // No tile wraps its terms in another div, so the only divs are the tiles.
    expect(body.match(/<div/g)?.length).toBe(tiles.length)
    for (const [, inner] of tiles) {
      // Only dt and dd sit directly in a tile: strip them and nothing is left.
      const rest = inner
        .replace(/<dt>[\s\S]*?<\/dt>/g, "")
        .replace(/<dd[^>]*>[\s\S]*?<\/dd>/g, "")
      expect(rest.trim()).toBe("")
      expect(inner.match(/<dt>/g)?.length).toBe(1)
    }
    // The icon is decorative and lives inside the term.
    expect(body).toMatch(/<dt><span class="ch-icon"[^>]*aria-hidden="true"/)
  })

  it("names the hero call to action by its visible text", () => {
    const link = html.match(/<a [^>]*class="ch-cta"[^>]*>/)
    expect(link).not.toBeNull()
    expect(link![0]).not.toContain("aria-label")
    expect(link![0]).toContain("data-circuit-hero-cta")
    expect(html).toMatch(/class="ch-cta"[^>]*>Plan this race weekend</)
  })

  it("shows the races list with neutral series chips", () => {
    expect(html).toContain('data-series-badge="neutral"')
    expect(html).not.toMatch(/<span[^>]*style="[^"]*background-color/)
    expect(html).not.toMatch(/#e10600/i)
  })
})

describe("circuit hub stylesheet", () => {
  it("lays a tile out with the icon pulled left of the term and value", () => {
    const tile = rule(".ch-tile")
    expect(tile).toContain("position: relative")
    expect(tile).not.toContain("display: flex")
    expect(rule(".ch-tile dt .ch-icon")).toContain("position: absolute")
  })

  it("outlines the hero call to action instead of filling it copper", () => {
    const cta = rule(".ch-cta")
    expect(cta).toContain("background: transparent")
    expect(cta).not.toContain("var(--ch-copper)")
    expect(cta).toMatch(/min-height:\s*2\.75rem/)
    expect(rule(".ch-cta:hover")).not.toContain("#e6b78e")
  })

  it("makes the grandstand guide a copper text link", () => {
    expect(css).not.toContain("data-primary")
    const link = rule(".ch-action[data-text-link]")
    expect(link).toContain("background: transparent")
    expect(link).toContain("color: var(--brand-text)")
    expect(link).toContain("text-decoration: underline")
    const view = readFileSync(
      path.join(process.cwd(), "components/circuits/circuit-hub-view.tsx"),
      "utf8"
    )
    expect(view).toContain('data-text-link=""')
    expect(view).not.toContain('data-primary=""')
    expect(view).toContain("Full Formula 1 grandstand guide")
  })
})
