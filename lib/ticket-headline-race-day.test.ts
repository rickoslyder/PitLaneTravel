import { describe, expect, it } from "vitest"
import {
  RACE_TICKET_STATUS,
  type RaceTicketStatusEntry
} from "@/data/race-ticket-status"
import { buildRaceTickets, heroTicketLine } from "@/lib/race-tickets-view-model"
import { quotedPrices } from "@/lib/ticket-price-guard"

type Checked = RaceTicketStatusEntry

/** Race day for a checked entry, read from its lines' own dates. */
function raceDayOf(checked: Checked): string | null {
  const dates = (checked.prices?.lines ?? []).flatMap(line =>
    line.covers.kind === "day"
      ? [line.covers.date]
      : line.covers.kind === "pass"
        ? [...line.covers.dates]
        : []
  )
  if (dates.length === 0) return null
  return checked.raceDates?.[0] ?? [...dates].sort().at(-1)!
}

/** The page's tickets when it has a race-day entry figure, else null. */
function withRaceDayEntry(checked: Checked) {
  const raceDay = raceDayOf(checked)
  if (!raceDay) return null
  const tickets = buildRaceTickets({
    race: { slug: "race", name: "race", date: `${raceDay}T00:00:00.000Z` },
    checked
  })
  const from = tickets.from
  if (!from) return null
  const product = tickets.sellers
    .flatMap(seller => seller.products)
    .find(item => item.id === from.productId)
  if (!product || product.coverage.kind !== "day") return null
  return { tickets, from }
}

const sameAmount = (a: number, b: number) => Math.abs(a - b) < 0.005

describe("the entry-prices sentence names the race-day price", () => {
  it("holds for every checked race with race-day entry", () => {
    const missing: string[] = []
    const covered: string[] = []
    for (const [slug, checked] of Object.entries(RACE_TICKET_STATUS)) {
      const entry = withRaceDayEntry(checked)
      if (!entry) continue
      covered.push(slug)
      const headline = checked.prices!.headline
      const quoted = quotedPrices(headline).filter(
        price => price.currency === entry.from.currency
      )
      if (!quoted.some(price => sameAmount(price.amount, entry.from.amount))) {
        missing.push(
          `${slug}: the hero says "${heroTicketLine(entry.tickets)!.long}" and the entry-prices sentence says "${headline}"`
        )
      }
    }
    expect(missing, missing.join("\n")).toEqual([])
    // The five whose sentence lagged the hero on December 29, 2026 are checked.
    expect(covered).toEqual(
      expect.arrayContaining([
        "24-hours-of-le-mans-2027-wec-2027",
        "6-hours-of-imola-2027-wec-2027",
        "grand-prix-of-italy-2027-motogp-2027",
        "monaco-grand-prix-2027-f1-2027",
        "belgian-grand-prix-2027-f1-2027"
      ])
    )
  })
})
