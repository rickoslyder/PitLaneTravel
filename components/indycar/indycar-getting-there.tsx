import type { IndyCarVenue } from "@/content/indycar-venues/types"
import { INDYCAR_SECTION_IDS, hasItems } from "./indycar-format"
import { IndyCarSection, SourceLink } from "./indycar-section"

/** Short getting-there cards. The full travel guide stays further down. */
export function IndyCarGettingThere({ venue }: { venue: IndyCarVenue }) {
  const items = hasItems(venue.gettingThereHighlights)
    ? venue.gettingThereHighlights
    : null
  if (!items) return null
  return (
    <IndyCarSection
      id={INDYCAR_SECTION_IDS.gettingThere}
      title="Getting there on IndyCar weekend"
    >
      <ul
        data-indycar-getting-there=""
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
      >
        {items.map(item => (
          <li
            key={item.title}
            className="bg-card flex min-w-0 flex-col gap-1 rounded-lg border p-4"
          >
            <p className="font-medium">{item.title}</p>
            <p className="break-words text-sm">{item.text}</p>
            {item.sourceUrl ? <SourceLink href={item.sourceUrl} /> : null}
          </li>
        ))}
      </ul>
    </IndyCarSection>
  )
}
