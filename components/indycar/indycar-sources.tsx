import type { IndyCarVenue } from "@/content/indycar-venues/types"
import { INDYCAR_SECTION_IDS, hasItems, indyCarDate } from "./indycar-format"
import { IndyCarSection } from "./indycar-section"

/** Sources behind the IndyCar block, collapsed by default. */
export function IndyCarSources({ venue }: { venue: IndyCarVenue }) {
  const sources = hasItems(venue.sources) ? venue.sources : null
  if (!sources) return null
  return (
    <IndyCarSection id={INDYCAR_SECTION_IDS.sources} title="IndyCar sources">
      <details data-indycar-sources="">
        <summary className="min-h-11 cursor-pointer py-2 font-medium">
          Show sources ({sources.length})
        </summary>
        <ul className="space-y-3 pt-2">
          {sources.map(source => (
            <li key={source.url} className="min-w-0 [overflow-wrap:anywhere]">
              <p>
                {source.label}
                <span className="text-muted-foreground">
                  {" "}
                  (checked {indyCarDate(source.checkedOn)})
                </span>
              </p>
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center text-sm underline underline-offset-4"
              >
                {source.url}
              </a>
            </li>
          ))}
        </ul>
      </details>
    </IndyCarSection>
  )
}
