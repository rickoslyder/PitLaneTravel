import type { IndyCarStandCard } from "@/content/indycar-venues/types"
import { MoreDisclosure } from "@/components/races/guide/more-disclosure"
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
  const visible = stands.slice(0, VISIBLE_STANDS)
  const rest = stands.slice(VISIBLE_STANDS)
  return (
    <>
      <StandList stands={visible} />
      {rest.length > 0 ? (
        <MoreDisclosure
          label="seating areas"
          count={stands.length}
          name="where-to-watch"
        >
          <StandList stands={rest} />
        </MoreDisclosure>
      ) : null}
    </>
  )
}

/** Seating areas in view before "Show all N seating areas". */
const VISIBLE_STANDS = 4

function StandList({ stands }: { stands: readonly IndyCarStandCard[] }) {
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
