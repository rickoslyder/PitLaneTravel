import type { ReactNode } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CardTable } from "@/components/circuits/card-table"
import { aroundTable } from "@/lib/circuit-card-table"
import type { CircuitTravelCard } from "@/lib/circuit-travel-content"

/*
 * The travel cards shared by circuit hubs and venue race pages. Types only from
 * the travel content module, which reads files and cannot reach the browser.
 */

export function FactCard({
  title,
  icon,
  children
}: {
  title: string
  /** Shown before the title, on pages that lead each card with an icon. */
  icon?: ReactNode
  children: ReactNode
}) {
  return (
    <Card>
      <CardHeader className="p-5 pb-2">
        <CardTitle
          className={
            icon
              ? "flex items-center gap-3 text-base font-semibold leading-snug tracking-tight"
              : "text-base font-semibold leading-snug tracking-tight"
          }
        >
          {icon}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-5 pt-0 text-sm">{children}</CardContent>
    </Card>
  )
}

export function TravelCard({
  card,
  icon,
  footer,
  scope
}: {
  card: CircuitTravelCard
  icon?: ReactNode
  footer?: ReactNode
  /** The event the card is about, named with its table. */
  scope?: string | null
}) {
  const { lead, rest } = card.table
    ? aroundTable(card.intro)
    : { lead: card.intro ?? null, rest: null }
  return (
    // A table must not widen its grid column on a phone.
    <Card className={card.table ? "min-w-0" : undefined}>
      <CardHeader className="p-5 pb-2">
        <CardTitle
          className={
            icon
              ? "flex items-center gap-3 text-base font-semibold leading-snug tracking-tight"
              : "text-base font-semibold leading-snug tracking-tight"
          }
        >
          {icon}
          {card.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 p-5 pt-0 text-sm">
        {lead ? <p className="max-w-[70ch]">{lead}</p> : null}
        {card.table ? (
          <CardTable
            table={card.table}
            caption={[card.title, scope].filter(Boolean).join(", ")}
          />
        ) : null}
        {rest ? <p className="max-w-[70ch]">{rest}</p> : null}
        {card.items && card.items.length > 0 ? (
          <ul className="max-w-[70ch] list-disc space-y-2 pl-5">
            {card.items.map((item, index) => (
              <li key={`${card.id}-${index}`}>
                {item.label ? (
                  <span className="font-medium">{item.label}: </span>
                ) : null}
                {item.text}
              </li>
            ))}
          </ul>
        ) : null}
        {card.body ? <p className="max-w-[70ch]">{card.body}</p> : null}
        {footer}
      </CardContent>
    </Card>
  )
}
