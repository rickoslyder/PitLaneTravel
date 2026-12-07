import type { IndyCarVenue } from "@/content/indycar-venues/types"
import { INDYCAR_SECTION_IDS, indyCarBlockHeading } from "./indycar-format"
import { IndyCarAtAGlance } from "./indycar-at-a-glance"
import { IndyCarFanTips } from "./indycar-fan-tips"
import { IndyCarFaq } from "./indycar-faq"
import { IndyCarGettingThere } from "./indycar-getting-there"
import { IndyCarSources } from "./indycar-sources"
import { IndyCarVenuePhotos } from "./indycar-venue-photos"
import { IndyCarVenuePicker } from "./indycar-venue-picker"
import { IndyCarWeekendSchedule } from "./indycar-weekend-schedule"
import { IndyCarWhatToBring } from "./indycar-what-to-bring"
import { IndyCarWhereToWatch } from "./indycar-where-to-watch"

function listNames(names: readonly string[]): string {
  if (names.length < 2) return names.join("")
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`
}

/**
 * The IndyCar block on a circuit page. A venue that is not built renders
 * nothing. At a shared circuit, `otherSeries` names the other series so the
 * block says plainly that it covers IndyCar only.
 */
export function IndyCarCircuitBlock({
  venue,
  otherSeries = []
}: {
  venue: IndyCarVenue | null | undefined
  otherSeries?: readonly string[]
}) {
  if (!venue || venue.status !== "built") return null
  const headingId = "indycar-block-heading"

  return (
    <section
      id={INDYCAR_SECTION_IDS.block}
      aria-labelledby={headingId}
      data-indycar-block=""
      className="min-w-0 scroll-mt-24 space-y-8 border-t pt-8"
    >
      <div className="space-y-3">
        <h2 id={headingId} className="text-h2 font-semibold">
          {indyCarBlockHeading(venue)}
        </h2>
        {otherSeries.length > 0 ? (
          <p
            data-indycar-scope=""
            className="text-muted-foreground max-w-[70ch] text-sm"
          >
            This section covers IndyCar only. {listNames(otherSeries)} race here
            too, and their dates, rules and seating are covered in the rest of
            this page.
          </p>
        ) : null}
        <IndyCarVenuePicker currentSlug={venue.slug} />
      </div>
      <IndyCarVenuePhotos venue={venue} />
      <IndyCarAtAGlance venue={venue} />
      <IndyCarWhereToWatch venue={venue} />
      <IndyCarWeekendSchedule venue={venue} />
      <IndyCarWhatToBring venue={venue} />
      <IndyCarGettingThere venue={venue} />
      <IndyCarFanTips venue={venue} />
      <IndyCarFaq venue={venue} />
      <IndyCarSources venue={venue} />
    </section>
  )
}
