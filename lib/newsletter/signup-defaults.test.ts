import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { formatPublicCopyLeak, leaksInText } from "@/lib/public-content-hygiene"
import {
  CIRCUIT_TOPIC_CATALOG,
  describeTopicSelection,
  findCircuitSlugForRaceSlug,
  findCircuitTopicBySlug,
  topicKeyLabel
} from "./circuit-catalog"
import {
  DEFAULT_SIGNUP_HEADING,
  getSignupDefaultsForPath,
  TOP_15_SIGNUP_DEFAULTS
} from "./signup-defaults"
import { isValidPreferenceKey } from "./topic-keys"

describe("getSignupDefaultsForPath", () => {
  it("matches every top-15 page with its exact heading and preselected keys", () => {
    expect(TOP_15_SIGNUP_DEFAULTS).toHaveLength(15)

    const expected: Array<[string, string, string[]]> = [
      [
        "/guides/f1-tickets-after-you-buy-refunds-transfers-resale",
        "Get Formula 1 updates",
        ["series:f1"]
      ],
      [
        "/circuits/circuit-de-spa-francorchamps",
        "Get Circuit de Spa-Francorchamps updates",
        ["circuit:circuit-de-spa-francorchamps"]
      ],
      ["/guides/f1-which-day-to-go", "Get Formula 1 updates", ["series:f1"]],
      [
        "/guides/f1-race-trip-cost-2027",
        "Get Formula 1 ticket and price updates",
        ["series:f1", "type:on-sale", "type:hospitality-price"]
      ],
      [
        "/circuits/yas-marina-circuit",
        "Get Yas Marina Circuit updates",
        ["circuit:yas-marina-circuit"]
      ],
      [
        "/circuits/tt-circuit-assen",
        "Get TT Circuit Assen updates",
        ["circuit:tt-circuit-assen"]
      ],
      [
        "/circuits/mid-ohio-sports-car-course",
        "Get Mid-Ohio Sports Car Course updates",
        ["circuit:mid-ohio-sports-car-course"]
      ],
      [
        "/guides/24-hours-of-le-mans-2027-first-timer-guide",
        "Get 24 Hours of Le Mans updates",
        ["circuit:circuit-de-la-sarthe"]
      ],
      [
        "/circuits/circuit-de-monaco",
        "Get Circuit de Monaco updates",
        ["circuit:circuit-de-monaco"]
      ],
      [
        "/circuits/marina-bay-street-circuit",
        "Get Marina Bay Street Circuit updates",
        ["circuit:marina-bay-street-circuit"]
      ],
      [
        "/circuits/istanbul-park",
        "Get Istanbul Park updates",
        ["circuit:istanbul-park"]
      ],
      [
        "/races/totalenergies-6-hours-of-spa-francorchamps-2027-wec-2027",
        "Get Circuit de Spa-Francorchamps updates",
        ["circuit:circuit-de-spa-francorchamps"]
      ],
      [
        "/circuits/phoenix-raceway",
        "Get Phoenix Raceway updates",
        ["circuit:phoenix-raceway"]
      ],
      [
        "/circuits/world-wide-technology-raceway-gateway",
        "Get World Wide Technology Raceway (Gateway) updates",
        ["circuit:world-wide-technology-raceway-gateway"]
      ],
      [
        "/circuits/sachsenring",
        "Get Sachsenring updates",
        ["circuit:sachsenring"]
      ]
    ]

    for (const [pathname, heading, preselected] of expected) {
      const result = getSignupDefaultsForPath(pathname)
      expect(result, pathname).toEqual({ heading, preselected })
      for (const key of result.preselected) {
        expect(isValidPreferenceKey(key), `${pathname} -> ${key}`).toBe(true)
        expect(key.startsWith("race:"), pathname).toBe(false)
      }
    }
  })

  it("returns fresh preselected arrays so caller mutation cannot corrupt defaults", () => {
    const first = getSignupDefaultsForPath("/circuits/circuit-de-monaco")
    first.preselected.push("series:f1")

    const second = getSignupDefaultsForPath("/circuits/circuit-de-monaco")
    expect(second.preselected).toEqual(["circuit:circuit-de-monaco"])
  })

  it("maps circuit pages and circuit grandstand pages to that circuit only", () => {
    expect(getSignupDefaultsForPath("/circuits/silverstone-circuit")).toEqual({
      heading: "Get Silverstone Circuit updates",
      preselected: ["circuit:silverstone-circuit"]
    })
    expect(
      getSignupDefaultsForPath("/circuits/silverstone-circuit/grandstands")
    ).toEqual({
      heading: "Get Silverstone Circuit updates",
      preselected: ["circuit:silverstone-circuit"]
    })
    expect(
      getSignupDefaultsForPath("/circuits/autodromo-hermanos-rodriguez")
    ).toEqual({
      heading: "Get Autódromo Hermanos Rodríguez updates",
      preselected: ["circuit:autodromo-hermanos-rodriguez"]
    })
    expect(getSignupDefaultsForPath("/circuits/new-street-circuit")).toEqual({
      heading: "Get New Street Circuit updates",
      preselected: ["circuit:new-street-circuit"]
    })
  })

  it("maps race pages and history pages to their circuit, never a race key", () => {
    const raceCases: Array<[string, string, string]> = [
      [
        "/races/belgian-grand-prix-2027-f1-2027",
        "Get Circuit de Spa-Francorchamps updates",
        "circuit:circuit-de-spa-francorchamps"
      ],
      [
        "/races/belgian-grand-prix-2025/history",
        "Get Circuit de Spa-Francorchamps updates",
        "circuit:circuit-de-spa-francorchamps"
      ],
      [
        "/races/monaco-e-prix-2027-race-2-formula-e-2027",
        "Get Circuit de Monaco updates",
        "circuit:circuit-de-monaco"
      ],
      [
        "/races/111th-running-of-the-indianapolis-500-2027-indycar-2027",
        "Get Indianapolis Motor Speedway updates",
        "circuit:indianapolis-motor-speedway"
      ],
      [
        "/races/united-states-grand-prix-2027-f1-2027",
        "Get Circuit of The Americas updates",
        "circuit:circuit-of-the-americas"
      ]
    ]

    for (const [pathname, heading, circuitKey] of raceCases) {
      const result = getSignupDefaultsForPath(pathname)
      expect(result, pathname).toEqual({ heading, preselected: [circuitKey] })
      expect(result.preselected.some(k => k.startsWith("race:"))).toBe(false)
    }
  })

  it("uses caller circuit context for unmapped race pages and falls back to series without emitting race keys", () => {
    expect(
      getSignupDefaultsForPath("/races/future-grand-prix-2029-f1-2029", {
        circuitName: "Silverstone Circuit"
      })
    ).toEqual({
      heading: "Get Silverstone Circuit updates",
      preselected: ["circuit:silverstone-circuit"]
    })

    const seriesFallback = getSignupDefaultsForPath(
      "/races/future-grand-prix-2029-motogp-2029"
    )
    expect(seriesFallback).toEqual({
      heading: "Get MotoGP updates",
      preselected: ["series:motogp"]
    })
    expect(seriesFallback.preselected.some(k => k.startsWith("race:"))).toBe(
      false
    )
  })

  it("maps series pages to the corresponding series key", () => {
    expect(getSignupDefaultsForPath("/series/f1")).toEqual({
      heading: "Get Formula 1 updates",
      preselected: ["series:f1"]
    })
    expect(getSignupDefaultsForPath("/series/motogp")).toEqual({
      heading: "Get MotoGP updates",
      preselected: ["series:motogp"]
    })
    expect(getSignupDefaultsForPath("/series/formula-e")).toEqual({
      heading: "Get Formula E updates",
      preselected: ["series:formula-e"]
    })
    expect(getSignupDefaultsForPath("/series/indycar")).toEqual({
      heading: "Get IndyCar updates",
      preselected: ["series:indycar"]
    })
    expect(getSignupDefaultsForPath("/series/wec")).toEqual({
      heading: "Get WEC updates",
      preselected: ["series:wec"]
    })
  })

  it("maps series-wide, race-specific, subpage and ticket-price guides accurately", () => {
    expect(
      getSignupDefaultsForPath("/guides/where-to-stay-f1-race-weekend")
    ).toEqual({
      heading: "Get Formula 1 updates",
      preselected: ["series:f1"]
    })

    expect(
      getSignupDefaultsForPath("/guides/abu-dhabi-grand-prix-travel-guide")
    ).toEqual({
      heading: "Get Yas Marina Circuit updates",
      preselected: ["circuit:yas-marina-circuit"]
    })

    expect(
      getSignupDefaultsForPath(
        "/guides/abu-dhabi-grand-prix-travel-guide/first-timers"
      )
    ).toEqual({
      heading: "Get Yas Marina Circuit updates",
      preselected: ["circuit:yas-marina-circuit"]
    })

    expect(
      getSignupDefaultsForPath("/guides/indycar-race-trip-cost-2027")
    ).toEqual({
      heading: "Get IndyCar ticket and price updates",
      preselected: ["series:indycar", "type:on-sale", "type:hospitality-price"]
    })

    expect(
      getSignupDefaultsForPath(
        "/guides/2027-ticket-on-sale-dates-motogp-wec-formula-e"
      )
    ).toEqual({
      heading: "Get MotoGP, WEC and Formula E ticket updates",
      preselected: [
        "series:motogp",
        "series:wec",
        "series:formula-e",
        "type:on-sale",
        "type:sale-ending"
      ]
    })

    expect(
      getSignupDefaultsForPath("/guides/motogp-race-trip-cost-2028")
    ).toEqual({
      heading: "Get MotoGP ticket and price updates",
      preselected: ["series:motogp", "type:on-sale", "type:hospitality-price"]
    })

    expect(getSignupDefaultsForPath("/guides/wec-2028-on-sale-guide")).toEqual({
      heading: "Get WEC ticket and on-sale updates",
      preselected: ["series:wec", "type:on-sale", "type:sale-ending"]
    })

    expect(getSignupDefaultsForPath("/guides/which-race-first-2027")).toEqual({
      heading: DEFAULT_SIGNUP_HEADING,
      preselected: []
    })
  })

  it("treats hubs and non-topic routes as neutral defaults without bogus keys", () => {
    for (const pathname of [
      "/",
      "/newsletter",
      "/races",
      "/races/map",
      "/races/compare",
      "/circuits",
      "/circuits/grandstands",
      "/series",
      "/guides",
      "/plan",
      "/flights",
      "/hotels",
      "/transport"
    ]) {
      expect(getSignupDefaultsForPath(pathname), pathname).toEqual({
        heading: DEFAULT_SIGNUP_HEADING,
        preselected: []
      })
    }
  })

  it("normalizes query strings, fragments, trailing slashes and full URLs", () => {
    expect(
      getSignupDefaultsForPath(
        "/circuits/circuit-de-spa-francorchamps/?tab=seating#grandstands"
      )
    ).toEqual({
      heading: "Get Circuit de Spa-Francorchamps updates",
      preselected: ["circuit:circuit-de-spa-francorchamps"]
    })

    expect(
      getSignupDefaultsForPath(
        "https://www.pitlanetravel.com/GUIDES/F1-RACE-TRIP-COST-2027/"
      )
    ).toEqual({
      heading: "Get Formula 1 ticket and price updates",
      preselected: ["series:f1", "type:on-sale", "type:hospitality-price"]
    })
  })
})

describe("circuit catalog and topic descriptions", () => {
  it("covers all 72 circuit hub files on disk", () => {
    const hubSlugs = readdirSync(
      path.join(process.cwd(), "content", "circuit-hubs")
    )
      .filter(name => name.endsWith(".json"))
      .map(name => name.replace(/\.json$/, ""))
      .sort()

    expect(CIRCUIT_TOPIC_CATALOG).toHaveLength(72)
    expect(hubSlugs).toHaveLength(72)

    for (const slug of hubSlugs) {
      expect(findCircuitTopicBySlug(slug), slug).not.toBeNull()
      expect(isValidPreferenceKey(`circuit:${slug}`), slug).toBe(true)
    }
  })

  it("maps race slugs to circuits cleanly and describes OR selection in plain words", () => {
    expect(findCircuitSlugForRaceSlug("belgian-grand-prix-2027-f1-2027")).toBe(
      "circuit-de-spa-francorchamps"
    )
    expect(topicKeyLabel("series:wec", { shortSeries: true })).toBe("WEC")
    expect(topicKeyLabel("circuit:tt-circuit-assen")).toBe("TT Circuit Assen")
    expect(topicKeyLabel("type:on-sale")).toBe("Tickets on sale")

    expect(describeTopicSelection([])).toBe(
      "No specific series or circuit picked: you'll get updates across all five series."
    )
    expect(
      describeTopicSelection([
        "series:f1",
        "circuit:circuit-de-spa-francorchamps"
      ])
    ).toBe(
      "You'll get updates for any Formula 1 race, plus anything at Circuit de Spa-Francorchamps."
    )
    expect(
      describeTopicSelection([
        "series:f1",
        "type:on-sale",
        "type:hospitality-price"
      ])
    ).toBe(
      "You'll get updates for Formula 1. Filtered to: Tickets on sale, Hospitality price changes."
    )
  })

  it("contains no forbidden public-copy strings or monthly mentions", () => {
    for (const relPath of [
      "lib/newsletter/circuit-catalog.ts",
      "lib/newsletter/signup-defaults.ts"
    ]) {
      const source = readFileSync(path.join(process.cwd(), relPath), "utf8")
      const leaks = leaksInText(relPath, source)
      expect(leaks.map(formatPublicCopyLeak).join("\n"), relPath).toBe("")
      expect(source).not.toMatch(/monthly/i)
    }
  })
})
