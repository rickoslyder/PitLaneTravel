import { createElement, type ReactElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { CIRCUIT_HUB_SUBSECTION_LABELS } from "@/lib/circuit-hub-data"
import { FORBIDDEN_PUBLIC_COPY } from "@/lib/public-content-hygiene"
import { CircuitPicker } from "@/components/circuits/circuit-picker"
import { INDYCAR_VENUES, getBuiltIndyCarVenue } from "@/content/indycar-venues"
import {
  IMS_FIRST_TIMER_GUIDE_PATH,
  IMS_OPEN_TEST_TEXT,
  SHOW_IMS_OPEN_TEST_ON_RACE_PAGE
} from "@/content/indycar-venues/indianapolis-motor-speedway"
import type { IndyCarBlock, IndyCarVenue } from "@/content/indycar-venues/types"
import { IndyCarAtAGlance } from "./indycar-at-a-glance"
import { IndyCarBlocks } from "./indycar-blocks"
import { IndyCarCircuitBlock } from "./indycar-circuit-block"
import { IndyCarFanReports } from "./indycar-fan-reports"
import { IndyCarFaq } from "./indycar-faq"
import { seriesGrandstandsLabel } from "./indycar-format"
import { indyCarHeroModel } from "./indycar-hero-model"
import { withIndyCarFaqJsonLd } from "./indycar-json-ld"
import { IndyCarRaceSummary, IndyCarRaceTemplate } from "./indycar-race-summary"
import { IndyCarSources } from "./indycar-sources"
import { indyCarPlainText, IndyCarText } from "./indycar-text"
import { IndyCarVenuePhotos } from "./indycar-venue-photos"
import {
  IndyCarVenuePicker,
  indyCarPickerOptions
} from "./indycar-venue-picker"
import {
  FIXTURE_PENDING,
  FIXTURE_SLUG,
  FIXTURE_VENUE
} from "./indycar-venue.test-data"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() })
}))

const render = (element: ReactElement) => renderToStaticMarkup(element)
const page = FIXTURE_VENUE.racePage!
const guide = FIXTURE_VENUE.circuitGuide!
const block = (kind: string) =>
  page.summary.blocks
    .concat(
      page.schedule.blocks,
      page.tickets.blocks,
      page.whereToSit.blocks,
      page.whatToBring.blocks,
      page.raceDayTips.blocks
    )
    .find(item => kind in item)!
const withBlock = (value: IndyCarBlock): IndyCarVenue => ({
  ...FIXTURE_PENDING,
  status: "built",
  racePage: { ...page, summary: { ...page.summary, blocks: [value] } }
})

describe("IndyCarText", () => {
  it("renders plain text, site links in the same tab and other links in a new tab", () => {
    const html = render(
      createElement(IndyCarText, {
        text: [
          "See the ",
          { text: "guide", url: "/guides/example" },
          " and the ",
          { text: "official page", url: "https://example.com/page" },
          "."
        ]
      })
    )
    expect(html).toBe(
      'See the <a class="underline underline-offset-4" href="/guides/example">guide</a> and the <a href="https://example.com/page" target="_blank" rel="noopener noreferrer" class="underline underline-offset-4">official page</a>.'
    )
    expect(render(createElement(IndyCarText, { text: "Plain" }))).toBe("Plain")
  })

  it("gives the text without markup for structured data", () => {
    expect(
      indyCarPlainText([
        "Yes. See the ",
        { text: "parking page", url: "https://example.com/parking" },
        "."
      ])
    ).toBe("Yes. See the parking page.")
  })
})

describe("IndyCarBlocks", () => {
  it("renders paragraphs, with a bold lead-in and with a link", () => {
    const html = render(
      createElement(IndyCarBlocks, {
        blocks: [page.whereToSit.blocks[0], page.whatToBring.blocks[0]]
      })
    )
    expect(html).toContain(
      "<strong>Still on sale on May 12, 2027.</strong> Prices are per seat."
    )
    expect(html).toContain(
      `The full list is in the <a class="underline underline-offset-4" href="/guides/fixture-2027-first-timer-guide">first-timer guide</a>.`
    )
  })

  it("renders a list under its title, with plain items and led items", () => {
    const html = render(
      createElement(IndyCarBlocks, {
        blocks: [page.tickets.blocks[2], guide.trackFacts.blocks[0]]
      })
    )
    expect(html).toContain("Good to know:")
    expect(html).toContain("<li>A child ticket is free.</li>")
    expect(html).toContain("<strong>Layout:</strong> 2.5-mile oval.")
  })

  it("renders a table with a header row and a labelled first cell", () => {
    const html = render(
      createElement(IndyCarBlocks, { blocks: [page.tickets.blocks[1]] })
    )
    expect(html).toContain('<caption class="sr-only">IndyCar</caption>')
    expect(html).toMatch(/<th role="columnheader" scope="col"[^>]*>Price<\/th>/)
    expect(html).toContain('<th role="rowheader" scope="row"')
    expect(html).toMatch(/<td role="cell" data-l="Price"[^>]*>US\$55<\/td>/)
  })

  it("renders a card per schedule day, with the dates as written", () => {
    const html = render(
      createElement(IndyCarBlocks, { blocks: [page.schedule.blocks[1]] })
    )
    expect(html).toContain("Friday, July 16")
    expect(html).toContain("10:30 a.m.")
    expect(html).toContain("Practice")
    expect(html).toContain("July 18, 2027")
    expect(html).toContain("Race")
    expect(
      render(createElement(IndyCarBlocks, { blocks: [{ days: [] }] }))
    ).toBe("")
  })

  it("renders a card per grandstand with its price windows and seat facts", () => {
    const html = render(
      createElement(IndyCarBlocks, { blocks: [page.whereToSit.blocks[1]] })
    )
    expect(html).toContain('aria-label="IndyCar grandstands"')
    expect(html).toContain("Turn 1 Grandstand")
    expect(html).toContain("Oct 28–Jan 3")
    expect(html).toContain("US$86")
    expect(html).toContain("No cover. No seat backs.")
    expect(
      render(createElement(IndyCarBlocks, { blocks: [{ stands: [] }] }))
    ).toBe("")
  })

  it("renders tips with a bold lead-in, their source and the check date", () => {
    const html = render(
      createElement(IndyCarBlocks, { blocks: [page.raceDayTips.blocks[1]] })
    )
    expect(html).toContain(
      "<strong>Arrive early.</strong> Gates open at 7 a.m."
    )
    expect(html).toContain("Venue visitor guide, May 12, 2027")
    expect(html).toContain('href="https://example.com/tips"')
  })
})

describe("IndyCarAtAGlance", () => {
  const html = render(
    createElement(IndyCarAtAGlance, { atAGlance: page.atAGlance })
  )

  it("shows a tile per row and leaves out a blank one", () => {
    expect(html).toContain("Race day")
    expect(html).toContain("Sunday, July 18, 2027")
    expect(html).not.toContain("Laps")
    expect(html.match(/data-fact=/g)).toHaveLength(2)
  })

  it("gives a long row the full width, two tiles to a row on a phone", () => {
    expect(html).toMatch(/data-fact="Track" class="[^"]*col-span-2/)
    expect(html).toContain("grid-cols-2")
    expect(html).not.toMatch(/\bw-\[\d+px\]/)
  })

  it("shows the note with its link", () => {
    expect(html).toContain(
      '<a href="https://example.com/tickets" target="_blank" rel="noopener noreferrer" class="underline underline-offset-4">Find tickets</a> on the official site.'
    )
  })

  it("lists where the facts came from only when asked", () => {
    expect(html).not.toContain("Where these facts come from")
    const sourced = render(
      createElement(IndyCarAtAGlance, {
        atAGlance: page.atAGlance,
        showSources: true
      })
    )
    expect(sourced).toContain("Where these facts come from")
    expect(sourced).toContain("Race day: ")
    expect(sourced).toContain('href="https://example.com/day"')
    expect(sourced).toContain("min-h-11")
  })

  it("renders nothing without rows", () => {
    expect(
      render(createElement(IndyCarAtAGlance, { atAGlance: { rows: [] } }))
    ).toBe("")
  })
})

describe("FAQ, sources and fan reports", () => {
  it("renders FAQ cards, with a link inside an answer", () => {
    const html = render(createElement(IndyCarFaq, { items: page.faq }))
    expect(html).toContain("Can I bring a cooler to the IndyCar race?")
    expect(html).toContain("Yes, a soft-sided cooler.")
    expect(html).toContain(
      'Yes, on site. See the <a href="https://example.com/parking" target="_blank" rel="noopener noreferrer" class="underline underline-offset-4">parking page</a>.'
    )
    expect(render(createElement(IndyCarFaq, { items: [] }))).toBe("")
  })

  it("renders each source as written, under its publisher, then the notes", () => {
    const html = render(
      createElement(IndyCarSources, { sources: guide.sources })
    )
    expect(html).toContain("Show sources (1)")
    expect(html).toContain("Official pages, checked May 12, 2027.")
    expect(html).toContain(
      '<span class="font-medium">Fixture Speedway</span>: <a href="https://example.com/access"'
    )
    expect(html).toContain("Distances are map figures.")
    expect(
      render(
        createElement(IndyCarSources, { sources: { intro: "x", items: [] } })
      )
    ).toBe("")
  })

  it("renders fan reports as cards inside the labelled fan block", () => {
    const html = render(
      createElement(IndyCarFanReports, {
        fan: page.fansSay,
        anchorPrefix: "indycar-race"
      })
    )
    expect(html).toContain('id="indycar-race-fans-say"')
    expect(html).toContain("What fans say: Fixture 200")
    expect(html).toContain("Fan reports</span>")
    expect(html).toContain("Not official guidance</span>")
    expect(html).toContain("What fans told other fans after past races.")
    expect(html).toContain('<p class="font-semibold">Long walks</p>')
    expect(html).toContain("Fans talk about long walks.")
    expect(html).toContain(
      'Fan report · May 2026 · <a href="https://example.com/forum" target="_blank" rel="noopener noreferrer" class="underline underline-offset-4">Forum</a>, <a href="https://example.com/forum/2"'
    )
    expect(html).toContain("Based on reports from 1 fan.")
  })

  it("renders the collection notice alone where there are no reports yet", () => {
    const html = render(
      createElement(IndyCarFanReports, {
        fan: {
          key: "fans-say",
          title: "What fans say",
          intro: "We're still collecting fan reports for this race.",
          cards: []
        },
        anchorPrefix: "indycar-race"
      })
    )
    expect(html).toContain(
      "We&#x27;re still collecting fan reports for this race."
    )
    expect(html).not.toContain("Fan reports")
    expect(html).not.toContain("data-fan-report-block")
    expect(html).toContain("No fan reports yet.")
    expect(html).not.toContain("Not on PitLane Travel yet")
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
      const built =
        INDYCAR_VENUES.find(venue => venue.slug === option.slug)!.status ===
        "built"
      expect(option.path).toBe(
        `/circuits/${option.slug}${built ? "#indycar" : ""}`
      )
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
      "indycar-track-facts",
      "indycar-getting-there",
      "indycar-getting-around",
      "indycar-where-to-stay",
      "indycar-where-to-sit",
      "indycar-faq",
      "indycar-sources"
    ]) {
      expect(html, id).toContain(`id="${id}"`)
    }
    expect(html).toContain("Where these facts come from")
    expect(html).not.toContain("indycar-fans-say")
    expect(html).not.toContain("data-indycar-scope")
    expect(html).toContain('alt="Cars through the first corner"')
  })

  it("says it covers IndyCar only at a shared circuit", () => {
    const two = render(
      createElement(IndyCarCircuitBlock, {
        venue: FIXTURE_VENUE,
        otherSeries: ["Formula 1", "MotoGP"]
      })
    )
    expect(two).toContain("This section covers IndyCar only.")
    expect(two).toContain("Formula 1 and MotoGP race here too")
    const one = render(
      createElement(IndyCarCircuitBlock, {
        venue: FIXTURE_VENUE,
        otherSeries: ["NASCAR"]
      })
    )
    expect(one).toContain("NASCAR races here too")
  })

  it("renders nothing for a pending venue, with or without data, or without a guide", () => {
    expect(
      render(createElement(IndyCarCircuitBlock, { venue: FIXTURE_PENDING }))
    ).toBe("")
    expect(
      render(
        createElement(IndyCarCircuitBlock, {
          venue: { ...FIXTURE_VENUE, status: "pending" }
        })
      )
    ).toBe("")
    expect(
      render(
        createElement(IndyCarCircuitBlock, {
          venue: { ...FIXTURE_VENUE, circuitGuide: null }
        })
      )
    ).toBe("")
    expect(render(createElement(IndyCarCircuitBlock, { venue: null }))).toBe("")
  })

  it("renders nothing for the registered venues that are still pending", () => {
    for (const venue of INDYCAR_VENUES.filter(
      item => item.status === "pending"
    )) {
      expect(
        render(createElement(IndyCarCircuitBlock, { venue })),
        venue.slug
      ).toBe("")
    }
  })

  it("names the series in the grandstand label and leaves the shared label alone", () => {
    expect(seriesGrandstandsLabel()).toBe(
      CIRCUIT_HUB_SUBSECTION_LABELS.grandstands.replace("Formula 1", "IndyCar")
    )
    expect(CIRCUIT_HUB_SUBSECTION_LABELS.grandstands).toBe(
      "Formula 1 grandstands"
    )
  })
})

describe("IndyCar race page guide", () => {
  it("shows every section in order, each named by its heading, and a link to the circuit guide", () => {
    const html = render(
      createElement(IndyCarRaceTemplate, { venue: FIXTURE_VENUE })
    )
    const titles = [
      ...html.matchAll(
        /<h2 id="indycar-race-[a-z-]+-heading"[^>]*>(.*?)<\/h2>/g
      )
    ].map(m => m[1])
    expect(titles).toEqual([
      "At a glance",
      "Tickets",
      "Where to sit",
      "Getting there",
      "Race weekend",
      "Fan tips",
      "FAQ",
      "Sources and photo credits"
    ])
    for (const title of [
      "Summary",
      "Race-day tips",
      "What to bring",
      "What fans say: Fixture 200",
      "Last year&#x27;s race: 2026"
    ]) {
      expect(html, title).toContain(`>${title}</h3>`)
    }
    expect(html).not.toContain("<h1")
    expect(html).toContain(`href="/circuits/${FIXTURE_SLUG}#indycar"`)
    expect(html).not.toContain("/go/")
    expect(html).not.toContain("/api/redirect/")
  })

  it("renders nothing for a pending venue, or one without a race page", () => {
    expect(
      render(createElement(IndyCarRaceTemplate, { venue: FIXTURE_PENDING }))
    ).toBe("")
    expect(
      render(
        createElement(IndyCarRaceTemplate, {
          venue: { ...FIXTURE_VENUE, status: "pending" }
        })
      )
    ).toBe("")
    expect(
      render(
        createElement(IndyCarRaceTemplate, {
          venue: { ...FIXTURE_VENUE, racePage: null }
        })
      )
    ).toBe("")
  })

  it("renders nothing for races that are not a 2027 IndyCar race at a built venue", () => {
    const race = {
      seriesSlug: "indycar",
      season: 2027,
      circuitHubPath: `/circuits/${FIXTURE_SLUG}`
    }
    expect(render(createElement(IndyCarRaceSummary, race))).toBe("")
    expect(
      render(createElement(IndyCarRaceSummary, { ...race, seriesSlug: "f1" }))
    ).toBe("")
    expect(
      render(createElement(IndyCarRaceSummary, { ...race, season: 2026 }))
    ).toBe("")
  })
})

describe("the built guides on their pages", () => {
  const venues = INDYCAR_VENUES.filter(venue => venue.status === "built")

  it("render both halves for every built guide, in registry order", () => {
    expect(venues.map(venue => venue.slug)).toEqual([
      "streets-of-st-petersburg",
      "phoenix-raceway",
      "streets-of-arlington",
      "barber-motorsports-park",
      "streets-of-long-beach",
      "kansas-speedway",
      "indianapolis-motor-speedway-road-course",
      "indianapolis-motor-speedway",
      "streets-of-detroit",
      "world-wide-technology-raceway-gateway",
      "road-america",
      "mid-ohio-sports-car-course",
      "circuit-de-barcelona-catalunya",
      "portland-international-raceway",
      "streets-of-markham",
      "milwaukee-mile",
      "weathertech-raceway-laguna-seca"
    ])
    for (const venue of venues) {
      const racePage = render(createElement(IndyCarRaceTemplate, { venue }))
      const circuitPage = render(createElement(IndyCarCircuitBlock, { venue }))
      expect(racePage).toContain('data-indycar-race-summary=""')
      expect(circuitPage).toContain(`IndyCar at ${venue.name}`)
      for (const html of [racePage, circuitPage]) {
        const visible = html.replace(/<[^>]+>/g, " ")
        for (const { label, pattern } of FORBIDDEN_PUBLIC_COPY) {
          expect(visible, `${venue.slug}: ${label}`).not.toMatch(pattern)
        }
        expect(visible, venue.slug).not.toMatch(
          /\b(?:TBD|TODO|placeholder)\b|\/go\/|\/api\/redirect\//
        )
      }
    }
  })

  it("links the Indianapolis 500 race page to the first-timer guide and shows the Open Test line", () => {
    const html = render(
      createElement(IndyCarRaceTemplate, {
        venue: getBuiltIndyCarVenue("indianapolis-motor-speedway")!
      })
    )
    expect(html).toContain(`href="${IMS_FIRST_TIMER_GUIDE_PATH}"`)
    expect(IMS_FIRST_TIMER_GUIDE_PATH).toBe(
      "/guides/indianapolis-500-2027-first-timer-guide"
    )
    expect(html.includes(IMS_OPEN_TEST_TEXT.replace(/'/g, "&#x27;"))).toBe(
      SHOW_IMS_OPEN_TEST_ON_RACE_PAGE
    )
    expect(html).toContain("Official name")
    expect(html).toContain(
      "111th Running of the Indianapolis 500 presented by Gainbridge"
    )
    // Eight tiles, then the rows the tiles do not say.
    expect(html.match(/data-fact=/g)?.length).toBe(13)
    expect(html).toContain("Fan reports</span>")
    expect(html).toContain("Based on reports from 16 fans")
    expect(html).toContain(
      'Check the <a href="https://www.indianapolismotorspeedway.com/events/indy500/plan-ahead/parking"'
    )
    const circuit = render(
      createElement(IndyCarCircuitBlock, {
        venue: getBuiltIndyCarVenue("indianapolis-motor-speedway")!
      })
    )
    expect(circuit).toContain('id="indycar-fans-say"')
    expect(circuit).toContain("What fans say: Indianapolis road course")
    expect(circuit).toContain("Based on reports from 6 fans")
  })

  it("keeps the Barcelona guide to the three zones and the provisional schedule", () => {
    const venue = getBuiltIndyCarVenue("circuit-de-barcelona-catalunya")!
    const racePage = render(createElement(IndyCarRaceTemplate, { venue }))
    const circuitPage = render(
      createElement(IndyCarCircuitBlock, {
        venue,
        otherSeries: ["Formula 1", "MotoGP"]
      })
    )
    for (const zone of ["El Mirador", "La Recta Principal", "L&#x27;Estadi"]) {
      expect(racePage).toContain(zone)
    }
    expect(racePage).toContain("€95")
    expect(racePage).toContain("€115")
    expect(racePage).toContain("€145")
    expect(racePage).toContain("Friday, July 16")
    expect(racePage).toContain("The schedule is provisional.")
    expect(racePage).toContain("Fan reports</span>")
    expect(racePage).not.toContain("No fan reports yet.")
    expect(racePage).not.toContain("data-indycar-where-to-watch")
    expect(circuitPage).toContain("4.657 km (2.9 miles)")
    expect(circuitPage).toContain(
      "This section covers IndyCar only. Formula 1 and MotoGP race here too"
    )
    expect(circuitPage).toContain("How to get to Montmeló")
    expect(circuitPage).toContain(
      'href="https://www.indycar.com/-/media/IndyCar/Schedules/TrackMaps/Barcelona_TrackMap.jpg" target="_blank" rel="noopener noreferrer" class="underline underline-offset-4">IndyCar&#x27;s official track map</a>'
    )
    expect(circuitPage).not.toContain("indycar-fans-say")
  })

  it("links the road-course guide to the speedway's guide, in a tile and in the fan footer", () => {
    const racePage = render(
      createElement(IndyCarRaceTemplate, {
        venue: getBuiltIndyCarVenue("indianapolis-motor-speedway-road-course")!
      })
    )
    const circuitPage = render(
      createElement(IndyCarCircuitBlock, {
        venue: getBuiltIndyCarVenue("indianapolis-motor-speedway-road-course")!
      })
    )
    expect(racePage).toContain(
      '<a class="underline underline-offset-4" href="/circuits/indianapolis-motor-speedway#indycar-fans-say">Indianapolis Motor Speedway guide</a> on the Indianapolis 500 page.'
    )
    expect(circuitPage).toContain(
      '<a class="underline underline-offset-4" href="/circuits/indianapolis-motor-speedway#indycar">Indianapolis Motor Speedway guide</a>'
    )
    expect(circuitPage).toContain(
      "Airport, downtown and Speedway town distances"
    )
  })

  it("renders a link inside a list item", () => {
    const html = render(
      createElement(IndyCarRaceTemplate, {
        venue: getBuiltIndyCarVenue("road-america")!
      })
    )
    expect(html).toContain(
      'Check the <a href="https://roadamerica.tixonlinenow.com/indycar/" target="_blank" rel="noopener noreferrer" class="underline underline-offset-4">ticket store</a> for the current price.'
    )
  })
})

describe("the batch C guides on their pages", () => {
  /** Slug, the stored circuit name, the circuit type, and one line the page shows. */
  const pages: Array<[string, string, "oval" | "road", string]> = [
    [
      "kansas-speedway",
      "Kansas Speedway",
      "oval",
      "Grandstand prices: Not listed yet"
    ],
    [
      "world-wide-technology-raceway-gateway",
      "World Wide Technology Raceway (Gateway)",
      "oval",
      "Title to be announced"
    ],
    [
      "portland-international-raceway",
      "Portland International Raceway",
      "road",
      "2027: not on sale yet. No date or prices yet."
    ],
    [
      "milwaukee-mile",
      "Milwaukee Mile",
      "oval",
      "US$25 Friday, US$40 Saturday or Sunday, US$75 weekend"
    ],
    [
      "weathertech-raceway-laguna-seca",
      "WeatherTech Raceway Laguna Seca",
      "road",
      "3-day US$180"
    ]
  ]

  it("keep the place of every gap and show the oval or road-course type", () => {
    for (const [slug, circuitName, type, line] of pages) {
      const venue = getBuiltIndyCarVenue(slug)!
      const html = render(createElement(IndyCarRaceTemplate, { venue }))
      const visible = html.replace(/<[^>]+>/g, " ")
      expect(html, slug).toContain('data-tile-state="pending"')
      expect(html, slug).toContain("data-indycar-art=")
      expect(visible, slug).toContain(line)
      expect(visible, slug).not.toContain("No fan reports yet.")
      expect(visible, slug).not.toContain("Not on PitLane Travel yet")
      expect(html, slug).toContain("data-fan-report-block")
      expect(html, slug).not.toContain("/go/")
      // The cleared getting-there photograph fills its place.
      const travel = html.slice(
        html.indexOf('id="indycar-race-getting-there"'),
        html.indexOf('id="indycar-race-weekend"')
      )
      expect(travel, slug).not.toMatch(/coming soon|being drawn/i)
      expect(travel, slug).toContain("data-indycar-photo=")
      const hero = indyCarHeroModel({
        season: 2027,
        series: { slug: "indycar" },
        circuit: { name: circuitName }
      })
      expect(hero, slug).toMatchObject({
        title: venue.eventName,
        circuitType: type,
        photo: {
          src: expect.stringMatching(/^\/images\/race-cards\/.+\.webp$/)
        },
        mobilePhoto: { src: expect.stringMatching(/-mobile\.webp$/) }
      })
    }
  })
})

describe("withIndyCarFaqJsonLd", () => {
  const place = { "@type": "Place", "@id": "x#hero" }
  const faq = {
    "@type": "FAQPage",
    "@id": "x#faq",
    mainEntity: [{ "@type": "Question", name: "Existing?" }]
  }

  it("appends the circuit guide's questions to the existing FAQPage and keeps the rest", () => {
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
      "How far is the airport?"
    ])
    expect(entities[1].acceptedAnswer).toEqual({
      "@type": "Answer",
      text: "About 10 km (6 miles)."
    })
    expect(faq.mainEntity).toHaveLength(1)
  })

  it("adds a FAQPage at the IndyCar FAQ anchor when the circuit has none", () => {
    const output = withIndyCarFaqJsonLd(
      [place],
      FIXTURE_VENUE,
      "/circuits/fixture-speedway"
    )
    expect(output).toHaveLength(2)
    expect(output[1]["@type"]).toBe("FAQPage")
    expect(String(output[1]["@id"])).toMatch(
      /\/circuits\/fixture-speedway#indycar-faq$/
    )
  })

  it("uses an answer's text without its link", () => {
    const venue = withBlock(page.summary.blocks[0])
    venue.circuitGuide = {
      ...guide,
      faq: [
        {
          question: "Parking?",
          answer: [
            "Yes. See the ",
            { text: "page", url: "https://example.com/p" },
            "."
          ]
        }
      ]
    }
    const output = withIndyCarFaqJsonLd([], venue, "/circuits/x")
    expect(
      (output[0].mainEntity as Array<Record<string, unknown>>)[0].acceptedAnswer
    ).toEqual({
      "@type": "Answer",
      text: "Yes. See the page."
    })
  })

  it("changes nothing for a pending venue or one without questions", () => {
    const input = [place, faq]
    expect(withIndyCarFaqJsonLd(input, FIXTURE_PENDING, "/circuits/x")).toEqual(
      input
    )
    expect(withIndyCarFaqJsonLd(input, null, "/circuits/x")).toEqual(input)
    expect(
      withIndyCarFaqJsonLd(
        input,
        { ...FIXTURE_VENUE, circuitGuide: { ...guide, faq: [] } },
        "/circuits/x"
      )
    ).toEqual(input)
    expect(
      withIndyCarFaqJsonLd(
        input,
        { ...FIXTURE_VENUE, status: "pending" },
        "/circuits/x"
      )
    ).toEqual(input)
  })
})

describe("IndyCarVenuePhotos", () => {
  it("renders cleared photographs with a small credit, and fills the places without them", () => {
    const html = render(
      createElement(IndyCarVenuePhotos, { venue: FIXTURE_VENUE })
    )
    expect(html).toContain('class="attribution pt-1"')
    expect(html).toContain("Example Photographer")
    const empty = render(
      createElement(IndyCarVenuePhotos, {
        venue: { ...FIXTURE_VENUE, photos: [] }
      })
    )
    expect(empty.match(/data-indycar-art="card"/g)).toHaveLength(2)
    expect(empty).not.toContain("<img")
  })
})
