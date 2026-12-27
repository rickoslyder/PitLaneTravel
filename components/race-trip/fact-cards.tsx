import { measured } from "@/components/units/measure"
import type { ReactNode } from "react"
import { Hourglass } from "lucide-react"
import { notAnnouncedYet } from "@/lib/dated-check"
import { cn } from "@/lib/utils"

export interface FactCard {
  id: string
  label: string
  /** Null renders "Not announced yet (checked <date>)". */
  value: string | null
  meta?: string | null
  icon?: ReactNode
}

/**
 * At-a-glance fact cards. A fact without a published value is a dashed card
 * that says so with the check date, never a blank or an estimate.
 */
export function FactCards({
  facts,
  checkedOn,
  className
}: {
  facts: readonly FactCard[]
  checkedOn: string
  className?: string
}) {
  return (
    <dl
      data-fact-cards=""
      className={cn("grid grid-cols-2 gap-3 lg:grid-cols-4", className)}
    >
      {facts.map(fact => (
        <div
          key={fact.id}
          className={cn(
            "bg-card flex min-w-0 flex-col gap-1 rounded-lg border p-4",
            fact.value === null && "bg-muted border-dashed"
          )}
        >
          <dt className="text-muted-foreground flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide">
            {fact.value === null ? (
              <Hourglass aria-hidden="true" className="size-4 shrink-0" />
            ) : (
              fact.icon
            )}
            <span className="min-w-0 break-words">{fact.label}</span>
          </dt>
          <dd className="break-words text-lg font-bold leading-snug">
            {measured(fact.value) ?? (
              <span className="text-base font-semibold">
                {notAnnouncedYet(checkedOn)}
              </span>
            )}
          </dd>
          {fact.meta ? (
            <dd className="text-muted-foreground break-words text-sm">
              {measured(fact.meta)}
            </dd>
          ) : null}
        </div>
      ))}
    </dl>
  )
}
