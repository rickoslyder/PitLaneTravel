/**
 * Facts read from each circuit's own seating and ticket pages: where a stand
 * is, whether it has a roof or a screen in view, and the lowest price the
 * official seller lists. Every fact keeps the page it came from; the whole
 * file was read on one date (`checked`). A fact the official pages do not state
 * is left out of the file, and the card says so with the check date.
 */

import officialFacts from "@/data/grandstand-official-facts.json"

export type OfficialSource = { sourceUrl: string; sourceLabel: string }

export type OfficialFact<T extends string> = OfficialSource & { value: T }

export type OfficialCover = "covered" | "partly" | "uncovered"

export type OfficialPrice = OfficialSource & {
  amount: number
  /** ISO 4217 code, as the seller shows it. Never converted. */
  currency: string
  /** The ticket the amount is for, e.g. "Friday" or "3-day". */
  ticket: string
  /** The race year the price is listed for. */
  year: number | null
  /** The seller shows it as a "from" price. */
  from: boolean
  /** Set when the price is not for the next race. */
  editionNote?: string
}

export type OfficialStandFacts = {
  officialName?: string
  location?: OfficialFact<string>
  cover?: OfficialFact<OfficialCover>
  screen?: OfficialFact<"yes" | "no">
  price?: OfficialPrice
}

export type OfficialCircuitFacts = {
  seatingMap: { label: string; url: string } | null
  seller: { name: string; url: string } | null
  stands: Record<string, OfficialStandFacts>
}

export const OFFICIAL_FACTS_CHECKED: string = officialFacts.checked

const CIRCUITS = officialFacts.circuits as unknown as Record<
  string,
  OfficialCircuitFacts
>

export function officialCircuitFacts(
  circuitSlug: string
): OfficialCircuitFacts | null {
  return CIRCUITS[circuitSlug] ?? null
}

export function officialStandFacts(
  circuitSlug: string,
  standSlug: string
): OfficialStandFacts | null {
  const circuit = officialCircuitFacts(circuitSlug)
  if (!circuit) return null
  return circuit.stands[standSlug] ?? {}
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
]

/** "2026-12-15" as "December 15, 2026". */
export function formatCheckedDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate)
  if (!match) return isoDate
  const month = MONTHS[Number(match[2]) - 1]
  if (!month) return isoDate
  return `${month} ${Number(match[3])}, ${match[1]}`
}

/**
 * The amount in its own currency, whole units when the seller shows none.
 * Currencies are never converted.
 */
export function formatOfficialAmount(amount: number, currency: string): string {
  const whole = Number.isInteger(amount)
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: whole ? 0 : 2
    }).format(amount)
  } catch {
    return `${currency} ${amount}`
  }
}

/** "From £209" or "€506". */
export function formatOfficialPrice(price: OfficialPrice): string {
  const amount = formatOfficialAmount(price.amount, price.currency)
  return price.from ? `From ${amount}` : amount
}

/**
 * The ticket the price is for, with the race year: "Friday · 2027". A price
 * that is not for the next race carries its own note instead of a year.
 */
export function officialPriceContext(price: OfficialPrice): string {
  return [
    price.ticket,
    price.editionNote ?? (price.year ? String(price.year) : null)
  ]
    .filter(Boolean)
    .join(" · ")
}

export const COVER_LABEL: Record<OfficialCover, string> = {
  covered: "Covered",
  partly: "Partly covered",
  uncovered: "Uncovered"
}

export type CircuitPriceSummary = {
  price: OfficialPrice
  standSlug: string
}

/**
 * The lowest listed price at a circuit in one currency (the most common one),
 * for the page summary. Prices in different currencies are never compared.
 */
export function lowestListedPrice(
  circuitSlug: string
): CircuitPriceSummary | null {
  const circuit = officialCircuitFacts(circuitSlug)
  if (!circuit) return null
  const priced = Object.entries(circuit.stands).flatMap(([standSlug, facts]) =>
    facts.price ? [{ standSlug, price: facts.price }] : []
  )
  if (priced.length === 0) return null
  const [first] = priced
  const sameCurrency = priced.filter(
    entry => entry.price.currency === first.price.currency
  )
  return sameCurrency.reduce((lowest, entry) =>
    entry.price.amount < lowest.price.amount ? entry : lowest
  )
}
