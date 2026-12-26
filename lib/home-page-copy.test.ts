import { describe, expect, it } from "vitest"
import {
  andList,
  buildHomePageCopy,
  HOME_PAGE_COPY_FALLBACK,
  homePageTitle,
  selectNextRaceForCircuit,
  FEATURED_CIRCUIT_PROFILES,
  type HomePageRace
} from "./home-page-copy"

/** Every configured series, whichever of them have races in the list. */
const ALL_SERIES =
  "Formula 1, MotoGP, Formula E, IndyCar, World Endurance Championship and NASCAR Cup Series"

function race(
  partial: Partial<HomePageRace> & Pick<HomePageRace, "name" | "date">
): HomePageRace {
  return {
    slug: partial.slug ?? "race",
    series: partial.series ?? {
      slug: "f1",
      name: "Formula 1",
      short_name: "F1"
    },
    circuit: partial.circuit ?? { name: "Circuit" },
    ...partial
  }
}

const upcomingNow = [
  race({
    name: "Grand Prix of Valencia 2026",
    date: "2026-11-29T00:00:00.000Z",
    slug: "grand-prix-of-valencia-2026-motogp-2026",
    series: { slug: "motogp", name: "MotoGP", short_name: "MotoGP" },
    circuit: { name: "Circuito Ricardo Tormo" }
  }),
  race({
    name: "Qatar Grand Prix 2026",
    date: "2026-11-29T16:00:00.000Z",
    slug: "qatar-grand-prix-2026-f1-2026",
    circuit: { name: "Lusail International Circuit" }
  }),
  race({
    name: "Abu Dhabi Grand Prix 2026",
    date: "2026-12-06T13:00:00.000Z",
    slug: "abu-dhabi-grand-prix-2026-f1-2026",
    circuit: { name: "Yas Marina Circuit" }
  }),
  race({
    name: "Mexico City E-Prix 2027",
    date: "2027-01-16T00:00:00.000Z",
    slug: "mexico-city-e-prix-2027-formula-e-2027",
    series: { slug: "formula-e", name: "Formula E", short_name: "FE" },
    circuit: { name: "Autódromo Hermanos Rodríguez" }
  }),
  race({
    name: "Monaco E-Prix 2027 (Race 1)",
    date: "2027-05-01T00:00:00.000Z",
    slug: "monaco-e-prix-2027-race-1-formula-e-2027",
    series: { slug: "formula-e", name: "Formula E", short_name: "FE" },
    circuit: { name: "Circuit de Monaco" }
  }),
  race({
    name: "Monaco Grand Prix 2027",
    date: "2027-06-06T00:00:00.000Z",
    slug: "monaco-grand-prix-2027-f1-2027",
    circuit: { name: "Circuit de Monaco" }
  }),
  race({
    name: "British Grand Prix 2027",
    date: "2027-07-11T00:00:00.000Z",
    slug: "british-grand-prix-2027-f1-2027",
    circuit: { name: "Silverstone Circuit" }
  }),
  race({
    name: "Italian Grand Prix 2027",
    date: "2027-09-05T00:00:00.000Z",
    slug: "italian-grand-prix-2027-f1-2027",
    circuit: { name: "Autodromo Nazionale Monza" }
  }),
  race({
    name: "Abu Dhabi Grand Prix 2027",
    date: "2027-12-12T00:00:00.000Z",
    slug: "abu-dhabi-grand-prix-2027-f1-2027",
    circuit: { name: "Yas Marina Circuit" }
  })
]

describe("andList", () => {
  it("joins with commas and a final and, without an Oxford comma", () => {
    expect(andList([])).toBe("")
    expect(andList(["Formula 1"])).toBe("Formula 1")
    expect(andList(["Formula 1", "MotoGP"])).toBe("Formula 1 and MotoGP")
    expect(andList(["Formula 1", "MotoGP", "Formula E"])).toBe(
      "Formula 1, MotoGP and Formula E"
    )
  })
})

describe("buildHomePageCopy", () => {
  it("returns the fallback when there are no races", () => {
    expect(buildHomePageCopy([])).toEqual(HOME_PAGE_COPY_FALLBACK)
  })

  it("names every configured series, not only those with races listed", () => {
    const copy = buildHomePageCopy(upcomingNow)
    expect(copy.headline).toBe("Monaco. Silverstone. Monza.")
    expect(copy.seoDescription).toBe(
      `Tickets and race travel guides for ${ALL_SERIES}. Where to sit, where to stay and the quickest way home after the flag.`
    )
    expect(copy.seoShortDescription).toBe(
      `Go like you've been before: tickets and race guides for ${ALL_SERIES}.`
    )
  })

  it("keeps Le Mans and the Indy 500 in the headline only when those races are listed", () => {
    const copy = buildHomePageCopy([
      race({
        name: "Monaco Grand Prix 2027",
        date: "2027-06-06T00:00:00.000Z",
        circuit: { name: "Circuit de Monaco" }
      }),
      race({
        name: "24 Hours of Le Mans 2027",
        date: "2027-06-13T00:00:00.000Z",
        series: {
          slug: "wec",
          name: "World Endurance Championship",
          short_name: "WEC"
        },
        circuit: { name: "Circuit de la Sarthe" }
      }),
      race({
        name: "Indianapolis 500 2027",
        date: "2027-05-30T00:00:00.000Z",
        series: { slug: "indycar", name: "IndyCar", short_name: "IndyCar" },
        circuit: { name: "Indianapolis Motor Speedway" }
      })
    ])
    expect(copy.headline).toBe("Monaco. Le Mans. The Indy 500.")
  })

  it("mentions packages only for the series that still have upcoming races", () => {
    const copy = buildHomePageCopy(upcomingNow, { packagesLive: true })
    expect(copy.seoDescription).toBe(
      "Race packages and VIP hospitality for Formula 1 and MotoGP, plus tickets and travel guides for Formula E, IndyCar, World Endurance Championship and NASCAR Cup Series. Where to sit, stay and get home."
    )
  })

  it("builds the title from the series configuration", () => {
    expect(homePageTitle()).toBe(
      "Race weekend guides for F1, MotoGP, Formula E, IndyCar, NASCAR and WEC"
    )
  })

  it("drops keywords for series that are not in the configuration", () => {
    const copy = buildHomePageCopy(upcomingNow, {
      seriesKeywords: [
        "F1 travel",
        "MotoGP travel",
        "Formula E travel",
        "IndyCar travel",
        "WEC travel",
        "race calendar"
      ]
    })
    expect(copy.seoKeywords).toEqual([
      "F1 travel",
      "MotoGP travel",
      "Formula E travel",
      "IndyCar travel",
      "WEC travel",
      "race calendar"
    ])
  })
})

describe("selectNextRaceForCircuit", () => {
  it("points Monaco, Silverstone and Monza at the next upcoming F1 race, not a 2025 event", () => {
    const featured = FEATURED_CIRCUIT_PROFILES.map(
      profile => selectNextRaceForCircuit(upcomingNow, profile)?.slug
    )
    expect(featured).toEqual([
      "monaco-grand-prix-2027-f1-2027",
      "british-grand-prix-2027-f1-2027",
      "italian-grand-prix-2027-f1-2027"
    ])
  })

  it("prefers the Monaco Grand Prix over an earlier Monaco E-Prix at the same circuit", () => {
    const monaco = selectNextRaceForCircuit(
      upcomingNow,
      FEATURED_CIRCUIT_PROFILES[0]
    )
    expect(monaco?.slug).toBe("monaco-grand-prix-2027-f1-2027")
  })

  it("falls back to another series at the circuit when no preferred-series race remains", () => {
    const onlyEprix = upcomingNow.filter(
      item => item.slug !== "monaco-grand-prix-2027-f1-2027"
    )
    const monaco = selectNextRaceForCircuit(
      onlyEprix,
      FEATURED_CIRCUIT_PROFILES[0]
    )
    expect(monaco?.slug).toBe("monaco-e-prix-2027-race-1-formula-e-2027")
  })

  it("returns nothing for a circuit that has no upcoming race", () => {
    const withoutMonza = upcomingNow.filter(
      item => item.slug !== "italian-grand-prix-2027-f1-2027"
    )
    expect(
      selectNextRaceForCircuit(withoutMonza, FEATURED_CIRCUIT_PROFILES[2])
    ).toBeUndefined()
  })
})
