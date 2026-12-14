import { describe, expect, it } from "vitest"
import {
  CHANGE_TYPE_OPTIONS,
  SERIES_OPTIONS,
  buildPreferencesSummary,
  combineTopicKeys,
  filterCircuitOptions,
  humanizeCircuitKey,
  maskEmailAddress,
  normalizeSearchText,
  splitTopicKeys,
  type CircuitOption
} from "./preferences-summary"
import { CHANGE_TYPE_SLUGS, SERIES_SLUGS } from "./topic-keys"

const SAMPLE_CIRCUITS: CircuitOption[] = [
  {
    key: "circuit:autodromo-hermanos-rodriguez",
    slug: "autodromo-hermanos-rodriguez",
    label: "Autódromo Hermanos Rodríguez",
    place: "Mexico City, Mexico",
    seriesSlugs: ["f1", "formula-e"],
    seriesLabels: ["Formula 1", "Formula E"]
  },
  {
    key: "circuit:circuit-de-spa-francorchamps",
    slug: "circuit-de-spa-francorchamps",
    label: "Circuit de Spa-Francorchamps",
    place: "Stavelot, Belgium",
    seriesSlugs: ["f1", "wec"],
    seriesLabels: ["Formula 1", "WEC"]
  },
  {
    key: "circuit:silverstone-circuit",
    slug: "silverstone-circuit",
    label: "Silverstone Circuit",
    place: "Silverstone, United Kingdom",
    seriesSlugs: ["f1", "motogp", "wec"],
    seriesLabels: ["Formula 1", "MotoGP", "WEC"]
  },
  {
    key: "circuit:indianapolis-motor-speedway",
    slug: "indianapolis-motor-speedway",
    label: "Indianapolis Motor Speedway",
    place: "Speedway, United States",
    seriesSlugs: ["indycar"],
    seriesLabels: ["IndyCar"]
  }
]

describe("options metadata", () => {
  it("exposes all 5 site series and all 7 change types", () => {
    expect(SERIES_OPTIONS.map(option => option.slug)).toEqual([...SERIES_SLUGS])
    expect(CHANGE_TYPE_OPTIONS.map(option => option.slug)).toEqual([
      ...CHANGE_TYPE_SLUGS
    ])
    const wec = SERIES_OPTIONS.find(option => option.slug === "wec")
    expect(wec?.chipLabel).toBe("WEC")
    expect(wec?.fullLabel).toBe("World Endurance Championship (WEC)")
  })
})

describe("buildPreferencesSummary", () => {
  it("states series-only updates cleanly", () => {
    const single = buildPreferencesSummary({
      frequencyInstant: false,
      frequencyWeekly: true,
      seriesSlugs: ["f1"],
      circuitLabels: []
    })
    expect(single.scopeLine).toBe("You'll get updates for any Formula 1 race.")
    expect(single.changeTypesLine).toBe("All update types are included.")
    expect(single.frequencyLine).toBe(
      "Delivered in the Thursday weekly digest."
    )

    const multi = buildPreferencesSummary({
      frequencyInstant: true,
      frequencyWeekly: true,
      seriesSlugs: ["wec", "f1", "motogp"],
      circuitLabels: []
    })
    expect(multi.scopeLine).toBe(
      "You'll get updates for any Formula 1, MotoGP or WEC race."
    )
    expect(multi.frequencyLine).toBe(
      "Delivered as instant alerts and in the Thursday weekly digest."
    )

    const allFive = buildPreferencesSummary({
      frequencyInstant: false,
      frequencyWeekly: true,
      seriesSlugs: [...SERIES_SLUGS],
      circuitLabels: []
    })
    expect(allFive.scopeLine).toBe(
      "You'll get updates for any race across all five series."
    )
  })

  it("states circuit-only updates cleanly", () => {
    const single = buildPreferencesSummary({
      frequencyInstant: false,
      frequencyWeekly: true,
      seriesSlugs: [],
      circuitLabels: ["Circuit de Spa-Francorchamps"]
    })
    expect(single.scopeLine).toBe(
      "You'll get updates for anything at Circuit de Spa-Francorchamps."
    )

    const two = buildPreferencesSummary({
      frequencyInstant: false,
      frequencyWeekly: true,
      seriesSlugs: [],
      circuitLabels: ["Circuit de Spa-Francorchamps", "Silverstone Circuit"]
    })
    expect(two.scopeLine).toBe(
      "You'll get updates for anything at Circuit de Spa-Francorchamps or Silverstone Circuit."
    )

    const five = buildPreferencesSummary({
      frequencyInstant: false,
      frequencyWeekly: true,
      seriesSlugs: [],
      circuitLabels: [
        "Circuit A",
        "Circuit B",
        "Circuit C",
        "Circuit D",
        "Circuit E"
      ]
    })
    expect(five.scopeLine).toBe(
      "You'll get updates for anything at Circuit A, Circuit B, Circuit C and 2 more circuits."
    )
  })

  it("states the OR rule plainly when both series and circuits are chosen", () => {
    const both = buildPreferencesSummary({
      frequencyInstant: false,
      frequencyWeekly: true,
      seriesSlugs: ["f1"],
      circuitLabels: ["Circuit de Spa-Francorchamps"]
    })
    expect(both.scopeLine).toBe(
      "You'll get updates for any Formula 1 race, plus anything at Circuit de Spa-Francorchamps."
    )

    const multiBoth = buildPreferencesSummary({
      frequencyInstant: true,
      frequencyWeekly: false,
      seriesSlugs: ["f1", "motogp"],
      circuitLabels: ["Circuit de Spa-Francorchamps", "Silverstone Circuit"],
      changeTypeSlugs: ["cancelled", "on-sale"]
    })
    expect(multiBoth.scopeLine).toBe(
      "You'll get updates for any Formula 1 or MotoGP race, plus anything at Circuit de Spa-Francorchamps or Silverstone Circuit."
    )
    expect(multiBoth.changeTypesLine).toBe(
      "Limited to: Cancelled and Tickets on sale."
    )
    expect(multiBoth.frequencyLine).toBe(
      "Delivered as instant alerts only (no weekly digest)."
    )
  })

  it("handles everything selected (no series and no circuits) and missing selections", () => {
    const everything = buildPreferencesSummary({
      frequencyInstant: true,
      frequencyWeekly: true,
      seriesSlugs: [],
      circuitLabels: []
    })
    expect(everything.scopeLine).toBe(
      "You'll get updates for all five series and every circuit."
    )

    const missing = buildPreferencesSummary({
      frequencyInstant: false,
      frequencyWeekly: false,
      seriesSlugs: [],
      circuitLabels: [],
      changeTypeSlugs: []
    })
    expect(missing.changeTypesLine).toContain("at least one update type")
    expect(missing.frequencyLine).toContain("at least one email frequency")
  })

  it("never mentions monthly in any combination", () => {
    const samples = [
      buildPreferencesSummary({
        frequencyInstant: true,
        frequencyWeekly: true,
        seriesSlugs: ["f1"],
        circuitLabels: ["Silverstone Circuit"]
      }),
      buildPreferencesSummary({
        frequencyInstant: true,
        frequencyWeekly: false,
        seriesSlugs: [],
        circuitLabels: []
      }),
      buildPreferencesSummary({
        frequencyInstant: false,
        frequencyWeekly: true,
        seriesSlugs: ["indycar"],
        circuitLabels: [],
        changeTypeSlugs: ["on-sale"]
      }),
      buildPreferencesSummary({
        frequencyInstant: false,
        frequencyWeekly: false,
        seriesSlugs: [],
        circuitLabels: [],
        changeTypeSlugs: []
      })
    ]
    for (const summary of samples) {
      expect(summary.fullText.toLowerCase()).not.toContain("monthly")
    }
  })
})

describe("splitTopicKeys and combineTopicKeys", () => {
  it("defaults to all 7 change types when no type:* keys are saved", () => {
    const split = splitTopicKeys([
      "series:f1",
      "circuit:circuit-de-spa-francorchamps"
    ])
    expect(split.seriesSlugs).toEqual(["f1"])
    expect(split.circuitKeys).toEqual(["circuit:circuit-de-spa-francorchamps"])
    expect(split.changeTypeSlugs).toEqual([...CHANGE_TYPE_SLUGS])
    expect(split.hasExplicitChangeTypes).toBe(false)
  })

  it("omits type:* keys when all 7 change types are selected and keeps narrowed subsets", () => {
    expect(
      combineTopicKeys({
        seriesSlugs: ["f1"],
        circuitKeys: ["circuit:silverstone-circuit"],
        changeTypeSlugs: [...CHANGE_TYPE_SLUGS]
      })
    ).toEqual(["series:f1", "circuit:silverstone-circuit"])

    expect(
      combineTopicKeys({
        seriesSlugs: ["motogp", "f1"],
        circuitKeys: ["circuit:silverstone-circuit"],
        changeTypeSlugs: ["on-sale", "cancelled"]
      })
    ).toEqual([
      "series:f1",
      "series:motogp",
      "circuit:silverstone-circuit",
      "type:cancelled",
      "type:on-sale"
    ])
  })
})

describe("filterCircuitOptions and helpers", () => {
  it("matches by accent-folded name, country, city and series", () => {
    expect(normalizeSearchText("Autódromo Hermanos Rodríguez")).toBe(
      "autodromo hermanos rodriguez"
    )
    expect(filterCircuitOptions(SAMPLE_CIRCUITS, "autodromo")).toHaveLength(1)
    expect(filterCircuitOptions(SAMPLE_CIRCUITS, "mexico")).toHaveLength(1)
    expect(filterCircuitOptions(SAMPLE_CIRCUITS, "belgium")).toHaveLength(1)
    expect(filterCircuitOptions(SAMPLE_CIRCUITS, "wec")).toHaveLength(2)
    expect(filterCircuitOptions(SAMPLE_CIRCUITS, "spa wec")).toHaveLength(1)
    expect(filterCircuitOptions(SAMPLE_CIRCUITS, "   ")).toHaveLength(
      SAMPLE_CIRCUITS.length
    )
  })

  it("humanizes fallback circuit keys and masks email addresses", () => {
    expect(humanizeCircuitKey("circuit:silverstone-circuit")).toBe(
      "Silverstone Circuit"
    )
    expect(maskEmailAddress("reader@example.test")).toBe("r***@example.test")
    expect(maskEmailAddress("a@example.test")).toBe("*@example.test")
    expect(maskEmailAddress("not-an-email")).toBe("")
  })
})
