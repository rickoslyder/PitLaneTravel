import Link from "next/link"
import {
  getBuiltIndyCarVenueForRace,
  type IndyCarVenue
} from "@/content/indycar-venues"
import type { IndyCarContentSection } from "@/content/indycar-venues/types"
import {
  INDYCAR_RACE_ANCHOR,
  indyCarSectionHref,
  indyCarSectionId
} from "./indycar-format"
import { IndyCarAtAGlance } from "./indycar-at-a-glance"
import { IndyCarGuideSection } from "./indycar-blocks"
import { IndyCarFanReports } from "./indycar-fan-reports"
import { IndyCarFaq } from "./indycar-faq"
import { IndyCarSection } from "./indycar-section"
import { IndyCarSources } from "./indycar-sources"

const LINK =
  "inline-flex min-h-11 items-center font-medium underline underline-offset-4"

/** The IndyCar guide for a venue's race page, or nothing without one. */
export function IndyCarRaceSummaryCard({ venue }: { venue: IndyCarVenue }) {
  const page = venue.racePage
  if (venue.status !== "built" || !page) return null
  const anchor = INDYCAR_RACE_ANCHOR
  const headingId = `${anchor}-heading`
  const section = (value: IndyCarContentSection) => (
    <IndyCarGuideSection
      key={value.key}
      section={value}
      anchorPrefix={anchor}
    />
  )

  return (
    <section
      aria-labelledby={headingId}
      data-indycar-race-summary=""
      className="max-w-page px-gutter mx-auto w-full min-w-0 pt-8"
    >
      <div className="bg-card min-w-0 space-y-8 rounded-lg border p-5 sm:p-6">
        <div className="space-y-2">
          <h2 id={headingId} className="text-h2 font-semibold">
            {page.title}
          </h2>
          <p className="break-words">
            <strong>Status:</strong> {page.statusText}
          </p>
        </div>
        {section(page.summary)}
        <IndyCarSection
          id={indyCarSectionId(anchor, "at-a-glance")}
          title="At a glance"
        >
          <IndyCarAtAGlance atAGlance={page.atAGlance} />
        </IndyCarSection>
        {section(page.schedule)}
        {section(page.tickets)}
        {section(page.whereToSit)}
        {section(page.whatToBring)}
        {section(page.raceDayTips)}
        <IndyCarFanReports fan={page.fansSay} anchorPrefix={anchor} />
        {section(page.lastRace)}
        <IndyCarFaq items={page.faq} anchorPrefix={anchor} />
        <IndyCarSources sources={page.sources} anchorPrefix={anchor} />
        <Link href={indyCarSectionHref(venue.slug)} className={LINK}>
          Full IndyCar guide for {venue.name}
        </Link>
      </div>
    </section>
  )
}

/**
 * Race-page guide for a 2027 IndyCar race. Renders nothing unless the
 * circuit's IndyCar venue is built. Takes plain race fields so the race page
 * can load it without pulling venue data into its own bundle.
 */
export function IndyCarRaceSummary({
  seriesSlug,
  season,
  circuitHubPath
}: {
  seriesSlug?: string | null
  season?: number | null
  circuitHubPath?: string | null
}) {
  const venue = getBuiltIndyCarVenueForRace({
    seriesSlug,
    season,
    circuitHubPath
  })
  if (!venue) return null
  return <IndyCarRaceSummaryCard venue={venue} />
}
