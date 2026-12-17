import { Check, Ticket, X } from "lucide-react"
import type {
  IndyCarCurrency,
  IndyCarPriceCard,
  IndyCarStandRow
} from "@/content/indycar-venues/types"
import { MoreDisclosure } from "@/components/races/guide/more-disclosure"
import { cn } from "@/lib/utils"
import {
  INDYCAR_RACE_ANCHOR,
  indyCarBlankPrice,
  indyCarPrice,
  indyCarSectionId
} from "./indycar-format"
import "@/styles/indycar-venue.css"

/**
 * The small text after the price, such as "from, two days". The price
 * already carries its currency mark ("US$89", "€95"), so the currency code
 * is not repeated here.
 */
function priceSuffix(card: IndyCarPriceCard): string {
  return [card.from ? "from" : null, card.unit].filter(Boolean).join(", ")
}

/** One card per ticket: the price, what it buys and what it leaves out. */
export function IndyCarPriceCards({
  cards,
  currency
}: {
  cards: readonly IndyCarPriceCard[]
  currency: IndyCarCurrency
}) {
  if (cards.length === 0) return null
  const shown = cards.slice(0, VISIBLE_CARDS)
  const rest = cards.slice(VISIBLE_CARDS)
  return (
    <>
      <PriceCardList cards={shown} currency={currency} />
      {rest.length > 0 ? (
        <MoreDisclosure
          label="ticket types"
          count={cards.length}
          name="price-cards"
        >
          <PriceCardList cards={rest} currency={currency} />
        </MoreDisclosure>
      ) : null}
    </>
  )
}

/** Price cards in view before "Show all N ticket types". */
const VISIBLE_CARDS = 3

function PriceCardList({
  cards,
  currency
}: {
  cards: readonly IndyCarPriceCard[]
  currency: IndyCarCurrency
}) {
  return (
    <ul
      data-indycar-price-cards=""
      className={cn(
        "grid gap-4 md:grid-cols-2",
        cards.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"
      )}
    >
      {cards.map(card => (
        <li
          key={card.title}
          className={cn(
            "bg-card flex min-w-0 flex-col gap-2.5 rounded-lg border p-5",
            card.featured && "indycar-featured"
          )}
        >
          <h3 className="rg-card-title flex items-start gap-2">
            <Ticket aria-hidden="true" className="mt-1 size-4 shrink-0" />
            <span className="min-w-0 break-words">{card.title}</span>
          </h3>
          {card.price === null ? (
            <p className="text-lg font-semibold">
              {indyCarBlankPrice(card.blankReason)}
            </p>
          ) : (
            <p className="text-2xl font-bold tabular-nums">
              {indyCarPrice(card.price, currency)}
              {priceSuffix(card) ? (
                <span className="text-muted-foreground ml-1.5 text-sm font-medium">
                  {priceSuffix(card)}
                </span>
              ) : null}
            </p>
          )}
          {card.summary ? (
            <p className="text-muted-foreground break-words text-sm">
              {card.summary}
            </p>
          ) : null}
          <ul className="space-y-1.5">
            {card.includes.map(item => (
              <li key={item.text} className="flex items-start gap-2 text-sm">
                {item.included ? (
                  <Check
                    aria-hidden="true"
                    className="indycar-yes mt-0.5 size-4 shrink-0"
                  />
                ) : (
                  <X
                    aria-hidden="true"
                    className="indycar-no mt-0.5 size-4 shrink-0"
                  />
                )}
                <span className="min-w-0 break-words">
                  <span className="sr-only">
                    {item.included ? "Included: " : "Not included: "}
                  </span>
                  {item.text}
                </span>
              </li>
            ))}
          </ul>
          {card.foot || card.footLink ? (
            <div className="text-muted-foreground mt-auto break-words text-sm">
              {card.foot ? <p>{card.foot}</p> : null}
              {card.footLink ? (
                <a
                  href={`#${indyCarSectionId(INDYCAR_RACE_ANCHOR, card.footLink.sectionKey)}`}
                  className="text-brand-text inline-flex min-h-11 items-center underline underline-offset-4"
                >
                  {card.footLink.text}
                </a>
              ) : null}
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  )
}

export type IndyCarPriceWindow = { label: string; low: number; high: number }

/** The cheapest and dearest stand still on sale in each sales window. */
export function indyCarPriceWindows(
  stands: readonly IndyCarStandRow[]
): IndyCarPriceWindow[] {
  const open = stands.filter(stand => stand.status === "on_sale")
  const labels = [
    ...new Set(open.flatMap(stand => stand.prices.map(price => price.label)))
  ]
  return labels.flatMap(label => {
    const prices = open.flatMap(stand =>
      stand.prices.filter(price => price.label === label)
    )
    const lows = prices.flatMap(price => (price.low === null ? [] : price.low))
    const highs = prices.flatMap(price =>
      price.high === null ? [] : price.high
    )
    if (lows.length === 0 || highs.length === 0) return []
    return [{ label, low: Math.min(...lows), high: Math.max(...highs) }]
  })
}

/**
 * A small bar chart of the sales windows. With a single window there is
 * nothing to compare, so it is a line of text. Each figure is written out.
 */
export function IndyCarPriceSteps({
  stands,
  currency,
  note
}: {
  stands: readonly IndyCarStandRow[]
  currency: IndyCarCurrency
  note: string
}) {
  const windows = indyCarPriceWindows(stands)
  if (windows.length === 0) return null
  const max = Math.max(...windows.map(window => window.high))
  // A window with one price says it once, not as a range of itself.
  const range = (window: IndyCarPriceWindow) =>
    window.low === window.high
      ? indyCarPrice(window.low, currency)
      : `${indyCarPrice(window.low, currency)} to ${indyCarPrice(window.high, currency)}`

  if (windows.length === 1) {
    return (
      <p className="text-sm">
        {windows[0].label}: {range(windows[0])}. {note}
      </p>
    )
  }
  return (
    <div
      data-indycar-price-steps=""
      className="bg-card min-w-0 space-y-3 rounded-lg border p-4 sm:p-5"
    >
      <div className="flex flex-wrap justify-between gap-2">
        <h3 className="font-semibold">Reserved seats by sales window</h3>
        <p className="text-muted-foreground flex flex-wrap gap-x-3 text-sm">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="bg-brand size-2.5 rounded-sm" />
            Cheapest open stand
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="bg-copper-300 border-brand size-2.5 rounded-sm border"
            />
            Dearest open stand
          </span>
        </p>
      </div>
      <ul
        className="grid gap-2"
        style={{
          gridTemplateColumns: `repeat(${windows.length}, minmax(0, 1fr))`
        }}
      >
        {windows.map(window => (
          <li key={window.label} className="grid justify-items-center gap-1.5">
            <span
              aria-hidden="true"
              className="flex h-32 w-full items-end justify-center gap-1.5"
            >
              <span
                className="bg-brand w-6 rounded-t"
                style={{ height: `${(window.low / max) * 100}%` }}
              />
              <span
                className="bg-copper-300 border-brand w-6 rounded-t border"
                style={{ height: `${(window.high / max) * 100}%` }}
              />
            </span>
            <span className="text-center text-sm font-semibold">
              {window.label}
            </span>
            <span className="text-muted-foreground text-center text-sm">
              {range(window)}
            </span>
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground text-sm">{note}</p>
    </div>
  )
}
