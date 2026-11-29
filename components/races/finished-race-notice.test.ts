import { describe, expect, it } from "vitest"
import { finishedRaceNoticeLinks } from "./finished-race-notice"

const series = { slug: "formula-e", name: "Formula E" }

describe("finishedRaceNoticeLinks", () => {
  it("shows the next edition and the circuit hub together", () => {
    expect(
      finishedRaceNoticeLinks(
        {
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
      }
    ])
  })

  it("describes a different-series later race as the next race at this circuit", () => {
    const links = finishedRaceNoticeLinks(
      {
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
      }
    ])
  })

  it("falls back to the circuit hub when there is no next edition", () => {
    expect(
      finishedRaceNoticeLinks(
        {
          nextEdition: null,
          circuitHub: {
            href: "/circuits/isolated-circuit",
            name: "Isolated Circuit"
          },
          seriesCalendar: { href: "/series/formula-e", name: "Formula E" }
        },
        series
      )
    ).toEqual([
      {
        kind: "circuit-hub",
        href: "/circuits/isolated-circuit",
        text: "Visit the Isolated Circuit circuit guide"
      }
    ])
  })

  it("falls back to the series calendar when there is no next edition or hub", () => {
    expect(finishedRaceNoticeLinks(undefined, series)).toEqual([
      {
        kind: "series-calendar",
        href: "/series/formula-e",
        text: "See upcoming Formula E races"
      }
    ])
  })
})
