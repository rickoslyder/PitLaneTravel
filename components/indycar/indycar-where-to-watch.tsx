import type { IndyCarVenue } from "@/content/indycar-venues/types"
import {
  INDYCAR_SECTION_IDS,
  hasItems,
  indyCarCoverLabel,
  seriesGrandstandsLabel
} from "./indycar-format"
import { Chip, IndyCarSection, SourceLink } from "./indycar-section"

/** Cards shown on the race page, which links to the full list. */
export const COMPACT_WATCH_CARDS = 3

/**
 * Where to watch: one card per viewing area, with view, cover, sun and price
 * chips. `compact` keeps names and chips only.
 */
export function IndyCarWhereToWatch({
  venue,
  compact = false,
  headingLevel = "section"
}: {
  venue: IndyCarVenue
  compact?: boolean
  headingLevel?: "section" | "plain"
}) {
  const cards = hasItems(venue.whereToWatch) ? venue.whereToWatch : null
  if (!cards) return null
  const shown = compact ? cards.slice(0, COMPACT_WATCH_CARDS) : cards

  const list = (
    <ul
      aria-label={seriesGrandstandsLabel()}
      data-indycar-where-to-watch=""
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
    >
      {shown.map(card => {
        const chips = [
          card.view ? `View: ${card.view}` : null,
          card.cover ? indyCarCoverLabel(card.cover) : null,
          card.sun ? `Sun: ${card.sun}` : null,
          card.priceBandText ?? null
        ].filter((chip): chip is string => Boolean(chip))
        return (
          <li
            key={card.name}
            className="bg-card flex min-w-0 flex-col gap-2 rounded-lg border p-4"
          >
            <p className="break-words font-medium">{card.name}</p>
            {chips.length > 0 ? (
              <ul className="flex flex-wrap gap-1.5">
                {chips.map(chip => (
                  <Chip key={chip}>{chip}</Chip>
                ))}
              </ul>
            ) : null}
            {!compact && card.bestFor ? (
              <p className="break-words text-sm">Best for: {card.bestFor}</p>
            ) : null}
            {!compact ? <SourceLink href={card.sourceUrl} /> : null}
          </li>
        )
      })}
    </ul>
  )

  if (headingLevel === "plain") return list
  return (
    <IndyCarSection
      id={INDYCAR_SECTION_IDS.whereToWatch}
      title="Where to watch"
    >
      {list}
    </IndyCarSection>
  )
}
