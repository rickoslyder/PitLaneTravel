import { readFileSync, readdirSync } from "node:fs"
import path from "node:path"
import { renderToStaticMarkup } from "react-dom/server"
import { createElement } from "react"
import { describe, expect, it } from "vitest"
import { TravelHubArticle } from "@/components/travel-hubs/travel-hub-article"
import { raceAnchor } from "@/components/packages/official-packages"
import { OFFICIAL_PACKAGE_RACES } from "@/data/official-packages"
import {
  EXPECTED_TRAVEL_HUB_SECTIONS,
  getTravelHub,
  listTravelHubs,
  TRAVEL_HUB_SLUGS,
  TRAVEL_HUBS_DIR
} from "@/lib/travel-hubs"

const PACKAGE_ANCHORS = new Set(
  OFFICIAL_PACKAGE_RACES.map(race => raceAnchor(race))
)

const RESTORED_GUIDE_LINKS = [
  {
    file: "24-hours-of-le-mans-2027-first-timer-guide.mdx",
    href: "/hotels#circuit-de-la-sarthe",
    text: "where to stay near Le Mans"
  },
  {
    file: "24-hours-of-le-mans-2027-first-timer-guide.mdx",
    href: "/hotels#choose-a-base",
    text: "city base, near the circuit or camping"
  },
  {
    file: "abu-dhabi-grand-prix-travel-guide.mdx",
    href: "/hotels#yas-marina-circuit",
    text: "where to stay for Yas Marina"
  },
  {
    file: "abu-dhabi-grand-prix-travel-guide.mdx",
    href: "/transport#yas-marina-circuit",
    text: "getting to Yas Marina"
  },
  {
    file: "abu-dhabi-grand-prix-travel-guide.mdx",
    href: "/hotels#book-flexible",
    text: "booking a room you can cancel"
  },
  {
    file: "abu-dhabi-grand-prix-travel-guide.mdx",
    href: "/flights#yas-marina-circuit",
    text: "flights to Abu Dhabi"
  },
  {
    file: "abu-dhabi-grand-prix-travel-guide.mdx",
    href: "/transport#last-leg",
    text: "getting from your base to the gate"
  },
  {
    file: "abu-dhabi-grand-prix-travel-guide.mdx",
    href: "/flights#plan",
    text: "planning your flights"
  },
  {
    file: "abu-dhabi-grand-prix-travel-guide.mdx",
    href: "/hotels#before-you-book",
    text: "before you book a room"
  },
  {
    file: "f1-race-trip-cost-2027.mdx",
    href: "/hotels#before-you-book",
    text: "where to stay"
  },
  {
    file: "f1-race-trip-cost-2027.mdx",
    href: "/flights#plan",
    text: "flights"
  },
  {
    file: "f1-race-trip-cost-2027.mdx",
    href: "/hotels",
    text: "Where to stay for a race weekend"
  },
  {
    file: "f1-race-trip-cost-2027.mdx",
    href: "/flights",
    text: "Flights to a race weekend"
  },
  {
    file: "two-races-one-trip-2027.mdx",
    href: "/flights#two-races",
    text: "flying open-jaw"
  },
  {
    file: "two-races-one-trip-2027.mdx",
    href: "/hotels#book-flexible",
    text: "book a room you can cancel"
  },
  {
    file: "two-races-one-trip-2027.mdx",
    href: "/transport#city-or-rural",
    text: "getting to rural circuits"
  },
  {
    file: "where-to-stay-f1-race-weekend.mdx",
    href: "/transport#last-leg",
    text: "getting to the circuit"
  },
  {
    file: "where-to-stay-f1-race-weekend.mdx",
    href: "/hotels#all-circuits",
    text: "where to stay, circuit by circuit"
  },
  {
    file: "where-to-stay-f1-race-weekend.mdx",
    href: "/transport#all-circuits",
    text: "getting to the circuit"
  },
  {
    file: "which-race-first-2027.mdx",
    href: "/transport#city-or-rural",
    text: "getting to each circuit"
  },
  {
    file: "which-race-first-2027.mdx",
    href: "/flights#all-circuits",
    text: "flights"
  },
  {
    file: "which-race-first-2027.mdx",
    href: "/hotels#all-circuits",
    text: "where to stay"
  }
] as const

describe("travel hubs", () => {
  it("publishes exactly the three approved hubs and no notes sidecars", () => {
    const files = readdirSync(TRAVEL_HUBS_DIR)
    expect(files.sort()).toEqual(["flights.md", "hotels.md", "transport.md"])
    expect(listTravelHubs().map(hub => hub.slug)).toEqual([...TRAVEL_HUB_SLUGS])
  })

  it("parses front matter, keeps https sources, and has one h1 in the body", () => {
    for (const slug of TRAVEL_HUB_SLUGS) {
      const hub = getTravelHub(slug)
      expect(hub.pathname).toBe(`/${slug}`)
      expect(hub.title.length).toBeGreaterThan(0)
      expect(hub.description.length).toBeGreaterThan(0)
      expect(hub.sources.length).toBeGreaterThan(0)
      expect(hub.sources.every(href => href.startsWith("https://"))).toBe(true)
      expect(hub.headline.length).toBeGreaterThan(0)
      expect(hub.body).not.toMatch(/^# /)
    }
  })

  it("renders official-source citations and safe external rels", () => {
    for (const slug of TRAVEL_HUB_SLUGS) {
      const hub = getTravelHub(slug)
      const html = renderToStaticMarkup(
        createElement(TravelHubArticle, { hub })
      )
      expect(html).toContain('id="sources"')
      for (const href of hub.sources) {
        expect(html).toContain(
          `href="${href}" target="_blank" rel="noopener noreferrer"`
        )
      }
      expect(html).not.toMatch(/href="http:/)
      expect(html).not.toMatch(/href="javascript:/)
      const hasAffiliate = /pxf\.io|sjv\.io/.test(hub.body)
      if (hasAffiliate) {
        expect(html).toMatch(/rel="sponsored nofollow noopener noreferrer"/)
      }
    }
  })

  it("keeps A–Z row ids and official-source or circuit-guide cells", () => {
    for (const slug of TRAVEL_HUB_SLUGS) {
      const hub = getTravelHub(slug)
      const html = renderToStaticMarkup(
        createElement(TravelHubArticle, { hub })
      )
      expect(html).toContain('id="all-circuits"')
      expect(html).toContain('id="yas-marina-circuit"')
      expect(html).toContain("See circuit guide")
    }
  })

  it("points F1 packages links only at live /packages section ids", () => {
    const noPackageCircuits = [
      "Circuit Zandvoort",
      "Circuit de Barcelona-Catalunya",
      "Petronas Sepang International Circuit"
    ]
    for (const slug of TRAVEL_HUB_SLUGS) {
      const hub = getTravelHub(slug)
      const anchors = [...hub.body.matchAll(/\/packages#([a-z0-9-]+)/g)].map(
        match => match[1]
      )
      expect(new Set(anchors).size, slug).toBe(24)
      for (const anchor of anchors) {
        expect(PACKAGE_ANCHORS.has(anchor), `${slug}#${anchor}`).toBe(true)
      }
      const f1List =
        hub.body.split('id="formula-1"')[1]?.split(/id="motogp"/)[0] ?? ""
      expect(f1List, slug).toContain("Formula 1")
      for (const name of noPackageCircuits) {
        const line = f1List
          .split("\n")
          .find(entry => entry.includes(`](/circuits/`) && entry.includes(name))
        expect(line, `${slug} ${name}`).toBeDefined()
        expect(line, `${slug} ${name}`).not.toMatch(/\/packages#/)
      }
    }
  })
  it("parses the expected section ids and an introduction", () => {
    for (const slug of TRAVEL_HUB_SLUGS) {
      const hub = getTravelHub(slug)
      expect(hub.intro.length).toBeGreaterThan(0)
      expect(hub.sections.map(section => section.id)).toEqual(
        expect.arrayContaining([...EXPECTED_TRAVEL_HUB_SECTIONS[slug]])
      )
    }
    expect(getTravelHub("flights").affiliateDisclosure).toMatch(/affiliate/i)
    expect(getTravelHub("hotels").affiliateDisclosure).toBeNull()
  })
})

describe("restored guide links into the travel hubs", () => {
  it("keeps all 22 restorations and resolves each hash to a real hub anchor", () => {
    expect(RESTORED_GUIDE_LINKS).toHaveLength(22)
    const guidesDir = path.join(process.cwd(), "content/guides")
    for (const link of RESTORED_GUIDE_LINKS) {
      const source = readFileSync(path.join(guidesDir, link.file), "utf8")
      expect(source, link.href).toContain(`](${link.href})`)
      expect(source, link.href).toContain(link.text)
      const [pathname, hash] = link.href.split("#")
      const slug = pathname.slice(1) as (typeof TRAVEL_HUB_SLUGS)[number]
      expect(TRAVEL_HUB_SLUGS.includes(slug), link.href).toBe(true)
      if (hash) {
        const html = renderToStaticMarkup(
          createElement(TravelHubArticle, { hub: getTravelHub(slug) })
        )
        expect(html, link.href).toContain(`id="${hash}"`)
      }
    }
  })
})

describe("retired 301s to /circuits are gone", () => {
  it("no longer lists /flights, /hotels or /transport as permanent moves", () => {
    const middleware = readFileSync(
      path.join(process.cwd(), "middleware.ts"),
      "utf8"
    )
    const config = readFileSync(
      path.join(process.cwd(), "next.config.mjs"),
      "utf8"
    )
    expect(middleware).not.toMatch(/\[\"\/flights\", \"\/circuits\"\]/)
    expect(middleware).not.toMatch(/\[\"\/hotels\", \"\/circuits\"\]/)
    expect(middleware).not.toMatch(/\[\"\/transport\", \"\/circuits\"\]/)
    expect(config).not.toMatch(/destination: \"\/circuits\", statusCode: 301/)
  })
})
