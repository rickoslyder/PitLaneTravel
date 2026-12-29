import { measured } from "@/components/units/measure"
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
import { officialTicketStatusEntry } from "@/lib/public-ticket-status"
import { buildRaceTickets } from "@/lib/race-tickets-view-model"
import { GiftBlock } from "@/components/races/tickets/race-tickets-panels"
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
import { IndyCarSeatingPicker } from "./indycar-seating"
import { SourceLink } from "./indycar-section"
import { IndyCarSourceList } from "./indycar-sources"
import { IndyCarPendingNote } from "./indycar-states"
import { indyCarPlainText, IndyCarText } from "./indycar-text"
import { IndyCarVenueArt } from "./indycar-venue-art"
import {
  RaceGuideBareSection,
  RaceGuideSection
} from "@/components/races/guide/race-guide-section"
import { RaceSectionNav } from "@/components/races/guide/race-section-nav"
import { RaceEssentialsSection } from "@/components/races/companion/race-essentials-section"
import { OpenOnHash } from "@/components/races/guide/open-on-hash"
import { MoreDisclosure } from "@/components/races/guide/more-disclosure"
import { FlightSearchLink } from "@/components/races/travel/flight-search-link"
import type { StayWindow } from "@/lib/stay-window"
import { RaceExperienceBand } from "@/components/races/guide/race-experience"
import { indyCarExperience } from "./indycar-experience"
import {
  guideNavItems,
  type RaceGuideSectionId
} from "@/components/races/guide/race-guide-sections"

/**
 * The page sections, in order. The keys are the race page's own section ids,
 * so a link to #seats or #travel lands on the same section on every race.
 */
export const INDYCAR_RACE_PARTS = [
  { key: "glance", label: "At a glance" },
  { key: "tickets", label: "Tickets" },
  { key: "seats", label: "Seats" },
  { key: "weekend", label: "Weekend" },
  { key: "travel", label: "Travel" },
  { key: "tips", label: "Tips" },
  { key: "sources", label: "Sources and photo credits" }
] as const

type PartKey = (typeof INDYCAR_RACE_PARTS)[number]["key"]

const partId = (key: PartKey) => key

/** What the race page itself brings to the venue template. */
export type IndyCarRaceExtras = {
  raceName?: string
  raceSlug?: string | null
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
  /** The race day, so tickets for other days are not counted as race-day entry. */
  raceDate?: string
  /** The days to plan for; the flight link starts with them. */
  stay?: StayWindow | null
  /** Race page content that belongs at the end of a section, by section. */
  extraSections?: Partial<Record<RaceGuideSectionId, ReactNode>>
  /** The jump nav is drawn by the race page, not by this template. */
  withoutNav?: boolean
  /** The red button on the nav, on a desktop, in the buy-now state. */
  navCta?: { href: string; label: string } | null
}

const CURRENCY_PREFIX: Record<string, string> = {
  USD: "US$",
  CAD: "C$",
  EUR: "€",
  GBP: "£"
}

/** "USD" becomes "US$" so the view model can read the price. */
function currencyPrefix(code: string | undefined): string {
  return code ? (CURRENCY_PREFIX[code] ?? `${code} `) : ""
}

function Part({
  partKey,
  title,
  lead,
  aside,
  tone,
  children
}: {
  partKey: Exclude<PartKey, "glance" | "sources">
  title: string
  lead?: ReactNode
  aside?: ReactNode
  tone?: "paper" | "stone" | "ink"
  children: ReactNode
}) {
  return (
    <RaceGuideSection
      id={partKey}
      title={title}
      tone={tone}
      lead={
        lead || aside ? (
          <>
            {lead}
            {aside}
          </>
        ) : null
      }
      className="indycar-part"
    >
      <div data-indycar-part={partKey} className="min-w-0 space-y-5">
        {children}
      </div>
    </RaceGuideSection>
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
  ticketRows,
  ticketNotice,
  seatingLink,
  fanTips,
  sessions = [],
  coordinates = null,
  closed = false,
  raceDate,
  stay = null,
  extraSections,
  withoutNav = false,
  navCta = null
}: { venue: IndyCarVenue } & IndyCarRaceExtras) {
  const page = venue.racePage
  if (venue.status !== "built" || !page) return null
  const template = venue.template ?? null
  const maps = INDYCAR_VENUE_MAPS[venue.slug]
  const overview = INDYCAR_VENUE_PHOTOS[venue.slug]?.overview
  const seated = INDYCAR_VENUE_PHOTOS[venue.slug]?.["where-to-sit"]
  const checked = checkedDate(venue)
  const bringCount = page.whatToBring.blocks.reduce(
    (total, block) => total + ("list" in block ? block.list.items.length : 0),
    0
  )
  const seller = ticketKeyFact(raceSlug)
  const chip = ticketChip({ slug: raceSlug, finished: closed })
  const raceTickets = buildRaceTickets({
    race: {
      slug: raceSlug,
      name: raceName ?? page.title,
      date: raceDate ?? ""
    },
    checked: officialTicketStatusEntry(raceSlug) ?? null,
    extraLines: (template?.priceCards ?? []).map(card => ({
      label: card.title,
      price: `${card.from ? "From " : ""}${currencyPrefix(template?.race.currency)}${card.price}`,
      covers: card.covers
    })),
    finished: closed
  })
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
  const sourceCount =
    page.sources.items.length +
    (venue.circuitGuide?.sources.items.length ?? 0) +
    credits.length

  const experience = indyCarExperience(venue)
  const guideNav = guideNavItems([
    "glance",
    ...(experience ? (["experience"] as const) : []),
    "tickets",
    "seats",
    "weekend",
    "travel",
    ...(extraSections?.essentials ? (["essentials"] as const) : []),
    "tips"
  ])

  return (
    <div data-indycar-race-summary="" className="rg-page min-w-0">
      {withoutNav ? null : (
        <RaceSectionNav
          items={guideNav}
          cta={navCta}
          navAttributes={{ "data-indycar-secnav": "" }}
        />
      )}
      <OpenOnHash />
      <RaceGuideBareSection id="glance" label="At a glance" first>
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
                  {measured(template.trackCaption)}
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
        {moreFacts.length > 0 ||
        page.atAGlance.note ||
        extraSections?.glance ? (
          <MoreDisclosure
            label="more facts"
            summary={`Show ${moreFacts.length > 0 ? `all ${moreFacts.length} more facts` : "more facts"}`}
            name="glance-more"
          >
            <div className="space-y-4">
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
              {extraSections?.glance}
            </div>
          </MoreDisclosure>
        ) : null}
      </RaceGuideBareSection>

      {experience ? <RaceExperienceBand experience={experience} /> : null}

      <Part
        partKey="tickets"
        title="Tickets"
        tone="stone"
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
                {seller?.checkedOnLabel.replace(/^checked /, "") ?? checked} on
                the official seller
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
          <MoreDisclosure
            label="price steps"
            summary="Show the price steps"
            name="price-steps"
          >
            <IndyCarPriceSteps
              stands={picker.stands}
              currency={template.race.currency}
              note={
                picker.priceNote ??
                `From the stands still on sale${checked ? ` on ${checked}` : ""}, at face value before fees.`
              }
            />
          </MoreDisclosure>
        ) : null}
        {tickets.rest.length > 0 ? (
          <MoreDisclosure
            label="ticket details"
            summary={`Show ticket details (${tickets.rest.length} ${tickets.rest.length === 1 ? "part" : "parts"})`}
            name="ticket-details"
          >
            <div className="space-y-5">
              <IndyCarBlocks
                blocks={tickets.rest}
                caption={`${page.title} tickets`}
              />
            </div>
          </MoreDisclosure>
        ) : null}
        {page.tickets.sourceUrl ? (
          <SourceLink href={page.tickets.sourceUrl} />
        ) : null}
        {ticketRows}
        {!closed && seller ? (
          <OfficialTicketLink
            href={seller.sellerUrl}
            label={template?.sellerCta ?? seller.sellerName}
            note={
              raceTickets.sellers[0]?.disclosure ??
              `${seller.sellerName}. Opens in a new tab.`
            }
            buy={raceTickets.state === "buy_now"}
            linkClassName={`rg-btn ${raceTickets.state === "buy_now" ? "rg-btn-cta" : "rg-btn-ink"}`}
          />
        ) : null}
        <GiftBlock cells={raceTickets.gift} />
        {extraSections?.tickets}
      </Part>

      <Part
        partKey="seats"
        title={`Where to sit at ${venue.name}`}
        lead={lead(seating.lead)}
      >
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
        <MoreDisclosure
          label="seating photo and details"
          summary={`Show the seating photo and details (${1 + seatingRest.length} ${seatingRest.length === 0 ? "item" : "items"})`}
          name="seating-details"
        >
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
        </MoreDisclosure>
        {page.whereToSit.sourceUrl ? (
          <SourceLink href={page.whereToSit.sourceUrl} />
        ) : null}
        {seatingLink}
        {extraSections?.seats ? (
          <MoreDisclosure
            label="circuit history"
            summary="Show the circuit history"
            name="circuit-history"
          >
            {extraSections.seats}
          </MoreDisclosure>
        ) : null}
      </Part>

      <Part
        partKey="weekend"
        title="Race weekend"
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
        <MoreDisclosure
          label="last race"
          summary={`Show ${page.lastRace.title.toLowerCase()}`}
          name="last-race"
        >
          <IndyCarGuideSection
            section={page.lastRace}
            anchorPrefix={INDYCAR_RACE_ANCHOR}
          />
        </MoreDisclosure>
        {extraSections?.weekend}
      </Part>

      <Part
        partKey="travel"
        title="Getting there and where to stay"
        lead={lead(gettingThereLead)}
      >
        {!closed ? (
          <FlightSearchLink
            airportCode={template?.airports?.[0]?.code}
            window={stay}
          />
        ) : null}
        <IndyCarGettingThere
          venue={venue}
          circuitType={circuitTypeForSlug(venue.slug)}
          coordinates={coordinates}
        />
        {extraSections?.travel ? (
          <MoreDisclosure
            label="more travel options"
            summary="Show more travel options and things to do"
            name="more-travel"
          >
            <div className="space-y-6">{extraSections.travel}</div>
          </MoreDisclosure>
        ) : null}
      </Part>

      {extraSections?.essentials ? (
        <RaceEssentialsSection className="indycar-part">
          <div className="min-w-0">{extraSections.essentials}</div>
        </RaceEssentialsSection>
      ) : null}

      <Part
        partKey="tips"
        title="Before you go"
        lead="From the organisers' own guidance, dated."
      >
        <IndyCarGuideSection
          section={page.raceDayTips}
          anchorPrefix={INDYCAR_RACE_ANCHOR}
        />
        <MoreDisclosure
          label="what to bring"
          summary={`Show ${page.whatToBring.title.toLowerCase()}${bringCount > 0 ? `: ${bringCount} items` : ""}`}
          name="what-to-bring"
        >
          <IndyCarGuideSection
            section={page.whatToBring}
            anchorPrefix={INDYCAR_RACE_ANCHOR}
          />
        </MoreDisclosure>
        {page.fansSay.cards.length > 0 ? (
          <MoreDisclosure
            label="fan reports"
            summary={`${page.fansSay.title} (${page.fansSay.cards.length} ${page.fansSay.cards.length === 1 ? "report" : "reports"})`}
            name="fans-say"
          >
            <IndyCarFanReports
              fan={page.fansSay}
              anchorPrefix={INDYCAR_RACE_ANCHOR}
            />
          </MoreDisclosure>
        ) : (
          <IndyCarFanReports
            fan={page.fansSay}
            anchorPrefix={INDYCAR_RACE_ANCHOR}
          />
        )}
        {fanTips}
        {page.faq.length > 0 ? (
          <div className="space-y-3" data-indycar-part="faq">
            <h3 className="rg-h3">Frequently asked questions</h3>
            <MoreDisclosure
              label="questions"
              summary={`Frequently asked questions (${page.faq.length})`}
              name="faq"
            >
              <IndyCarFaqAccordion items={page.faq} />
            </MoreDisclosure>
          </div>
        ) : null}
        {extraSections?.tips}
      </Part>

      <section
        id="sources"
        aria-labelledby="sources-heading"
        data-indycar-part="sources"
        data-race-section="sources"
        className="rg-endnote min-w-0"
      >
        <div className="rg-wrap space-y-6">
          <h2 id="sources-heading" tabIndex={-1} className="rg-h3">
            Sources and photo credits
          </h2>
          <MoreDisclosure
            label="sources and photo credits"
            summary={`Show sources and photo credits (${sourceCount})`}
            name="sources"
          >
            <div className="space-y-6">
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
            </div>
          </MoreDisclosure>
        </div>
      </section>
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
