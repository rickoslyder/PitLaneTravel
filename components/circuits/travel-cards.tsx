import type { ReactNode } from "react"
import { Check } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CardTable } from "@/components/circuits/card-table"
import { aroundTable } from "@/lib/circuit-card-table"
import type { CircuitTravelCard } from "@/lib/circuit-travel-content"
import { cn } from "@/lib/utils"

/*
 * The travel cards shared by circuit hubs and venue race pages. Types only from
 * the travel content module, which reads files and cannot reach the browser.
 */

export function FactCard({
  title,
  icon,
  variant = "default",
  children
}: {
  title: string
  icon?: ReactNode
  /** "hub" adds the circuit-page editorial framing; "default" leaves other callers unchanged. */
  variant?: "default" | "hub"
  children: ReactNode
}) {
  if (variant === "hub") {
    return (
      <Card className="h-full border shadow-none">
        <CardHeader className="flex flex-row items-center gap-3 space-y-0 p-5 pb-3">
          {icon ? <span className="ch-icon-badge">{icon}</span> : null}
          <CardTitle className="text-base font-semibold leading-snug tracking-tight">
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 pt-0 text-sm leading-relaxed">
          {children}
        </CardContent>
      </Card>
    )
  }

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
  footer,
  scope,
  variant = "default",
  checklist = false
}: {
  card: CircuitTravelCard
  icon?: ReactNode
  footer?: ReactNode
  /** The event the card is about, named with its table. */
  scope?: string | null
  /** "hub" renders the circuit-hub icon-led card variant; "default" keeps IndyCar callers unchanged. */
  variant?: "default" | "hub"
  /** Renders items as a check-icon list for tip blocks. */
  checklist?: boolean
}) {
  const { lead, rest } = card.table
    ? aroundTable(card.intro)
    : { lead: card.intro ?? null, rest: null }

  if (variant === "hub") {
    return (
      <Card
        className={cn(
          "flex h-full min-w-0 flex-col border shadow-none",
          checklist && "border-l-brand bg-brand-tint/40 border-l-4"
        )}
      >
        <CardHeader className="flex flex-row items-start gap-3 space-y-0 p-5 pb-3">
          {icon ? <span className="ch-icon-badge">{icon}</span> : null}
          <CardTitle className="pt-0.5 text-base font-semibold leading-snug tracking-tight">
            {card.title}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col gap-3 p-5 pt-0 text-sm leading-relaxed">
          {lead ? <p className="max-w-[70ch]">{lead}</p> : null}
          {card.table ? (
            <CardTable
              table={card.table}
              caption={[card.title, scope].filter(Boolean).join(", ")}
            />
          ) : null}
          {rest ? <p className="max-w-[70ch]">{rest}</p> : null}
          {card.items && card.items.length > 0 ? (
            checklist ? (
              <ul className="ch-checklist max-w-[70ch]">
                {card.items.map((item, index) => (
                  <li key={`${card.id}-${index}`} className="ch-checklist-item">
                    <Check
                      aria-hidden="true"
                      className="text-brand-text mt-0.5 size-4 shrink-0"
                    />
                    <span className="min-w-0">
                      {item.label ? (
                        <span className="font-semibold">{item.label}: </span>
                      ) : null}
                      {item.text}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="max-w-[70ch] space-y-2">
                {card.items.map((item, index) => (
                  <li
                    key={`${card.id}-${index}`}
                    className="border-border/70 border-l-2 pl-3"
                  >
                    {item.label ? (
                      <span className="text-foreground font-semibold">
                        {item.label}:{" "}
                      </span>
                    ) : null}
                    <span className="text-muted-foreground">{item.text}</span>
                  </li>
                ))}
              </ul>
            )
          ) : null}
          {card.body ? (
            <p className="text-muted-foreground max-w-[70ch]">{card.body}</p>
          ) : null}
          {footer}
        </CardContent>
      </Card>
    )
  }

  return (
    // A table must not widen its grid column on a phone.
    <Card className={card.table ? "min-w-0" : undefined}>
      <CardHeader className="p-5 pb-2">
        <CardTitle className="text-base font-semibold leading-snug tracking-tight">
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
