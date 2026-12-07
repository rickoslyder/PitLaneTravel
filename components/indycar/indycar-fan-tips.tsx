import type { IndyCarVenue } from "@/content/indycar-venues/types"
import { INDYCAR_SECTION_IDS, hasItems, indyCarDate } from "./indycar-format"
import { IndyCarSection, SourceLink } from "./indycar-section"

/** Fan tips as short cards, each with where it came from. */
export function IndyCarFanTips({ venue }: { venue: IndyCarVenue }) {
  const tips = hasItems(venue.fanTips) ? venue.fanTips : null
  if (!tips) return null
  return (
    <IndyCarSection id={INDYCAR_SECTION_IDS.fanTips} title="IndyCar fan tips">
      <ul
        data-indycar-fan-tips=""
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
      >
        {tips.map(tip => (
          <li
            key={tip.text}
            className="bg-card flex min-w-0 flex-col gap-1 rounded-lg border p-4"
          >
            <p className="break-words">{tip.text}</p>
            <SourceLink
              href={tip.sourceUrl}
              label={`${tip.sourceLabel}${tip.dated ? `, ${indyCarDate(tip.dated)}` : ""}`}
            />
          </li>
        ))}
      </ul>
    </IndyCarSection>
  )
}
