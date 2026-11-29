import { describe, expect, it } from "vitest"
import { finishedRaceNoticeLinks } from "./finished-race-notice"

const series = { slug: "formula-e", name: "Formula E" }

describe("finishedRaceNoticeLinks", () => {
  it("shows the next edition, the circuit hub and the series calendar together", () => {
    expect(
      finishedRaceNoticeLinks(
        {
          sameWeekend: null,
          nextEdition: {
            href: "/races/sao-paulo-e-prix-2027-formula-e-2027",
            name: "São Paulo E-Prix 2027",
            sameSeries: true
          },
          circuitHub: {
            href: "/circuits/sao-paulo-street-circuit",
            name: "São Paulo Street Circuit"
          },
          seriesCalendar: { href: "/series/formula-e", name: "Formula E" }
        },
        series
      )
    ).toEqual([
      {
        kind: "next-edition",
        href: "/races/sao-paulo-e-prix-2027-formula-e-2027",
        text: "See the next edition, the São Paulo E-Prix 2027"
      },
      {
        kind: "circuit-hub",
        href: "/circuits/sao-paulo-street-circuit",
        text: "Visit the São Paulo Street Circuit circuit guide"
      },
      {
        kind: "series-calendar",
        href: "/series/formula-e",
        text: "See upcoming Formula E races"
      }
    ])
  })

  it("describes a different-series later race as the next race at this circuit, and still keeps the series calendar", () => {
    const links = finishedRaceNoticeLinks(
      {
        sameWeekend: null,
        nextEdition: {
          href: "/races/other-2027",
          name: "Other 2027",
          sameSeries: false
        },
        circuitHub: null,
        seriesCalendar: { href: "/series/formula-e", name: "Formula E" }
      },
      series
    )
    expect(links).toEqual([
      {
        kind: "next-edition",
        href: "/races/other-2027",
        text: "See the next race at this circuit, the Other 2027"
      },
      {
        kind: "series-calendar",
        href: "/series/formula-e",
        text: "See upcoming Formula E races"
      }
    ])
  })

  it("keeps the series calendar alongside a circuit-hub fallback", () => {
    expect(
      finishedRaceNoticeLinks(
        {
          sameWeekend: null,
          nextEdition: null,
          circuitHub: {
            href: "/circuits/indianapolis-motor-speedway",
            name: "Indianapolis Motor Speedway"
          },
          seriesCalendar: { href: "/series/indycar", name: "IndyCar" }
        },
        { slug: "indycar", name: "IndyCar" }
      )
    ).toEqual([
      {
        kind: "circuit-hub",
        href: "/circuits/indianapolis-motor-speedway",
        text: "Visit the Indianapolis Motor Speedway circuit guide"
      },
      {
        kind: "series-calendar",
        href: "/series/indycar",
        text: "See upcoming IndyCar races"
      }
    ])
  })

  it("calls a finished same-weekend race the other race that weekend, not the next edition", () => {
    const links = finishedRaceNoticeLinks(
      {
        sameWeekend: {
          href: "/races/london-e-prix-2026-race-2-formula-e-2026",
          name: "London E-Prix 2026 (Race 2)"
        },
        nextEdition: {
          href: "/races/great-britain-e-prix-2027-race-1-formula-e-2027",
          name: "Great Britain E-Prix 2027 (Brands Hatch) Race 1",
          sameSeries: true
        },
        circuitHub: {
          href: "/circuits/excel-london-circuit",
          name: "ExCeL London Circuit"
        },
        seriesCalendar: { href: "/series/formula-e", name: "Formula E" }
      },
      series
    )
    expect(links.map(link => ({ kind: link.kind, text: link.text }))).toEqual([
      {
        kind: "same-weekend",
        text: "See Race 2 of that weekend, the London E-Prix 2026 (Race 2)"
      },
      {
        kind: "next-edition",
        text: "See the next edition, the Great Britain E-Prix 2027 (Brands Hatch) Race 1"
      },
      {
        kind: "circuit-hub",
        text: "Visit the ExCeL London Circuit circuit guide"
      },
      {
        kind: "series-calendar",
        text: "See upcoming Formula E races"
      }
    ])
  })

  it("shortens a parenthetical circuit name in the hub link text only", () => {
    const links = finishedRaceNoticeLinks(
      {
        sameWeekend: null,
        nextEdition: null,
        circuitHub: {
          href: "/circuits/streets-of-washington-temporary-circuit-around-the-national-mall",
          name: "Streets of Washington (temporary circuit around the National Mall)"
        },
        seriesCalendar: { href: "/series/indycar", name: "IndyCar" }
      },
      { slug: "indycar", name: "IndyCar" }
    )
    const hub = links.find(link => link.kind === "circuit-hub")
    expect(hub?.text).toBe("Visit the Streets of Washington circuit guide")
    expect(hub?.href).toBe(
      "/circuits/streets-of-washington-temporary-circuit-around-the-national-mall"
    )
  })

  it("still shows the series calendar when there is no next edition or hub", () => {
    expect(finishedRaceNoticeLinks(undefined, series)).toEqual([
      {
        kind: "series-calendar",
        href: "/series/formula-e",
        text: "See upcoming Formula E races"
      }
    ])
  })
})
