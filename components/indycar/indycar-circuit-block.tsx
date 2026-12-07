import type {
  IndyCarContentSection,
  IndyCarVenue
} from "@/content/indycar-venues/types"
import {
  INDYCAR_CIRCUIT_ANCHOR,
  indyCarBlockHeading,
  indyCarSectionId
} from "./indycar-format"
import { IndyCarAtAGlance } from "./indycar-at-a-glance"
import { IndyCarGuideSection } from "./indycar-blocks"
import { IndyCarFanReports } from "./indycar-fan-reports"
import { IndyCarFaq } from "./indycar-faq"
import { IndyCarSection } from "./indycar-section"
import { IndyCarSources } from "./indycar-sources"
import { IndyCarVenuePhotos } from "./indycar-venue-photos"
import { IndyCarVenuePicker } from "./indycar-venue-picker"
import { IndyCarPhotoSlot } from "./indycar-states"
import { INDYCAR_VENUE_PHOTOS } from "@/data/indycar-venue-photos"

/** A block with its own photographs, still waiting for a getting-there one. */
function holdsGettingTherePhoto(slug: string): boolean {
  const set = INDYCAR_VENUE_PHOTOS[slug]
  return Boolean(set?.overview && !set["getting-there"])
}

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
  const guide = venue.circuitGuide
  if (!guide) return null
  const headingId = "indycar-block-heading"
  const anchor = INDYCAR_CIRCUIT_ANCHOR
  const section = (value: IndyCarContentSection) => (
    <IndyCarGuideSection
      key={value.key}
      section={value}
      anchorPrefix={anchor}
      labelPrefixId={headingId}
    />
  )

  return (
    <section
      id={anchor}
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
            This section covers IndyCar only. {listNames(otherSeries)}{" "}
            {otherSeries.length === 1 ? "races" : "race"} here too, and their
            dates, rules and seating are covered in the rest of this page.
          </p>
        ) : null}
        <IndyCarVenuePicker currentSlug={venue.slug} />
      </div>
      <IndyCarVenuePhotos venue={venue} />
      <IndyCarSection
        id={indyCarSectionId(anchor, "at-a-glance")}
        title="At a glance"
        labelPrefixId={headingId}
      >
        <IndyCarAtAGlance atAGlance={guide.atAGlance} showSources />
      </IndyCarSection>
      {section(guide.trackFacts)}
      {section(guide.gettingThere)}
      {holdsGettingTherePhoto(venue.slug) ? (
        <IndyCarPhotoSlot className="max-w-reading" />
      ) : null}
      {section(guide.gettingAround)}
      {section(guide.whereToStay)}
      {section(guide.whereToSit)}
      {guide.fansSay ? (
        <IndyCarFanReports
          fan={guide.fansSay}
          anchorPrefix={anchor}
          labelPrefixId={headingId}
        />
      ) : null}
      <IndyCarFaq items={guide.faq} labelPrefixId={headingId} />
      <IndyCarSources sources={guide.sources} labelPrefixId={headingId} />
    </section>
  )
}
