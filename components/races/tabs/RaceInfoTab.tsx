import { measured } from "@/components/units/measure"
import { PhotoAttribution } from "@/components/photos/photo-attribution"
import {
  CappedItems,
  MoreDisclosure
} from "@/components/races/guide/more-disclosure"
import { AirportLocatorMap } from "@/components/travel/airport-locator-map"
import type { ReactNode } from "react"
import Link from "next/link"
import {
  ArrowRight,
  CalendarDays,
  Flag,
  Hotel,
  Map as MapIcon,
  Plane,
  Route,
  Ticket
} from "lucide-react"
import { RaceWithDetails } from "@/types/race"
import { SelectRaceHistory } from "@/db/schema/race-history-schema"
import { TrackOverview } from "../track-info/TrackOverview"
import { LapRecord, lapRecordHasData } from "../track-info/LapRecord"
import { CircuitHistory } from "../history/CircuitHistory"
import { TrackMap } from "../track-map"
import { circuitFactsForRace } from "@/lib/circuit-facts"
import { raceTrackMap } from "@/lib/race-track-map"
import {
  finishedRaceSentence,
  replacedRoundDescription
} from "@/lib/replaced-rounds"
import { demotedMarkdownHeadings } from "@/components/design/markdown-headings"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { withGreatBritainEPrixAlias } from "@/config/formula-e-london"
import {
  buildRaceInfoFill,
  raceInfoFillHasData,
  type RaceInfoFill,
  type RaceInfoFillCard,
  type RaceInfoFillImage,
  type RaceInfoFillLink,
  type RaceInfoFillOptions,
  type RaceInfoFillSection
} from "@/lib/race-info-fill"
import { raceKeyFacts } from "@/lib/race-key-facts"
import { TRAVEL_HUB_UI } from "@/lib/travel-hub-ui-copy"
import {
  formatDisplayDates,
  formatTravelDistance,
  formatTravelMapDistance,
  formatUkDatesInText
} from "@/lib/brand-format"
import { cn } from "@/lib/utils"
import { CardTable } from "@/components/circuits/card-table"
import { WhatFansSay } from "@/components/races/what-fans-say/what-fans-say"
import { OfficialAccessNote } from "@/components/races/what-fans-say/official-access-note"
import { officialAccessNoteForRaceSlug } from "@/content/race-official-access-notes"
import "@/styles/prose.css"

export interface RaceInfoTabProps {
  race: RaceWithDetails
  history?: SelectRaceHistory
  /** Official session times, when known. Placeholder day labels are ignored. */
  sessions?: RaceInfoFillOptions["sessions"]
  /** A result for this race only. Omitted when none is stored. */
  result?: RaceInfoFillOptions["result"]
  travelContent?: RaceInfoFillOptions["travelContent"]
  hubHasTravel?: boolean
  raceFacts?: RaceInfoFillOptions["raceFacts"]
}

function raceTrackDiagram(race: RaceWithDetails) {
  return raceTrackMap({
    seriesSlug: race.series?.slug,
    circuitName: race.circuit?.name,
    storedUrl: race.circuit?.track_map_url
  })
}

function raceCircuitFacts(race: RaceWithDetails, options: RaceInfoFillOptions) {
  return circuitFactsForRace(race, {
    hasPublishedLength: options.raceFacts?.circuit.length_km != null
  })
}

export function raceInfoContent(
  race: RaceWithDetails,
  history?: SelectRaceHistory,
  options: RaceInfoFillOptions = {}
): {
  hasLegacyContent: boolean
  fill: RaceInfoFill
} {
  const description = withGreatBritainEPrixAlias(
    race.slug,
    replacedRoundDescription(race.slug, race.description?.trim())
  )
  const showCircuit =
    raceCircuitFacts(race, options).length > 0 || lapRecordHasData(race)
  const hasLegacyContent = Boolean(
    description || showCircuit || raceTrackDiagram(race) || history
  )
  const fill = buildRaceInfoFill(race, {
    omitCircuitStats: showCircuit,
    sessions: options.sessions,
    result: options.result,
    travelContent: options.travelContent,
    hubHasTravel: options.hubHasTravel,
    raceFacts: options.raceFacts
  })
  return { hasLegacyContent, fill }
}

export function raceInfoTabHasData(
  race: RaceWithDetails,
  history?: SelectRaceHistory,
  options: RaceInfoFillOptions = {}
): boolean {
  const { hasLegacyContent, fill } = raceInfoContent(race, history, options)
  return hasLegacyContent || raceInfoFillHasData(fill)
}

function SectionHeading({
  id,
  icon: Icon,
  children
}: {
  id?: string
  icon?: typeof Plane
  children: ReactNode
}) {
  return (
    <h2
      id={id}
      className={cn("text-h2 font-semibold", Icon && "flex items-center gap-2")}
    >
      {Icon ? (
        <span className="bg-copper-100 text-copper-900 flex size-9 shrink-0 items-center justify-center rounded-full">
          <Icon className="size-5" aria-hidden="true" />
        </span>
      ) : null}
      {children}
    </h2>
  )
}

function GlanceTile({
  label,
  value,
  detail,
  icon: Icon
}: {
  label: string
  value: string
  detail?: ReactNode
  icon: typeof Plane
}) {
  return (
    <div className="border-border bg-card rounded-lg border p-3">
      <dt className="text-muted-foreground text-small flex items-center gap-1.5 font-semibold uppercase tracking-wider">
        <Icon
          className="text-brand-text size-3.5 shrink-0"
          aria-hidden="true"
        />
        {label}
      </dt>
      <dd className="mt-1 font-semibold leading-snug">{value}</dd>
      {detail ? (
        <dd className="text-muted-foreground text-small">{detail}</dd>
      ) : null}
    </div>
  )
}

function OfficialLink({ link }: { link: RaceInfoFillLink }) {
  const className =
    "text-brand-text hover:text-brand-hover font-medium underline underline-offset-2"
  if (link.external) {
    return (
      <a
        href={link.href}
        className={className}
        target="_blank"
        rel="noopener noreferrer"
      >
        {link.label}
      </a>
    )
  }
  return (
    <Link href={link.href} className={className}>
      {link.label}
    </Link>
  )
}

function InfoImage({ image }: { image: RaceInfoFillImage }) {
  return (
    <figure
      data-info-image=""
      className="border-border bg-card min-w-0 overflow-hidden rounded-lg border"
    >
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP with its own srcset */}
        <img
          src={image.src}
          srcSet={image.srcSet}
          sizes="(min-width: 1024px) 520px, 100vw"
          width={image.width}
          height={image.height}
          alt={image.alt}
          loading="lazy"
          decoding="async"
          className="h-auto w-full"
        />
        {image.credit ? (
          <PhotoAttribution>
            {image.sourcePageUrl ? (
              <a
                href={image.sourcePageUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {image.credit}
              </a>
            ) : (
              image.credit
            )}
          </PhotoAttribution>
        ) : null}
      </div>
      {image.caption ? (
        <figcaption className="attribution border-border border-t px-3 py-2">
          {image.caption}
        </figcaption>
      ) : null}
    </figure>
  )
}

function AirportFactRow({ card }: { card: RaceInfoFillCard }) {
  const name = card.title ?? card.label
  return (
    <li data-info-card={card.kind} className="flex gap-3 py-3">
      {card.code ? (
        <span className="border-copper-700/40 bg-copper-50 text-copper-900 text-small flex h-11 w-14 shrink-0 items-center justify-center rounded-md border font-mono font-bold tracking-wide">
          {card.code}
        </span>
      ) : null}
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{name}</p>
        <dl className="text-small mt-0.5 flex flex-wrap gap-x-4 gap-y-1">
          {card.label && card.label !== name ? (
            <div>
              <dt className="sr-only">Airport role</dt>
              <dd className="text-muted-foreground">{card.label}</dd>
            </div>
          ) : null}
          {card.value ? (
            <div>
              <dt className="sr-only">Distance</dt>
              <dd>{measured(formatTravelDistance(card.value))}</dd>
            </div>
          ) : null}
        </dl>
        {card.detail ? (
          <p className="text-small mt-1">{measured(card.detail)}</p>
        ) : null}
      </div>
    </li>
  )
}

function InfoFactCard({ card }: { card: RaceInfoFillCard }) {
  const showTitle = Boolean(card.title && card.title !== card.label)
  return (
    <article
      data-info-card={card.kind}
      className="border-border bg-card min-w-0 rounded-lg border p-4"
    >
      <p className="text-muted-foreground text-small font-semibold uppercase tracking-wider">
        {card.label}
      </p>
      {showTitle ? (
        <p className="mt-1 font-semibold leading-snug">{card.title}</p>
      ) : null}
      {card.value ? (
        <p
          className={cn(
            "leading-snug",
            showTitle
              ? "text-small text-muted-foreground mt-1"
              : "mt-1 font-semibold"
          )}
        >
          {measured(formatTravelDistance(card.value))}
        </p>
      ) : null}
      {card.detail ? (
        <p className="text-muted-foreground text-small mt-1">
          {measured(formatTravelDistance(card.detail))}
        </p>
      ) : null}
      {card.table ? (
        <div className="mt-2">
          <CardTable table={card.table} caption={card.title ?? card.label} />
        </div>
      ) : null}
      {card.afterTable ? (
        <p className="text-muted-foreground text-small mt-1">
          {measured(formatTravelDistance(card.afterTable))}
        </p>
      ) : null}
      {card.href && card.href.startsWith("https://") ? (
        <p className="text-small mt-2">
          <a
            href={card.href}
            className="text-brand-text underline underline-offset-2"
            target="_blank"
            rel="noopener noreferrer"
          >
            Official source
          </a>
        </p>
      ) : null}
    </article>
  )
}

function LinkList({ links }: { links: RaceInfoFillLink[] }) {
  if (links.length === 0) return null
  return (
    <ul className="text-small space-y-1">
      {links.map(link => (
        <li key={link.href}>
          <OfficialLink link={link} />
        </li>
      ))}
    </ul>
  )
}

function SessionsTable({ section }: { section: RaceInfoFillSection }) {
  if (section.sessions.length === 0) return null
  return (
    <div className="border-border overflow-x-auto rounded-lg border">
      <table className="text-small w-full text-left">
        <thead>
          <tr className="text-muted-foreground border-b">
            <th className="px-4 py-2 font-medium">Session</th>
            <th className="px-4 py-2 font-medium">Local time</th>
            <th className="px-4 py-2 font-medium">Source</th>
          </tr>
        </thead>
        <tbody>
          {section.sessions.map(session => (
            <tr
              key={`${session.name}:${session.time}`}
              data-session-status={session.status ?? "scheduled"}
              className="border-b last:border-0"
            >
              <td className="px-4 py-2 font-medium">
                {session.name}
                {session.status ? (
                  <span className="text-muted-foreground text-small ml-2 font-semibold uppercase tracking-wide">
                    {session.status}
                  </span>
                ) : null}
              </td>
              <td className="px-4 py-2">{session.time}</td>
              <td className="px-4 py-2">
                {session.sourceUrl?.startsWith("https://") ? (
                  <a
                    href={session.sourceUrl}
                    className="text-brand-text underline underline-offset-2"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Official source
                  </a>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const SECTION_ICONS: Partial<
  Record<RaceInfoFillSection["id"] | "getting-around", typeof Plane>
> = {
  "getting-there": Plane,
  "where-to-stay": Hotel,
  weekend: CalendarDays,
  "how-it-went": Flag,
  guides: MapIcon,
  "circuit-summary": MapIcon,
  "getting-around": Route
}

/** What the cards of a section are, for "Show all N ..." */
const OTHER_CARD_LABEL: Partial<Record<RaceInfoFillSection["id"], string>> = {
  "getting-there": "ways to get there",
  "where-to-stay": "places to stay",
  weekend: "weekend notes",
  "how-it-went": "notes",
  guides: "guides"
}

function InfoFillBody({
  section,
  cards,
  showImage = true,
  locator
}: {
  section: RaceInfoFillSection
  cards?: RaceInfoFillCard[]
  showImage?: boolean
  locator?: {
    circuitName: string
    latitude: number | null
    longitude: number | null
  } | null
}) {
  const visibleCards = cards ?? section.cards
  const airportCards = visibleCards.filter(card => card.kind === "airport")
  const otherCards = visibleCards.filter(card => card.kind !== "airport")
  const useAirportList = airportCards.length > 0
  const cardKey = (card: RaceInfoFillCard, index: number) =>
    `${card.kind}:${card.label}:${card.title ?? card.value ?? index}`
  const otherLabel = OTHER_CARD_LABEL[section.id] ?? "details"

  return (
    <>
      {showImage && section.image && !useAirportList ? (
        <InfoImage image={section.image} />
      ) : null}
      {section.paragraphs.map(paragraph => (
        <p key={paragraph} className="text-base">
          {paragraph}
        </p>
      ))}
      {useAirportList ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          <div>
            {otherCards.length > 0 ? (
              <div className="mb-3">
                <CappedItems
                  items={otherCards.map((card, index) => (
                    <InfoFactCard key={cardKey(card, index)} card={card} />
                  ))}
                  label={otherLabel}
                  name={`${section.id}-cards`}
                />
              </div>
            ) : null}
            <CappedItems
              layout="list"
              items={airportCards.map((card, index) => (
                <AirportFactRow key={cardKey(card, index)} card={card} />
              ))}
              label="airports"
              name={`${section.id}-airports`}
            />
          </div>
          {locator && locator.latitude != null && locator.longitude != null ? (
            <MoreDisclosure
              label="airport map"
              name={`${section.id}-airport-map`}
            >
              <AirportLocatorMap
                circuitName={locator.circuitName}
                latitude={locator.latitude}
                longitude={locator.longitude}
                airports={airportCards.map(card => ({
                  name: card.title ?? card.label,
                  code: card.code,
                  label: card.label,
                  distance: card.value
                }))}
              />
            </MoreDisclosure>
          ) : showImage && section.image ? (
            <InfoImage image={section.image} />
          ) : null}
        </div>
      ) : otherCards.length > 0 ? (
        <CappedItems
          items={otherCards.map((card, index) => (
            <InfoFactCard key={cardKey(card, index)} card={card} />
          ))}
          label={otherLabel}
          name={`${section.id}-cards`}
        />
      ) : null}
      {section.facts.length > 0 ? (
        <dl className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
          {section.facts.map(fact => (
            <div
              key={`${fact.term}:${fact.text}`}
              className="border-border bg-card rounded-lg border p-3"
            >
              <dt className="text-muted-foreground text-small font-semibold uppercase tracking-wider">
                {fact.term}
              </dt>
              <dd className="mt-1 font-semibold leading-snug">
                {formatTravelDistance(fact.text)}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
      <SessionsTable section={section} />
      <LinkList links={section.links} />
    </>
  )
}

function InfoFillSection({
  section,
  cards,
  showImage = true,
  headingId,
  heading,
  icon,
  locator
}: {
  section: RaceInfoFillSection
  cards?: RaceInfoFillCard[]
  showImage?: boolean
  headingId?: string
  heading?: string
  icon?: typeof Plane
  locator?: {
    circuitName: string
    latitude: number | null
    longitude: number | null
  } | null
}) {
  const Icon = icon ?? SECTION_ICONS[section.id]
  return (
    <section
      data-info-section={section.id}
      id={
        section.id === "getting-there" || section.id === "where-to-stay"
          ? section.id
          : undefined
      }
      aria-labelledby={headingId}
      className={cn(
        "border-border space-y-4 border-t pt-8",
        (section.id === "getting-there" || section.id === "where-to-stay") &&
          "scroll-mt-race"
      )}
    >
      <SectionHeading id={headingId} icon={Icon}>
        {heading ?? section.title}
      </SectionHeading>
      <InfoFillBody
        section={section}
        cards={cards}
        showImage={showImage}
        locator={locator}
      />
    </section>
  )
}

function CircuitGuideLink({ link }: { link: RaceInfoFillLink }) {
  return (
    <section className="border-border border-t pt-8">
      {link.external ? (
        <a
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className="border-border bg-card hover:border-foreground flex items-center gap-3 rounded-lg border p-4"
        >
          <span className="bg-copper-100 text-copper-900 flex size-11 shrink-0 items-center justify-center rounded-full">
            <MapIcon className="size-5" aria-hidden="true" />
          </span>
          <span>
            <span className="text-muted-foreground text-small block">
              Full circuit guide
            </span>
            <span className="font-semibold">{link.label}</span>
          </span>
          <ArrowRight className="ml-auto size-4 shrink-0" aria-hidden="true" />
        </a>
      ) : (
        <Link
          href={link.href}
          className="border-border bg-card hover:border-foreground flex items-center gap-3 rounded-lg border p-4"
        >
          <span className="bg-copper-100 text-copper-900 flex size-11 shrink-0 items-center justify-center rounded-full">
            <MapIcon className="size-5" aria-hidden="true" />
          </span>
          <span>
            <span className="text-muted-foreground text-small block">
              Full circuit guide
            </span>
            <span className="font-semibold">{link.label}</span>
          </span>
          <ArrowRight className="ml-auto size-4 shrink-0" aria-hidden="true" />
        </Link>
      )}
    </section>
  )
}

function GlanceGrid({
  race,
  fill
}: {
  race: RaceWithDetails
  fill: RaceInfoFill
}) {
  const facts = race.date ? raceKeyFacts(race, new Date()) : null
  const getting = fill.sections.find(section => section.id === "getting-there")
  const nearest =
    getting?.cards.find(card => card.label === "Nearest airport") ??
    getting?.cards.find(card => card.kind === "airport")
  const tiles: ReactNode[] = []

  if (facts?.dates) {
    tiles.push(
      <GlanceTile
        key="dates"
        label="Dates"
        value={facts.dates}
        icon={CalendarDays}
      />
    )
  }
  if (facts?.circuit) {
    tiles.push(
      <GlanceTile
        key="circuit"
        label="Circuit"
        value={facts.circuit}
        detail={facts.location ?? undefined}
        icon={Flag}
      />
    )
  }
  if (facts?.finished) {
    tiles.push(
      <GlanceTile
        key="tickets"
        label="Tickets"
        value={finishedRaceSentence(race.slug)}
        icon={Ticket}
      />
    )
  } else if (facts?.ticket) {
    tiles.push(
      <GlanceTile
        key="tickets"
        label="Tickets"
        value={facts.ticket.label}
        detail={
          <>
            {facts.ticket.checkedOnLabel}
            {" · "}
            <a
              href={facts.ticket.sellerUrl}
              className="text-brand-text underline underline-offset-2"
              target="_blank"
              rel="noopener noreferrer"
            >
              {facts.ticket.sellerName}
            </a>
          </>
        }
        icon={Ticket}
      />
    )
  }
  if (nearest) {
    tiles.push(
      <GlanceTile
        key="airport"
        label="Nearest airport"
        value={
          nearest.title
            ? nearest.code
              ? `${nearest.title} (${nearest.code})`
              : nearest.title
            : nearest.label
        }
        detail={
          nearest.value
            ? measured(formatTravelDistance(nearest.value))
            : nearest.value
        }
        icon={Plane}
      />
    )
  }

  if (tiles.length === 0) return null
  return (
    <dl className="mt-4 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
      {tiles}
    </dl>
  )
}

/**
 * The blocks of the race information, each ready to sit in its own section of
 * the race page. A block is null when there is nothing real to show.
 */
export type RaceInfoParts = {
  /** The description and the dates, circuit, tickets and airport tiles. */
  about: ReactNode
  /** The getting-there section and the organiser's access note. */
  gettingThere: ReactNode
  whereToStay: ReactNode
  gettingAround: ReactNode
  weekend: ReactNode
  /**
   * True when the weekend block already says where session times stand (the
   * published note, "listed below" or "not listed yet"), so the page must not
   * add a second session-times note beside it.
   */
  weekendStatesSessionTimes: boolean
  circuitSummary: ReactNode
  /** Track length, turns and the lap record. */
  circuitInfo: ReactNode
  trackMap: ReactNode
  history: ReactNode
  howItWent: ReactNode
  /** The link to the circuit guide. */
  circuitGuide: ReactNode
  guideLinks: ReactNode
  fansSay: ReactNode
  /** The best base from the stay cards, for the travel plan strip. */
  planBase: string | null
  /** How many stay cards the where-to-stay block holds. */
  whereToStayCount: number
}

export function raceInfoParts({
  race,
  history,
  sessions,
  result,
  travelContent,
  hubHasTravel,
  raceFacts
}: RaceInfoTabProps): RaceInfoParts {
  const baseDescription = race.description?.trim()
  const description =
    formatUkDatesInText(
      formatDisplayDates(
        withGreatBritainEPrixAlias(
          race.slug,
          replacedRoundDescription(race.slug, baseDescription)
        ) ?? ""
      )
    ) || null
  const facts = raceCircuitFacts(race, { raceFacts })
  const hasLapRecord = lapRecordHasData(race)
  const showCircuit = facts.length > 0 || hasLapRecord
  const trackMapUrl = race.circuit?.track_map_url
  const hasTrackMap = Boolean(raceTrackDiagram(race))
  const { fill: rawFill } = raceInfoContent(race, history, {
    sessions,
    result,
    travelContent,
    hubHasTravel,
    raceFacts
  })
  const fill = formatRaceInfoFillDates(rawFill)
  const fillById = (id: RaceInfoFillSection["id"]) =>
    fill.sections.find(section => section.id === id)

  const gettingThere = fillById("getting-there")
  const whereToStay = fillById("where-to-stay")
  const weekend = fillById("weekend")
  const howItWent = fillById("how-it-went")
  const guides = fillById("guides")
  const circuitSummary = fillById("circuit-summary")

  const gettingAirportsAndCity = gettingThere
    ? gettingThere.cards.filter(card => card.kind !== "transit")
    : []
  const transitCards = gettingThere
    ? gettingThere.cards.filter(card => card.kind === "transit")
    : []

  const isCircuitGuideLink = (link: RaceInfoFillLink) =>
    Boolean(race.circuit_hub_path && link.href === race.circuit_hub_path) ||
    /circuit.*guide$/i.test(link.label)
  const circuitGuide =
    guides?.links.find(isCircuitGuideLink) ??
    gettingThere?.links.find(isCircuitGuideLink) ??
    null
  const remainingGuideLinks = guides
    ? guides.links.filter(link => link.href !== circuitGuide?.href)
    : []
  const gettingLinks = gettingThere
    ? gettingThere.links.filter(link => link.href !== circuitGuide?.href)
    : []
  const officialAccessNote = officialAccessNoteForRaceSlug(race.slug)

  const stayCard = whereToStay?.cards.find(
    card => card.kind === "stay" || card.kind === "city"
  )
  // NASCAR stay cards are titled by the track's lodging page, not by an area.
  const planBase =
    race.series?.slug === "nascar"
      ? null
      : (stayCard?.title ?? stayCard?.value ?? null)

  return {
    planBase,
    whereToStayCount: whereToStay?.cards.length ?? 0,
    about:
      description || race.date || race.circuit?.name ? (
        <section aria-labelledby="about" className="scroll-mt-race">
          <h2 id="about" className="text-h2 font-semibold">
            About the Race
          </h2>
          {description ? (
            <div className="mt-3">
              <ReactMarkdown
                className="prose-p:break-words prose-base prose-gray dark:prose-invert max-w-measure"
                remarkPlugins={[remarkGfm]}
                components={demotedMarkdownHeadings}
              >
                {description}
              </ReactMarkdown>
            </div>
          ) : null}
          {race.series?.slug === "nascar" ? null : (
            <GlanceGrid race={race} fill={fill} />
          )}
        </section>
      ) : null,
    gettingThere:
      gettingThere || officialAccessNote ? (
        <div>
          {gettingThere ? (
            <InfoFillSection
              section={{ ...gettingThere, links: gettingLinks }}
              cards={gettingAirportsAndCity}
              headingId="getting-there-h"
              locator={{
                circuitName: race.circuit?.name ?? "",
                latitude: race.circuit?.latitude ?? null,
                longitude: race.circuit?.longitude ?? null
              }}
            />
          ) : null}
          {officialAccessNote ? (
            <OfficialAccessNote paragraphs={officialAccessNote} />
          ) : null}
        </div>
      ) : null,
    whereToStay: whereToStay ? (
      <InfoFillSection section={whereToStay} headingId="where-to-stay-h" />
    ) : null,
    gettingAround:
      transitCards.length > 0 && gettingThere ? (
        <section
          id="getting-around"
          data-info-section="getting-around"
          aria-labelledby="getting-around-h"
          className="border-border scroll-mt-race space-y-4 border-t pt-8"
        >
          <SectionHeading id="getting-around-h" icon={Route}>
            Getting around on race weekend
          </SectionHeading>
          <div className="grid gap-3 sm:grid-cols-2">
            {transitCards.map((card, index) => (
              <InfoFactCard
                key={`${card.kind}:${card.label}:${card.title ?? card.value ?? index}`}
                card={card}
              />
            ))}
          </div>
        </section>
      ) : null,
    weekend: weekend ? <InfoFillSection section={weekend} /> : null,
    weekendStatesSessionTimes: (weekend?.paragraphs.length ?? 0) > 0,
    circuitSummary: circuitSummary ? (
      <InfoFillSection section={circuitSummary} />
    ) : null,
    circuitInfo:
      showCircuit && race.circuit ? (
        <section className="border-border space-y-4 border-t pt-8">
          <h2 className="text-h2 font-semibold">Circuit Information</h2>
          <div
            className={cn(
              "grid grid-cols-1 gap-4 sm:gap-6",
              facts.length > 0 && hasLapRecord && "md:grid-cols-2"
            )}
          >
            <TrackOverview
              circuit={race.circuit}
              seriesSlug={race.series?.slug}
              raceName={race.name}
              season={race.season}
              hasPublishedLength={raceFacts?.circuit.length_km != null}
            />
            <LapRecord race={race} />
          </div>
        </section>
      ) : null,
    trackMap: hasTrackMap ? (
      <section className="border-border space-y-4 border-t pt-8">
        <h2 className="text-h2 font-semibold">Track Map</h2>
        <TrackMap
          trackMapUrl={trackMapUrl}
          name={race.circuit?.name || race.name}
          circuitName={race.circuit?.name}
          seriesSlug={race.series?.slug}
        />
      </section>
    ) : null,
    history: history ? (
      <section className="border-border space-y-4 border-t pt-8">
        <h2 className="text-h2 font-semibold">Circuit History</h2>
        <CircuitHistory
          history={history}
          raceId={race.id}
          raceSlug={race.slug || undefined}
        />
      </section>
    ) : null,
    howItWent: howItWent ? <InfoFillSection section={howItWent} /> : null,
    circuitGuide: circuitGuide ? (
      <CircuitGuideLink link={circuitGuide} />
    ) : null,
    guideLinks:
      remainingGuideLinks.length > 0 ? (
        <InfoFillSection section={{ ...guides!, links: remainingGuideLinks }} />
      ) : null,
    fansSay: <WhatFansSay slug={race.slug} />
  }
}

export function RaceInfoTab(props: RaceInfoTabProps) {
  const parts = raceInfoParts(props)
  const { fill } = raceInfoContent(props.race, props.history, {
    sessions: props.sessions,
    result: props.result,
    travelContent: props.travelContent,
    hubHasTravel: props.hubHasTravel,
    raceFacts: props.raceFacts
  })

  return (
    <div
      className="space-y-0 overflow-hidden"
      data-info-sections={fill.sections.map(section => section.id).join(",")}
    >
      <div className="space-y-10">
        {parts.about}
        {parts.gettingThere}
        {parts.whereToStay}
        {parts.gettingAround}
        {parts.weekend}
        {parts.circuitSummary}
        {parts.circuitInfo}
        {parts.trackMap}
        {parts.history}
        {parts.howItWent}
        {parts.circuitGuide}
        {parts.guideLinks}
        {parts.fansSay}
      </div>
    </div>
  )
}

function formatRaceInfoFillDates(fill: RaceInfoFill): RaceInfoFill {
  const text = (value: string) => formatUkDatesInText(value)
  return {
    sections: fill.sections.map(section => ({
      ...section,
      title: text(section.title),
      paragraphs: section.paragraphs.map(text),
      facts: section.facts.map(fact => ({
        ...fact,
        term: text(fact.term),
        text: text(fact.text)
      })),
      cards: section.cards.map(card => ({
        ...card,
        label: text(card.label),
        title: card.title ? text(card.title) : card.title,
        value: card.value ? text(card.value) : card.value,
        detail: card.detail ? text(card.detail) : card.detail,
        afterTable: card.afterTable ? text(card.afterTable) : card.afterTable,
        table: card.table && {
          columns: card.table.columns.map(text),
          rows: card.table.rows.map(row => row.map(text))
        }
      })),
      sessions: section.sessions.map(session => ({
        ...session,
        name: text(session.name),
        time: text(session.time)
      }))
    }))
  }
}
