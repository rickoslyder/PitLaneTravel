import { describe, expect, it } from "vitest"
import { afterEach, vi } from "vitest"
import { buildHomeCircuits, getHomeCircuits } from "@/lib/home-circuits"
import type { SelectCircuit } from "@/db/schema"

const now = new Date("2026-12-20T12:00:00Z")

describe("home circuits", () => {
  it("lists a circuit only when its guide route has a stored circuit", () => {
    expect(buildHomeCircuits([], now, [])).toEqual([])
    const entries = buildHomeCircuits([], now, [{ name: "Circuit de Monaco" }])
    expect(entries.map(entry => entry.slug)).toEqual(["circuit-de-monaco"])
  })

  it("falls back to dated facts when no race record is listed", () => {
    const [monaco] = buildHomeCircuits([], now, [{ name: "Circuit de Monaco" }])
    expect(monaco!.race).toBeNull()
    expect(monaco!.facts.map(fact => fact.label)).toEqual([
      "Next F1 race",
      "Tickets",
      "Nearest airport"
    ])
    expect(monaco!.facts[0]!.value).toBe(
      "June 6, 2027 (checked December 17, 2026)"
    )
    expect(monaco!.facts[2]!.value).toContain("19 miles (30 km)")
  })

  describe("getHomeCircuits", () => {
    const stored = [
      "Circuit de Monaco",
      "Silverstone Circuit",
      "Autodromo Nazionale Monza",
      "Some Other Circuit"
    ].map(name => ({ name }))

    afterEach(() => vi.restoreAllMocks())

    it("returns Monaco, Silverstone and Monza from the stored circuits", () => {
      const entries = getHomeCircuits([], now, {
        isSuccess: true,
        data: stored
      })
      expect(entries.map(entry => entry.slug)).toEqual([
        "circuit-de-monaco",
        "silverstone-circuit",
        "autodromo-nazionale-monza"
      ])
    })

    it("fails the page instead of dropping the section when the read failed", () => {
      expect(() => getHomeCircuits([], now, { isSuccess: false })).toThrow(
        /unavailable/
      )
    })

    it("fails the page when the stored list is empty", () => {
      expect(() =>
        getHomeCircuits([], now, { isSuccess: true, data: [] })
      ).toThrow(/stored circuit list is empty/)
    })

    it("fails the page when no stored circuit matches any of them", () => {
      expect(() =>
        getHomeCircuits([], now, {
          isSuccess: true,
          data: [{ name: "Some Other Circuit" }]
        })
      ).toThrow(/matches a stored circuit/)
    })

    it("keeps the circuits that are stored and says which are missing", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      const entries = getHomeCircuits([], now, {
        isSuccess: true,
        data: [{ name: "Circuit de Monaco" }]
      })
      expect(entries.map(entry => entry.slug)).toEqual(["circuit-de-monaco"])
      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining("silverstone-circuit")
      )
    })

    describe("production database rows", () => {
      // A circuits row as the production read returns it: every column, with
      // the names the public sitemap and /circuits derive these three slugs
      // from, and the other venues on the 2026 and 2027 calendars.
      const productionRow = (name: string, index: number): SelectCircuit => ({
        id: `00000000-0000-4000-8000-${String(index).padStart(12, "0")}`,
        name,
        location: name,
        country: "Somewhere",
        latitude: "43.7347000",
        longitude: "7.4206000",
        imageUrl: null,
        trackMapUrl: null,
        timezoneId: "Europe/Paris",
        timezoneName: "Central European Time",
        openf1Key: index,
        openf1ShortName: null,
        websiteUrl: null,
        createdAt: new Date("2025-01-01T00:00:00.000Z"),
        updatedAt: new Date("2026-03-01T00:00:00.000Z")
      })
      const production = [
        "Suzuka International Racing Course",
        "Silverstone Circuit",
        "Red Bull Ring",
        "Circuit de Spa-Francorchamps",
        "Circuit de Monaco",
        "Circuit de Barcelona-Catalunya",
        "Autodromo Nazionale Monza",
        "Autódromo José Carlos Pace",
        "Circuit of The Americas",
        "Las Vegas Strip Circuit"
      ].map(productionRow)

      it("returns Monaco, Silverstone and Monza from the stored rows, in content order", () => {
        const entries = getHomeCircuits([], now, {
          isSuccess: true,
          data: production
        })
        expect(entries.map(entry => entry.slug)).toEqual([
          "circuit-de-monaco",
          "silverstone-circuit",
          "autodromo-nazionale-monza"
        ])
        expect(entries.every(entry => entry.facts.length === 3)).toBe(true)
      })

      it("returns all three after the rows go through the data cache as JSON", () => {
        const roundTripped = JSON.parse(JSON.stringify(production)) as {
          name: string
        }[]
        const entries = getHomeCircuits([], now, {
          isSuccess: true,
          data: roundTripped
        })
        expect(entries).toHaveLength(3)
      })

      it("counts a circuit found only in the circuits-with-grandstands read", () => {
        const withoutMonza = production.filter(
          row => row.name !== "Autodromo Nazionale Monza"
        )
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
        expect(
          getHomeCircuits([], now, { isSuccess: true, data: withoutMonza })
        ).toHaveLength(2)
        expect(warn).toHaveBeenCalledWith(
          expect.stringContaining("autodromo-nazionale-monza")
        )
        expect(
          getHomeCircuits(
            [],
            now,
            { isSuccess: true, data: withoutMonza },
            {
              withGrandstands: production.filter(
                row => row.name === "Autodromo Nazionale Monza"
              )
            }
          )
        ).toHaveLength(3)
      })
    })

    describe("failing loudly", () => {
      it("throws when the read failed, even where an empty table is allowed", () => {
        expect(() =>
          getHomeCircuits(
            [],
            now,
            { isSuccess: false },
            { allowEmptyStore: true }
          )
        ).toThrow(/unavailable/)
        expect(() =>
          getHomeCircuits(
            [],
            now,
            { isSuccess: false, data: [] },
            { allowEmptyStore: true }
          )
        ).toThrow(/unavailable/)
      })

      it("throws on an empty table unless the disposable CI database allows it", () => {
        expect(() =>
          getHomeCircuits([], now, { isSuccess: true, data: [] })
        ).toThrow(/is empty/)
        expect(() =>
          getHomeCircuits(
            [],
            now,
            { isSuccess: true, data: [] },
            { allowEmptyStore: false }
          )
        ).toThrow(/is empty/)
      })

      it("leaves the section out, with a warning, on an unseeded CI database", () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
        expect(
          getHomeCircuits(
            [],
            now,
            { isSuccess: true, data: [] },
            { allowEmptyStore: true }
          )
        ).toEqual([])
        expect(warn).toHaveBeenCalledWith(
          expect.stringContaining("disposable CI database")
        )
      })

      it("still throws for a non-empty list that matches nothing, CI or not, and says what it saw", () => {
        const data = [
          { name: "Monaco" },
          { name: "Autódromo Nazionale di Monza" }
        ]
        for (const allowEmptyStore of [false, true]) {
          expect(() =>
            getHomeCircuits(
              [],
              now,
              { isSuccess: true, data },
              { allowEmptyStore }
            )
          ).toThrow(
            /\(2 stored, 2 distinct slugs, first: monaco, autodromo-nazionale-di-monza\)/
          )
        }
      })
    })
  })
})
