import { createElement, type ReactElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { CIRCUIT_HUB_SUBSECTION_LABELS } from "@/lib/circuit-hub-data"
import { CircuitPicker } from "@/components/circuits/circuit-picker"
import { INDYCAR_VENUES } from "@/content/indycar-venues"
import type { IndyCarVenue } from "@/content/indycar-venues/types"
import { IndyCarAtAGlance } from "./indycar-at-a-glance"
import { IndyCarCircuitBlock } from "./indycar-circuit-block"
import { IndyCarFanTips } from "./indycar-fan-tips"
import { IndyCarFaq } from "./indycar-faq"
import { seriesGrandstandsLabel } from "./indycar-format"
import { IndyCarGettingThere } from "./indycar-getting-there"
import { withIndyCarFaqJsonLd } from "./indycar-json-ld"
import {
  IndyCarRaceSummary,
  IndyCarRaceSummaryCard
} from "./indycar-race-summary"
import { IndyCarSources } from "./indycar-sources"
import { IndyCarVenuePhotos } from "./indycar-venue-photos"
import {
  IndyCarVenuePicker,
  indyCarPickerOptions
} from "./indycar-venue-picker"
import { IndyCarWeekendSchedule } from "./indycar-weekend-schedule"
import { IndyCarWhatToBring } from "./indycar-what-to-bring"
import { IndyCarWhereToWatch } from "./indycar-where-to-watch"
import {
  FIXTURE_PENDING,
  FIXTURE_SLUG,
  FIXTURE_VENUE
} from "./indycar-venue.test-data"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() })
}))

const render = (element: ReactElement) => renderToStaticMarkup(element)
const PENDING_WITH_DATA: IndyCarVenue = { ...FIXTURE_VENUE, status: "pending" }

describe("IndyCarAtAGlance", () => {
  const html = render(createElement(IndyCarAtAGlance, { venue: FIXTURE_VENUE }))

  it("shows the event, weekend, race days and each fact", () => {
    expect(html).toContain("Fixture 200 Presented by Example")
    expect(html).toContain("July 16–18, 2027")
    expect(html).toContain("July 17, 2027 and July 18, 2027")
    expect(html).toContain("Race days")
    expect(html).toContain("Road course")
    expect(html).toContain("14")
    expect(html).toContain("55")
    expect(html).toContain("1984")
    expect(html).toContain("About 60,000 on race day")
    expect(html).toContain("From $45 for a general admission day")
    expect(html).toContain("Children 12 and under are free with an adult")
  })

  it("lists where the facts came from, with 44px links", () => {
    expect(html).toContain("Where these facts come from")
    expect(html).toContain('href="https://example.com/length"')
    expect(html).toContain("min-h-11")
  })

  it("lays out two tiles a row on a phone with no fixed widths", () => {
    expect(html).toContain("grid-cols-2")
    expect(html).not.toMatch(/\bw-\[\d+px\]/)
    expect(html).not.toMatch(/\bmin-w-\[\d+px\]/)
  })

  it("leaves out facts that are missing and renders nothing when none exist", () => {
    const partial = render(
      createElement(IndyCarAtAGlance, {
        venue: {
          ...FIXTURE_PENDING,
          status: "built",
          atAGlance: {
            turns: { value: 9, sourceUrl: "https://example.com/t" },
            laps: null,
            kidsPolicyText: { value: "  ", sourceUrl: "https://example.com/k" }
          }
        }
      })
    )
    expect(partial).toContain("Turns")
    expect(partial).not.toContain("Laps")
    expect(partial).not.toContain("Kids")
    expect(partial).not.toContain("null")
    expect(
      render(
        createElement(IndyCarAtAGlance, {
          venue: { ...FIXTURE_PENDING, status: "built" }
        })
      )
    ).toBe("")
  })

  it("drops the source list in compact mode", () => {
    const compact = render(
      createElement(IndyCarAtAGlance, {
        venue: FIXTURE_VENUE,
        compact: true,
        headingLevel: "plain"
      })
    )
    expect(compact).not.toContain("Where these facts come from")
    expect(compact).toContain("Lap length")
  })
})

describe("distances", () => {
  it("shows kilometres with miles through the shared helper", () => {
    const html = render(
      createElement(IndyCarAtAGlance, { venue: FIXTURE_VENUE })
    )
    // Under 5 miles the helper rounds to the nearest half mile; from 5 up, whole miles.
    expect(html).toContain("5.807 km (3.5 mi)")
    expect(html).toContain("321.9 km (200 mi)")
  })

  it("keeps the official kilometre figure as given", () => {
    const html = render(
      createElement(IndyCarAtAGlance, {
        venue: {
          ...FIXTURE_VENUE,
          atAGlance: {
            lengthKm: { value: 4.023, sourceUrl: "https://example.com/l" }
          }
        }
      })
    )
    expect(html).toContain("4.023 km (2.5 mi)")
  })
})

describe("IndyCarWhereToWatch", () => {
  const html = render(
    createElement(IndyCarWhereToWatch, { venue: FIXTURE_VENUE })
  )

  it("renders a card per area with view, cover, sun and price chips", () => {
    expect(html).toContain("Turn 1 Grandstand")
    expect(html).toContain("View: Turn 1 and the start")
    expect(html).toContain("Covered")
    expect(html).toContain("Uncovered")
    expect(html).toContain("Partly covered")
    expect(html).toContain("Sun: Full sun")
    expect(html).toContain("$$")
    expect(html).toContain("Best for: Groups on a budget")
    expect(html).toContain('href="https://example.com/stands/hillside"')
  })

  it("names the series in the grandstand label and leaves the shared label alone", () => {
    expect(html).toContain('aria-label="IndyCar grandstands"')
    expect(seriesGrandstandsLabel()).toBe(
      CIRCUIT_HUB_SUBSECTION_LABELS.grandstands.replace("Formula 1", "IndyCar")
    )
    expect(CIRCUIT_HUB_SUBSECTION_LABELS.grandstands).toBe(
      "Formula 1 grandstands"
    )
  })

  it("shows a bare card without empty chips", () => {
    const bare = render(
      createElement(IndyCarWhereToWatch, {
        venue: {
          ...FIXTURE_VENUE,
          whereToWatch: [
            { name: "Infield Walk-up", sourceUrl: "https://example.com/x" }
          ]
        }
      })
    )
    expect(bare).toContain("Infield Walk-up")
    expect(bare).not.toContain('<ul class="flex flex-wrap')
    expect(bare).not.toContain("Best for")
  })

  it("keeps the first cards, without sources, in compact mode", () => {
    const compact = render(
      createElement(IndyCarWhereToWatch, {
        venue: FIXTURE_VENUE,
        compact: true,
        headingLevel: "plain"
      })
    )
    expect(compact).toContain("Pit Straight Club")
    expect(compact).not.toContain("Infield Walk-up")
    expect(compact).not.toContain("Source:")
    expect(compact).not.toContain("Best for")
  })

  it("renders nothing without cards", () => {
    expect(
      render(
        createElement(IndyCarWhereToWatch, {
          venue: { ...FIXTURE_VENUE, whereToWatch: [] }
        })
      )
    ).toBe("")
  })
})

describe("IndyCarWeekendSchedule", () => {
  it("renders day cards in US date format with the status line", () => {
    const html = render(
      createElement(IndyCarWeekendSchedule, { venue: FIXTURE_VENUE })
    )
    expect(html).toContain("Session times not yet published")
    expect(html).toContain("July 16, 2027")
    expect(html).toContain("July 17, 2027")
    expect(html).toContain("10:30 a.m.")
    expect(html).toContain("Paddock open")
    expect(html).toContain("Practice")
  })

  it("shows the status line alone when no sessions are published", () => {
    const html = render(
      createElement(IndyCarWeekendSchedule, {
        venue: {
          ...FIXTURE_VENUE,
          weekendSchedule: {
            scheduleStatusText: "Session times not yet published",
            days: []
          }
        }
      })
    )
    expect(html).toContain("Session times not yet published")
    expect(html).not.toContain("data-indycar-schedule")
  })

  it("renders nothing without days or status", () => {
    expect(
      render(
        createElement(IndyCarWeekendSchedule, {
          venue: { ...FIXTURE_VENUE, weekendSchedule: { days: [] } }
        })
      )
    ).toBe("")
  })
})

describe("IndyCarWhatToBring", () => {
  it("renders allowed and not allowed cards with the bag rule", () => {
    const html = render(
      createElement(IndyCarWhatToBring, { venue: FIXTURE_VENUE })
    )
    expect(html).toContain('data-bring="allowed"')
    expect(html).toContain('data-bring="not-allowed"')
    expect(html).toContain("Ear protection")
    expect(html).toContain("Glass bottles")
    expect(html).toContain("Bags up to 12 x 12 x 6 inches")
    expect(html).toContain("sm:grid-cols-2")
    expect(html).toContain('href="https://example.com/policies"')
  })

  it("trims lists in compact mode", () => {
    const html = render(
      createElement(IndyCarWhatToBring, {
        venue: {
          ...FIXTURE_VENUE,
          whatToBring: {
            allowed: ["a1", "a2", "a3", "a4", "a5", "a6"],
            sourceUrl: "https://example.com/p"
          }
        },
        compact: true,
        headingLevel: "plain"
      })
    )
    expect(html).toContain("a4")
    expect(html).not.toContain("a5")
    expect(html).not.toContain('data-bring="not-allowed"')
  })
})

describe("IndyCarFaq, fan tips, getting there, sources, photos", () => {
  it("renders FAQ cards", () => {
    const html = render(createElement(IndyCarFaq, { venue: FIXTURE_VENUE }))
    expect(html).toContain("Can I bring a cooler to the IndyCar race?")
    expect(html).toContain("Yes, on site, on a first-come basis.")
  })

  it("renders dated fan tips with their source", () => {
    const html = render(createElement(IndyCarFanTips, { venue: FIXTURE_VENUE }))
    expect(html).toContain("Arrive before 9 a.m.")
    expect(html).toContain("Venue visitor guide, May 12, 2027")
    expect(html).toContain('href="https://example.com/tips"')
  })

  it("renders getting-there cards", () => {
    const html = render(
      createElement(IndyCarGettingThere, { venue: FIXTURE_VENUE })
    )
    expect(html).toContain("Park and walk")
  })

  it("renders sources with their checked date", () => {
    const html = render(createElement(IndyCarSources, { venue: FIXTURE_VENUE }))
    expect(html).toContain("Show sources (1)")
    expect(html).toContain("checked May 12, 2027")
    expect(html).toContain('href="https://example.com/guide"')
  })

  it("renders photographs with a small credit, and nothing without photos", () => {
    const html = render(
      createElement(IndyCarVenuePhotos, { venue: FIXTURE_VENUE })
    )
    expect(html).toContain('alt="Cars through the first corner"')
    expect(html).toContain('class="attribution pt-1"')
    expect(html).toContain("Example Photographer")
    expect(
      render(
        createElement(IndyCarVenuePhotos, {
          venue: { ...FIXTURE_VENUE, photos: [] }
        })
      )
    ).toBe("")
  })

  it("renders nothing for each section when its data is absent", () => {
    const bare: IndyCarVenue = { ...FIXTURE_PENDING, status: "built" }
    for (const component of [
      IndyCarFaq,
      IndyCarFanTips,
      IndyCarGettingThere,
      IndyCarSources,
      IndyCarVenuePhotos,
      IndyCarWeekendSchedule,
      IndyCarWhatToBring,
      IndyCarWhereToWatch
    ]) {
      expect(render(createElement(component, { venue: bare }))).toBe("")
    }
  })
})

describe("IndyCarVenuePicker", () => {
  it("lists every registered venue, built or not, in name order", () => {
    const options = indyCarPickerOptions()
    expect(options).toHaveLength(INDYCAR_VENUES.length)
    expect(options.map(option => option.name)).toEqual(
      [...options.map(option => option.name)].sort((a, b) =>
        a.localeCompare(b, "en-US")
      )
    )
    for (const option of options) {
      expect(option.path).toBe(`/circuits/${option.slug}`)
      expect(option.name).not.toMatch(/coming soon/i)
    }
  })

  it("sends a built venue to its IndyCar block", () => {
    const options = indyCarPickerOptions([FIXTURE_VENUE, FIXTURE_PENDING])
    expect(options[0].path).toBe(`/circuits/${FIXTURE_SLUG}#indycar`)
  })

  it("renders a labelled, 44px select with its own id", () => {
    const html = render(
      createElement(IndyCarVenuePicker, {
        currentSlug: FIXTURE_SLUG,
        venues: [FIXTURE_VENUE]
      })
    )
    expect(html).toContain("Choose an IndyCar venue")
    expect(html).toContain('id="indycar-venue-picker"')
    expect(html).toContain("min-h-11")
    expect(html).not.toContain('id="circuit-picker"')
  })

  it("leaves the circuit picker as it was by default", () => {
    const html = render(
      createElement(CircuitPicker, {
        circuits: [{ name: "A", slug: "a", path: "/circuits/a" }],
        currentSlug: "a"
      })
    )
    expect(html).toContain('id="circuit-picker"')
    expect(html).toContain("Choose a circuit")
  })
})

describe("IndyCarCircuitBlock", () => {
  it("renders every section for a built venue", () => {
    const html = render(
      createElement(IndyCarCircuitBlock, { venue: FIXTURE_VENUE })
    )
    expect(html).toContain('id="indycar"')
    expect(html).toContain("IndyCar at Fixture Speedway")
    for (const id of [
      "indycar-at-a-glance",
      "indycar-where-to-watch",
      "indycar-schedule",
      "indycar-what-to-bring",
      "indycar-getting-there",
      "indycar-fan-tips",
      "indycar-faq",
      "indycar-sources"
    ]) {
      expect(html, id).toContain(`id="${id}"`)
    }
    expect(html).not.toContain("data-indycar-scope")
  })

  it("says it covers IndyCar only at a shared circuit", () => {
    const html = render(
      createElement(IndyCarCircuitBlock, {
        venue: FIXTURE_VENUE,
        otherSeries: ["Formula 1", "MotoGP"]
      })
    )
    expect(html).toContain("This section covers IndyCar only.")
    expect(html).toContain("Formula 1 and MotoGP race here too")
  })

  it("renders nothing for a pending venue, with or without data", () => {
    expect(
      render(createElement(IndyCarCircuitBlock, { venue: FIXTURE_PENDING }))
    ).toBe("")
    expect(
      render(createElement(IndyCarCircuitBlock, { venue: PENDING_WITH_DATA }))
    ).toBe("")
    expect(render(createElement(IndyCarCircuitBlock, { venue: null }))).toBe("")
  })

  it("renders nothing for every registered venue while all are pending", () => {
    for (const venue of INDYCAR_VENUES) {
      expect(
        render(createElement(IndyCarCircuitBlock, { venue })),
        venue.slug
      ).toBe("")
    }
  })
})

describe("IndyCar race page summary", () => {
  it("shows the strip, a short watch and bring summary and links to the circuit page", () => {
    const html = render(
      createElement(IndyCarRaceSummaryCard, { venue: FIXTURE_VENUE })
    )
    expect(html).toContain("IndyCar at Fixture Speedway")
    expect(html).toContain("5.807 km (3.5 mi)")
    expect(html).toContain("Turn 1 Grandstand")
    expect(html).toContain("Ear protection")
    expect(html).toContain(`href="/circuits/${FIXTURE_SLUG}#indycar"`)
    expect(html).toContain(
      `href="/circuits/${FIXTURE_SLUG}#indycar-where-to-watch"`
    )
    expect(html).toContain(
      `href="/circuits/${FIXTURE_SLUG}#indycar-what-to-bring"`
    )
    expect(html).not.toContain("/go/")
    expect(html).not.toContain("/api/redirect/")
  })

  it("renders nothing for a pending venue", () => {
    expect(
      render(createElement(IndyCarRaceSummaryCard, { venue: FIXTURE_PENDING }))
    ).toBe("")
    expect(
      render(
        createElement(IndyCarRaceSummaryCard, { venue: PENDING_WITH_DATA })
      )
    ).toBe("")
  })

  it("renders nothing for real races while every venue is pending", () => {
    expect(
      render(
        createElement(IndyCarRaceSummary, {
          seriesSlug: "indycar",
          season: 2027,
          circuitHubPath: "/circuits/road-america"
        })
      )
    ).toBe("")
    expect(
      render(
        createElement(IndyCarRaceSummary, {
          seriesSlug: "f1",
          season: 2027,
          circuitHubPath: "/circuits/circuit-de-barcelona-catalunya"
        })
      )
    ).toBe("")
  })
})

describe("withIndyCarFaqJsonLd", () => {
  const place = { "@type": "Place", "@id": "x#hero" }
  const faq = {
    "@type": "FAQPage",
    "@id": "x#faq",
    mainEntity: [{ "@type": "Question", name: "Existing?" }]
  }

  it("appends IndyCar questions to the existing FAQPage and keeps the rest", () => {
    const output = withIndyCarFaqJsonLd(
      [place, faq],
      FIXTURE_VENUE,
      "/circuits/fixture-speedway"
    )
    expect(output).toHaveLength(2)
    expect(output[0]).toEqual(place)
    const entities = output[1].mainEntity as Array<Record<string, unknown>>
    expect(entities.map(entity => entity.name)).toEqual([
      "Existing?",
      "Can I bring a cooler to the IndyCar race?",
      "Is there parking?"
    ])
    expect(faq.mainEntity).toHaveLength(1)
  })

  it("adds a FAQPage when the circuit has none", () => {
    const output = withIndyCarFaqJsonLd(
      [place],
      FIXTURE_VENUE,
      "/circuits/fixture-speedway"
    )
    expect(output).toHaveLength(2)
    expect(output[1]["@type"]).toBe("FAQPage")
    expect(String(output[1]["@id"])).toMatch(
      /\/circuits\/fixture-speedway#faq$/
    )
  })

  it("changes nothing for a pending venue or one without questions", () => {
    const input = [place, faq]
    expect(withIndyCarFaqJsonLd(input, FIXTURE_PENDING, "/circuits/x")).toEqual(
      input
    )
    expect(
      withIndyCarFaqJsonLd(input, PENDING_WITH_DATA, "/circuits/x")
    ).toEqual(input)
    expect(withIndyCarFaqJsonLd(input, null, "/circuits/x")).toEqual(input)
    expect(
      withIndyCarFaqJsonLd(input, { ...FIXTURE_VENUE, faq: [] }, "/circuits/x")
    ).toEqual(input)
  })
})
