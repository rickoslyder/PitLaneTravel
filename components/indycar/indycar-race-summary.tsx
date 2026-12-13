import type { ReactNode } from "react"
import { Check } from "lucide-react"
import { RaceSessionTable } from "@/components/races/tabs/RaceSessionTable"
import {
  OfficialTicketLink,
  TicketsEmptyState
} from "@/components/races/tickets/TicketsEmptyState"
import { StatusChip } from "@/components/races/ticket-status-chip"
import {
  getBuiltIndyCarVenueForRace,
  type IndyCarVenue
} from "@/content/indycar-venues"
import type {
  IndyCarBlock,
  IndyCarParagraph,
  IndyCarTile
} from "@/content/indycar-venues/types"
import { circuitTypeForSlug } from "@/data/indycar-circuit-types"
import { INDYCAR_VENUE_MAPS } from "@/data/indycar-venue-maps"
import {
  INDYCAR_OVERVIEW_MOBILE_SRC,
  INDYCAR_VENUE_PHOTOS,
  INDYCAR_WHERE_TO_SIT_MOBILE_SRC,
  type IndyCarPhotoImage
} from "@/data/indycar-venue-photos"
import { ticketKeyFact } from "@/lib/race-key-facts"
import { ticketChip } from "@/lib/race-tile"
import type { RaceFactsSession } from "@/lib/race-facts"
import { IndyCarBlocks, IndyCarGuideSection } from "./indycar-blocks"
import { IndyCarFactTile } from "./indycar-fact-tile"
import { IndyCarFanReports } from "./indycar-fan-reports"
import { IndyCarFaqAccordion } from "./indycar-faq"
import {
  INDYCAR_RACE_ANCHOR,
  indyCarDate,
  indyCarSectionId
} from "./indycar-format"
import {
  IndyCarGettingThere,
  type IndyCarCoordinates
} from "./indycar-getting-there"
import { IndyCarInlineMap, IndyCarMapCredit } from "./indycar-map"
import { IndyCarPhotoCreditLine, IndyCarPhotoFigure } from "./indycar-photo"
import { IndyCarPriceCards, IndyCarPriceSteps } from "./indycar-price-cards"
import { IndyCarSecNav } from "./indycar-sec-nav"
import { IndyCarSeatingPicker } from "./indycar-seating"
import { SourceLink } from "./indycar-section"
import { IndyCarSourceList } from "./indycar-sources"
import { IndyCarPendingNote } from "./indycar-states"
import { indyCarPlainText, IndyCarText } from "./indycar-text"
import { IndyCarVenueArt } from "./indycar-venue-art"

/** The page sections, in order. */
export const INDYCAR_RACE_PARTS = [
  { key: "glance", label: "At a glance" },
  { key: "tickets", label: "Tickets" },
  { key: "where-to-sit", label: "Where to sit" },
  { key: "getting-there", label: "Getting there" },
  { key: "weekend", label: "Race weekend" },
  { key: "tips", label: "Fan tips" },
  { key: "faq", label: "FAQ" },
  { key: "sources", label: "Sources and photo credits" }
] as const

type PartKey = (typeof INDYCAR_RACE_PARTS)[number]["key"]

const partId = (key: PartKey) => indyCarSectionId(INDYCAR_RACE_ANCHOR, key)

/** What the race page itself brings to the venue template. */
export type IndyCarRaceExtras = {
  raceName?: string
  raceSlug?: string | null
  /** The race's key facts block. */
  keyFacts?: ReactNode
  /** Ticket rows from the catalogue, when there are any. */
  ticketRows?: ReactNode
  /** Says the race is cancelled or finished. */
  ticketNotice?: ReactNode
  /** Link to the circuit's grandstand guide. */
  seatingLink?: ReactNode
  /** The site's fan tips for this race. */
  fanTips?: ReactNode
  sessions?: readonly RaceFactsSession[]
  /** Where the circuit is, for the location map. */
  coordinates?: IndyCarCoordinates | null
  /** Finished or cancelled: no ticket button. */
  closed?: boolean
}

function Part({
  partKey,
  title,
  lead,
  aside,
  children
}: {
  partKey: PartKey
  title?: string
  lead?: ReactNode
  aside?: ReactNode
  children: ReactNode
}) {
  const id = partId(partKey)
  const headingId = `${id}-heading`
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      data-indycar-part={partKey}
      className="min-w-0 scroll-mt-32 space-y-5"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div className="min-w-0">
          <h2 id={headingId} className="text-h2 font-semibold">
            {title ??
              INDYCAR_RACE_PARTS.find(part => part.key === partKey)!.label}
          </h2>
          {lead ? (
            <div className="text-muted-foreground mt-1 max-w-[70ch]">
              {lead}
            </div>
          ) : null}
        </div>
        {aside}
      </div>
      {children}
    </section>
  )
}

/** A section's opening paragraphs as its lead, and the blocks after them. */
function splitLead(blocks: readonly IndyCarBlock[]): {
  lead: IndyCarParagraph[]
  rest: IndyCarBlock[]
} {
  const [first, ...rest] = blocks
  return first && "paragraphs" in first
    ? { lead: first.paragraphs, rest }
    : { lead: [], rest: [...blocks] }
}

function lead(paragraphs: readonly IndyCarParagraph[]): ReactNode {
  return paragraphs.length > 0 ? (
    <IndyCarBlocks blocks={[{ paragraphs: [...paragraphs] }]} />
  ) : null
}

function checkedDate(venue: IndyCarVenue): string | null {
  for (const item of venue.racePage?.sources.items ?? []) {
    for (const segment of item.text) {
      if (typeof segment !== "string") return indyCarDate(segment.checkedOn)
    }
  }
  return null
}

function venuePhotos(slug: string): IndyCarPhotoImage[] {
  const seen = new Set<string>()
  return Object.values(INDYCAR_VENUE_PHOTOS[slug] ?? {}).filter(photo => {
    if (seen.has(photo.commonsUrl)) return false
    seen.add(photo.commonsUrl)
    return true
  })
}

/**
 * The IndyCar venue race page below its hero: at a glance, tickets, where to
 * sit, getting there, race weekend, fan tips, FAQ and sources. A place with no
 * drawing or photo of its own shows the track outline, a location map or the
 * series card; a missing fact says it is missing.
 */
export function IndyCarRaceTemplate({
  venue,
  raceName,
  raceSlug,
  keyFacts,
  ticketRows,
  ticketNotice,
  seatingLink,
  fanTips,
  sessions = [],
  coordinates = null,
  closed = false
}: { venue: IndyCarVenue } & IndyCarRaceExtras) {
  const page = venue.racePage
  if (venue.status !== "built" || !page) return null
  const template = venue.template ?? null
  const maps = INDYCAR_VENUE_MAPS[venue.slug]
  const overview = INDYCAR_VENUE_PHOTOS[venue.slug]?.overview
  const seated = INDYCAR_VENUE_PHOTOS[venue.slug]?.["where-to-sit"]
  const checked = checkedDate(venue)
  const seller = ticketKeyFact(raceSlug)
  const chip = ticketChip({ slug: raceSlug, finished: closed })
  const tiles: IndyCarTile[] =
    template?.tiles ??
    page.atAGlance.rows.map(row => ({
      icon: "flag" as const,
      label: row.label,
      value:
        typeof row.text === "string"
          ? row.text.trim() || null
          : row.text.length > 0
            ? indyCarPlainText(row.text)
            : null
    }))
  const moreFacts = template
    ? page.atAGlance.rows.filter(
        row => !template.tileRowLabels.includes(row.label)
      )
    : []
  const tickets = splitLead(page.tickets.blocks)
  const seating = splitLead(page.whereToSit.blocks)
  const picker = template?.seating ?? null
  // The stand table says what the stand cards said.
  const seatingRest =
    picker && picker.stands.length > 0
      ? seating.rest.filter(block => !("stands" in block))
      : seating.rest
  const gettingThereLead = splitLead(
    venue.circuitGuide?.gettingThere.blocks ?? []
  ).lead
  const weekend = splitLead(page.schedule.blocks)
  const hasDays = page.schedule.blocks.some(
    block => "days" in block && block.days.length > 0
  )
  const credits = venuePhotos(venue.slug)
  const nav = INDYCAR_RACE_PARTS.filter(
    part =>
      part.key !== "sources" && (part.key !== "faq" || page.faq.length > 0)
  ).map(part => ({ id: partId(part.key), label: part.label }))

  return (
    <div
      data-indycar-race-summary=""
      className="max-w-page px-gutter mx-auto w-full min-w-0"
    >
      <IndyCarSecNav items={nav} />
      <div className="min-w-0 space-y-12 pt-8">
        <Part
          partKey="glance"
          lead={
            checked
              ? `Checked ${checked}. Sources are listed at the end of the page.`
              : null
          }
        >
          <div className="indycar-glance">
            <dl
              data-indycar-at-a-glance=""
              className="grid min-w-0 grid-cols-2 content-start gap-2 sm:gap-4 md:grid-cols-4"
            >
              {tiles.map(tile => (
                <IndyCarFactTile key={tile.label} tile={tile} />
              ))}
            </dl>
            <figure className="bg-card min-w-0 self-start overflow-hidden rounded-lg border">
              <div className="p-3">
                {maps ? (
                  <IndyCarInlineMap
                    map={maps.outline}
                    id={`${venue.slug}-outline`}
                  />
                ) : (
                  <IndyCarVenueArt venue={venue} />
                )}
              </div>
              <figcaption className="space-y-1 border-t p-3">
                {template?.trackCaption ? (
                  <p className="text-sm font-semibold">
                    {template.trackCaption}
                  </p>
                ) : null}
                {maps ? <IndyCarMapCredit note="Our drawing." /> : null}
              </figcaption>
            </figure>
          </div>
          <IndyCarGuideSection
            section={page.summary}
            anchorPrefix={INDYCAR_RACE_ANCHOR}
          />
          {moreFacts.length > 0 ? (
            <dl
              data-indycar-more-facts=""
              className="bg-card max-w-3xl divide-y rounded-lg border px-4"
            >
              {moreFacts.map(row => (
                <div
                  key={row.label}
                  data-fact={row.label}
                  className="flex min-w-0 flex-col gap-1 py-3 sm:flex-row sm:gap-4"
                >
                  <dt className="text-muted-foreground shrink-0 font-medium sm:w-48">
                    {row.label}
                  </dt>
                  <dd className="min-w-0 break-words">
                    <IndyCarText text={row.text} />
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
          {page.atAGlance.note ? (
            <p className="max-w-[70ch] break-words">
              <IndyCarText text={page.atAGlance.note} />
            </p>
          ) : null}
          {keyFacts}
        </Part>

        <Part
          partKey="tickets"
          lead={lead(tickets.lead)}
          aside={
            <div className="flex flex-wrap items-center gap-3">
              {chip ? (
                <StatusChip status={chip.status} label={chip.label} />
              ) : null}
              {checked ? (
                <p className="text-muted-foreground inline-flex items-center gap-1.5 text-sm">
                  <Check aria-hidden="true" className="size-4" />
                  Checked{" "}
                  {seller?.checkedOnLabel.replace(/^checked /, "") ??
                    checked}{" "}
                  on the official seller
                </p>
              ) : null}
            </div>
          }
        >
          {ticketNotice}
          {template && template.priceCards.length > 0 ? (
            <IndyCarPriceCards
              cards={template.priceCards}
              currency={template.race.currency}
            />
          ) : ticketRows || closed ? null : (
            <TicketsEmptyState
              raceName={raceName ?? page.title}
              officialTicketUrl={seller?.sellerUrl}
              officialLinkLabel={seller?.sellerName}
              officialLinkNote="Opens the official seller's site in a new tab."
              ticket={seller}
            />
          )}
          {picker && picker.stands.length > 0 && template ? (
            <IndyCarPriceSteps
              stands={picker.stands}
              currency={template.race.currency}
              note={
                picker.priceNote ??
                `From the stands still on sale${checked ? ` on ${checked}` : ""}, at face value before fees.`
              }
            />
          ) : null}
          <IndyCarBlocks
            blocks={tickets.rest}
            caption={`${page.title} tickets`}
          />
          {page.tickets.sourceUrl ? (
            <SourceLink href={page.tickets.sourceUrl} />
          ) : null}
          {ticketRows}
          {!closed && seller ? (
            <OfficialTicketLink
              href={seller.sellerUrl}
              label={template?.sellerCta ?? seller.sellerName}
              note={`${seller.sellerName}. Opens in a new tab.`}
              linkClassName="bg-brand text-brand-foreground hover:bg-brand-hover inline-flex min-h-11 items-center rounded-md px-4 font-semibold"
            />
          ) : null}
        </Part>

        <Part partKey="where-to-sit" lead={lead(seating.lead)}>
          {picker && template ? (
            <IndyCarSeatingPicker
              slug={venue.slug}
              seating={picker}
              maps={
                maps
                  ? { desktop: maps.zonesDesktop, mobile: maps.zonesMobile }
                  : null
              }
              art={
                <IndyCarVenueArt
                  venue={venue}
                  note="The track only. Stands and zones are not marked on it."
                />
              }
              currency={template.race.currency}
              tableTitle={picker.tableTitle ?? "Race Day reserved seats"}
              checkedOn={checked}
            />
          ) : null}
          <div className="grid min-w-0 gap-4 md:grid-cols-2">
            {seated ? (
              <IndyCarPhotoFigure
                photo={seated}
                mobileSrc={INDYCAR_WHERE_TO_SIT_MOBILE_SRC[venue.slug]}
              />
            ) : overview ? (
              <IndyCarPhotoFigure
                photo={overview}
                mobileSrc={INDYCAR_OVERVIEW_MOBILE_SRC[venue.slug]}
              />
            ) : (
              <IndyCarVenueArt
                venue={venue}
                shape="photo"
                className="self-start"
              />
            )}
            <div className="min-w-0 space-y-4">
              <IndyCarBlocks blocks={seatingRest} caption="Where to sit" />
            </div>
          </div>
          {page.whereToSit.sourceUrl ? (
            <SourceLink href={page.whereToSit.sourceUrl} />
          ) : null}
          {seatingLink}
        </Part>

        <Part partKey="getting-there" lead={lead(gettingThereLead)}>
          <IndyCarGettingThere
            venue={venue}
            circuitType={circuitTypeForSlug(venue.slug)}
            coordinates={coordinates}
          />
        </Part>

        <Part
          partKey="weekend"
          lead={lead(weekend.lead)}
          aside={
            template?.race.scheduleProvisional ? (
              <StatusChip status="coming_soon" label="Provisional schedule" />
            ) : null
          }
        >
          <IndyCarBlocks
            blocks={weekend.rest}
            caption={page.schedule.title}
            raceDays={venue.raceDays}
          />
          <RaceSessionTable sessions={sessions} />
          {sessions.length === 0 ? (
            <IndyCarPendingNote
              title={
                hasDays
                  ? "2027 session times: not published yet."
                  : "2027 times not published yet."
              }
            >
              <p>We add them once the organiser publishes them.</p>
              {page.schedule.sourceUrl ? (
                <SourceLink
                  href={page.schedule.sourceUrl}
                  label="Official schedule"
                />
              ) : null}
            </IndyCarPendingNote>
          ) : null}
          <IndyCarGuideSection
            section={page.lastRace}
            anchorPrefix={INDYCAR_RACE_ANCHOR}
          />
        </Part>

        <Part partKey="tips" lead="From the organisers' own guidance, dated.">
          <IndyCarGuideSection
            section={page.raceDayTips}
            anchorPrefix={INDYCAR_RACE_ANCHOR}
          />
          <IndyCarGuideSection
            section={page.whatToBring}
            anchorPrefix={INDYCAR_RACE_ANCHOR}
          />
          <IndyCarFanReports
            fan={page.fansSay}
            anchorPrefix={INDYCAR_RACE_ANCHOR}
          />
          {fanTips}
        </Part>

        {page.faq.length > 0 ? (
          <Part partKey="faq">
            <IndyCarFaqAccordion items={page.faq} />
          </Part>
        ) : null}

        <Part partKey="sources">
          <IndyCarSourceList sources={page.sources} />
          {venue.circuitGuide ? (
            <div className="space-y-3">
              <h3 className="text-lg font-semibold">
                Travel and track sources
              </h3>
              <IndyCarSourceList sources={venue.circuitGuide.sources} />
            </div>
          ) : null}
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Photo and map credits</h3>
            <ul className="space-y-2" data-indycar-credits="">
              {credits.map(photo => (
                <li key={photo.commonsUrl} className="attribution">
                  {photo.caption} <IndyCarPhotoCreditLine photo={photo} />
                </li>
              ))}
            </ul>
            {maps ? <IndyCarMapCredit note="Maps: our drawings." /> : null}
          </div>
        </Part>
      </div>
    </div>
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
  circuitHubPath,
  ...extras
}: {
  seriesSlug?: string | null
  season?: number | null
  circuitHubPath?: string | null
} & IndyCarRaceExtras) {
  const venue = getBuiltIndyCarVenueForRace({
    seriesSlug,
    season,
    circuitHubPath
  })
  if (!venue) return null
  return <IndyCarRaceTemplate venue={venue} {...extras} />
}
