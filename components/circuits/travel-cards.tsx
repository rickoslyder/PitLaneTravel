import type { ReactNode } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { CircuitTravelCard } from "@/lib/circuit-travel-content"

/*
 * The travel cards shared by circuit hubs and venue race pages. Types only from
 * the travel content module, which reads files and cannot reach the browser.
 */

export function FactCard({
  title,
  children
}: {
  title: string
  children: ReactNode
}) {
  return (
    <Card>
      <CardHeader className="p-5 pb-2">
        <CardTitle className="text-base font-semibold leading-snug tracking-tight">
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
  footer
}: {
  card: CircuitTravelCard
  icon?: ReactNode
  footer?: ReactNode
}) {
  return (
    <Card>
      <CardHeader className="p-5 pb-2">
        <CardTitle className="text-base font-semibold leading-snug tracking-tight">
          {icon}
          {card.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 p-5 pt-0 text-sm">
        {card.intro ? <p className="max-w-[70ch]">{card.intro}</p> : null}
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
