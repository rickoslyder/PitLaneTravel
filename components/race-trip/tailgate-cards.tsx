import { Tent } from "lucide-react"
import { formatIsoCalendarDay } from "@/lib/race-datetime"

export interface TailgateCard {
  title: string
  body: string
  facts: readonly string[]
  /** The page the card was read from, and the day it was read. */
  source?: {
    url: string
    label: string
    checkedOn: string
    copyNote?: string
  } | null
}

/** Tailgating, parking and camping rules as cards: what it is and the facts. */
export function TailgateCards({ cards }: { cards: readonly TailgateCard[] }) {
  if (cards.length === 0) return null
  return (
    <ul
      data-tailgate-cards=""
      className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
    >
      {cards.map(card => (
        <li
          key={card.title}
          className="bg-card flex min-w-0 flex-col gap-3 rounded-lg border p-5"
        >
          <h3 className="flex items-start gap-2 font-semibold">
            <Tent aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span className="min-w-0 break-words">{card.title}</span>
          </h3>
          <p className="break-words text-sm">{card.body}</p>
          {card.facts.length > 0 ? (
            <ul className="mt-auto flex flex-wrap gap-1.5">
              {card.facts.map(fact => (
                <li
                  key={fact}
                  className="bg-muted rounded-full px-2.5 py-0.5 text-xs font-medium"
                >
                  {fact}
                </li>
              ))}
            </ul>
          ) : null}
          {card.source ? (
            <p className="text-muted-foreground text-xs">
              Read on {formatIsoCalendarDay(card.source.checkedOn)}
              {card.source.copyNote ? ` (${card.source.copyNote})` : ""}:{" "}
              <a
                href={card.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2"
              >
                {card.source.label}
              </a>
            </p>
          ) : null}
        </li>
      ))}
    </ul>
  )
}
