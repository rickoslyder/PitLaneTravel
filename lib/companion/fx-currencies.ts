import { RACE_HOSTING_COUNTRY_CODES } from "@/data/companion/circuit-countries"
import { getCompanionDataset } from "@/lib/companion/loader"

/**
 * Currencies the companion exchange-rate feed covers: the currency of every
 * race-hosting country (Formula 1, MotoGP, Formula E, WEC, IndyCar, NASCAR),
 * plus the three base currencies most visitors travel from.
 *
 * The race-hosting set is derived from the sourced country records, so a new
 * host country that gets a record is covered by the feed without a second list
 * to keep in step.
 */

/** Currencies a visitor is most likely to price a trip in. */
export const COMPANION_TRAVELLER_BASE_CURRENCIES = [
  "GBP",
  "USD",
  "EUR"
] as const

export type CompanionFxCurrency = {
  code: string
  name: string
  symbol: string
}

let cachedRaceHosting: CompanionFxCurrency[] | undefined

/**
 * One entry per distinct ISO 4217 code used by a race-hosting country, sorted
 * by code. Throws a tagged failure if a race-hosting country has no record,
 * which `lib/companion/race-hosting-countries.test.ts` also guards.
 */
export function getRaceHostingCurrencies(): CompanionFxCurrency[] {
  if (cachedRaceHosting) return cachedRaceHosting
  const byCode = new Map<string, CompanionFxCurrency>()
  const { countries } = getCompanionDataset()
  for (const code of RACE_HOSTING_COUNTRY_CODES) {
    const country = countries.find(c => c.code === code)
    if (!country) {
      throw new Error(`Race-hosting country ${code} has no companion record`)
    }
    const { code: currencyCode, name, symbol } = country.currency
    if (!byCode.has(currencyCode)) {
      byCode.set(currencyCode, { code: currencyCode, name, symbol })
    }
  }
  cachedRaceHosting = [...byCode.values()].sort((a, b) =>
    a.code.localeCompare(b.code)
  )
  return cachedRaceHosting
}

/** Every currency code the feed fetches and the reader accepts, sorted. */
export function getCompanionFxCurrencyCodes(): string[] {
  const codes = new Set<string>(COMPANION_TRAVELLER_BASE_CURRENCIES)
  for (const currency of getRaceHostingCurrencies()) codes.add(currency.code)
  return [...codes].sort()
}

export function isCompanionFxCurrency(code: string): boolean {
  return getCompanionFxCurrencyCodes().includes(code)
}
