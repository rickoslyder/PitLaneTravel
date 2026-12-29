/**
 * Finds a price that is quoted only in free text and is lower than every
 * race-day price the data holds. Such a price could be a cheaper way in on
 * race day that "entry from" would miss, so it has to be a structured line or
 * be declared with the reason it is not one.
 */

import { parsePrice } from "@/lib/race-tickets-view-model"

const QUOTED_PRICE =
  /(?:US\$|C\$|A\$|NZ\$|HK\$|S\$|R\$|CZK|HUF|CHF|AED|SAR|QAR|JPY|[$€£¥])\s?\d[\d,]*(?:\.\d{1,2})?/g

/** Every amount written with a currency in a piece of text. */
export function quotedPrices(text: string) {
  return (text.match(QUOTED_PRICE) ?? []).flatMap(match => {
    const price = parsePrice(match)
    return price
      ? [{ text: match, amount: price.amount, currency: price.currency }]
      : []
  })
}

export function unlistedCheaperPrices(input: {
  /** Headline, note or card copy. */
  texts: readonly string[]
  /** The price strings of every structured line. */
  listed: readonly string[]
  /** The price strings of the adult lines that admit on race day. */
  raceDay: readonly string[]
  /** Prices declared as not a cheaper race-day ticket. */
  declared?: readonly string[]
}): string[] {
  const key = (price: { amount: number; currency: string }) =>
    `${price.currency} ${price.amount}`
  const raceDay = input.raceDay.flatMap(quotedPrices)
  const known = new Set(
    [...input.listed, ...(input.declared ?? [])].flatMap(text =>
      quotedPrices(text).map(key)
    )
  )
  const missing = input.texts.flatMap(quotedPrices).filter(price => {
    const sameCurrency = raceDay
      .filter(item => item.currency === price.currency)
      .map(item => item.amount)
    return (
      sameCurrency.length > 0 &&
      price.amount < Math.min(...sameCurrency) &&
      !known.has(key(price))
    )
  })
  return [...new Set(missing.map(price => price.text))]
}
