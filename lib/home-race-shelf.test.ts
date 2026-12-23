import { describe, expect, it } from "vitest"
import {
  buildHomeShelf,
  homeTicketStatus,
  selectAllShelfRaces
} from "@/lib/home-race-shelf"
import { raceCardPhotoKind } from "@/lib/race-series-image"
import type { RaceWithCircuitAndSeries } from "@/types/database"

function race(
  id: string,
  series: string,
  date: string,
  circuit: string,
  photo?: string
): RaceWithCircuitAndSeries {
  return {
    id,
    slug: id,
    name: `Race ${id}`,
    date: new Date(`${date}T12:00:00Z`),
    weekend_start: null,
    weekend_end: null,
    country: "Testland",
    raceImageUrl: photo,
    series: { slug: series, name: series },
    circuit: { name: circuit, location: "Town", timezone_id: "UTC" }
  } as unknown as RaceWithCircuitAndSeries
}

const VENUE = "/images/race-cards/monaco-harbour-grand-prix.webp"

const races = [
  race("f1-late", "f1", "2027-06-06", "Circuit de Monaco", VENUE),
  race("f1-early", "f1", "2027-03-01", "Nowhere Ring"),
  race("moto", "motogp", "2027-02-01", "Elsewhere Ring"),
  ...Array.from({ length: 8 }, (_, index) =>
    race(`indy-${index}`, "indycar", `2027-04-0${index + 1}`, "Some Speedway")
  )
]

describe("home race shelf", () => {
  it("shows one race per series on All, in date order, photo first", () => {
    const picks = selectAllShelfRaces(races).map(item => item.id)
    // The F1 pick is the earliest F1 race with a venue photo, not the earliest.
    expect(picks).toEqual(["moto", "indy-0", "f1-late"])
  })

  it("never repeats a photograph on the All shelf", () => {
    const shared = [
      race("a", "f1", "2027-03-01", "Circuit de Monaco", VENUE),
      race("b", "wec", "2027-04-01", "Circuit de Monaco", VENUE)
    ]
    const cards = buildHomeShelf(shared).tabs[0]!.cards
    const photos = cards.flatMap(card =>
      card.media.kind === "photo" ? [card.media.src] : []
    )
    expect(new Set(photos).size).toBe(photos.length)
  })

  it("lists only series with a race, with six cards at most and a caption", () => {
    const shelf = buildHomeShelf(races)
    expect(shelf.lead).toBe("11 races in 2027. Pick a series.")
    expect(shelf.tabs.map(tab => tab.label)).toEqual([
      "All",
      "F1",
      "MotoGP",
      "IndyCar"
    ])
    const indycar = shelf.tabs.at(-1)!
    expect(indycar.cards).toHaveLength(6)
    expect(indycar.cards[0]!.href).toBe("/races/indy-0")
    expect(indycar.caption).toBe("6 of 8 IndyCar races")
  })

  it("leaves cars and riders off the shelf", () => {
    expect(raceCardPhotoKind("/images/race-cards/monza-formula-1.webp")).toBe(
      "action"
    )
    expect(
      raceCardPhotoKind("/images/race-cards/monaco-harbour-grand-prix.webp")
    ).toBe("venue")
  })

  it("never puts a locator map on the shelf, where only venue photographs go", () => {
    expect(
      raceCardPhotoKind("/images/race-heroes/sanya-haitang-map-wide-light.webp")
    ).toBe("map")
    const mapRace = {
      ...race("sanya", "formula-e", "2027-01-01", "Sanya Street Circuit"),
      slug: "sanya-e-prix-2027-formula-e-2027"
    } as unknown as RaceWithCircuitAndSeries
    const cards = buildHomeShelf([mapRace]).tabs.flatMap(tab => tab.cards)
    expect(cards.length).toBeGreaterThan(0)
    for (const card of cards) {
      expect(card.media.kind).not.toBe("photo")
    }
  })

  it("shows no chip without a checked status, and never says coming soon", () => {
    expect(homeTicketStatus({ slug: "no-such-race" }, true)).toBeNull()
    for (const tab of buildHomeShelf(races).tabs) {
      for (const card of tab.cards) {
        expect(card.status?.chipLabel ?? "").not.toMatch(/coming soon/i)
      }
    }
  })
})
