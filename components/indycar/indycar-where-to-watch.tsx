import type { IndyCarStandCard } from "@/content/indycar-venues/types"
import { seriesGrandstandsLabel } from "./indycar-format"

/**
 * Where to watch: one card per grandstand, with its price for each sales
 * window and the seat facts the venue states.
 */
export function IndyCarWhereToWatch({
  stands
}: {
  stands: readonly IndyCarStandCard[]
}) {
  if (stands.length === 0) return null
  return (
    <ul
      aria-label={seriesGrandstandsLabel()}
      data-indycar-where-to-watch=""
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
    >
      {stands.map(stand => (
        <li
          key={stand.name}
          className="bg-card flex min-w-0 flex-col gap-2 rounded-lg border p-4"
        >
          <p className="break-words font-medium">{stand.name}</p>
          <dl className="space-y-1 text-sm">
            {stand.prices.map(price => (
              <div key={price.label} className="flex gap-3">
                <dt className="text-muted-foreground w-28 shrink-0">
                  {price.label}
                </dt>
                <dd className="min-w-0 break-words font-medium tabular-nums">
                  {price.text}
                </dd>
              </div>
            ))}
          </dl>
          {stand.facts.map(fact => (
            <p key={fact} className="break-words text-sm">
              {fact}
            </p>
          ))}
        </li>
      ))}
    </ul>
  )
}
