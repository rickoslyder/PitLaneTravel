import Link from "next/link"
import { RaceWithDetails } from "@/types/race"
import { SelectRaceHistory } from "@/db/schema/race-history-schema"
import { TrackOverview } from "../track-info/TrackOverview"
import { LapRecord, lapRecordHasData } from "../track-info/LapRecord"
import { CircuitHistory } from "../history/CircuitHistory"
import { TrackMap } from "../track-map"
import { circuitFactsForRace } from "@/lib/circuit-facts"
import { demotedMarkdownHeadings } from "@/components/design/markdown-headings"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { withGreatBritainEPrixAlias } from "@/config/formula-e-london"
import { formatDisplayDates } from "@/lib/brand-format"
import { replacedRoundDescription } from "@/lib/replaced-rounds"
import { raceTrackMap } from "@/lib/race-track-map"
import {
  buildRaceInfoFill,
  raceInfoFillHasData,
  type RaceInfoFill,
  type RaceInfoFillCard,
  type RaceInfoFillOptions,
  type RaceInfoFillSection
} from "@/lib/race-info-fill"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import "@/styles/prose.css"

interface RaceInfoTabProps {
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

function InfoFactCard({ card }: { card: RaceInfoFillCard }) {
  const showTitle = Boolean(card.title && card.title !== card.label)
  return (
    <Card data-info-card={card.kind} className="shadow-none">
      <CardHeader className="space-y-1 p-4 pb-2">
        <p className="text-muted-foreground text-sm font-medium">
          {card.label}
        </p>
        {showTitle ? (
          <CardTitle className="text-lg font-semibold leading-snug tracking-tight">
            {card.title}
          </CardTitle>
        ) : null}
      </CardHeader>
      <CardContent className="p-4 pt-0">
        {card.value ? (
          <p className="text-xl font-semibold tracking-tight">{card.value}</p>
        ) : null}
        {card.detail ? (
          <p className="text-muted-foreground mt-1 text-sm">{card.detail}</p>
        ) : null}
        {card.href && card.href.startsWith("https://") ? (
          <p className="mt-2 text-sm">
            <a
              href={card.href}
              className="underline underline-offset-4"
              target="_blank"
              rel="noopener noreferrer"
            >
              Official source
            </a>
          </p>
        ) : null}
      </CardContent>
    </Card>
  )
}

function InfoFillSection({ section }: { section: RaceInfoFillSection }) {
  return (
    <section data-info-section={section.id} className="space-y-3">
      <h2 className="text-h2 font-bold">{section.title}</h2>
      {section.image ? (
        <figure data-info-image="" className="min-w-0">
          {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP with its own srcset */}
          <img
            src={section.image.src}
            srcSet={section.image.srcSet}
            sizes="(min-width: 768px) 640px, 100vw"
            width={section.image.width}
            height={section.image.height}
            alt={section.image.alt}
            loading="lazy"
            decoding="async"
            className="h-auto w-full rounded-lg"
          />
          {section.image.credit ? (
            <figcaption className="text-muted-foreground text-small break-words pt-1">
              {section.image.sourcePageUrl ? (
                <a
                  href={section.image.sourcePageUrl}
                  className="underline underline-offset-4"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {section.image.credit}
                </a>
              ) : (
                section.image.credit
              )}
            </figcaption>
          ) : null}
        </figure>
      ) : null}
      {section.cards.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {section.cards.map((card, index) => (
            <InfoFactCard
              key={`${card.kind}:${card.label}:${card.title ?? card.value ?? index}`}
              card={card}
            />
          ))}
        </div>
      ) : null}
      {section.paragraphs.map(paragraph => (
        <p key={paragraph} className="text-base">
          {paragraph}
        </p>
      ))}
      {section.facts.length > 0 ? (
        <dl className="grid gap-2 sm:grid-cols-2">
          {section.facts.map(fact => (
            <div key={`${fact.term}:${fact.text}`}>
              <dt className="text-muted-foreground text-sm">{fact.term}</dt>
              <dd className="text-base">{fact.text}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {section.sessions.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-muted-foreground border-b">
                <th className="py-2 pr-4 font-medium">Session</th>
                <th className="py-2 pr-4 font-medium">Local time</th>
                <th className="py-2 font-medium">Source</th>
              </tr>
            </thead>
            <tbody>
              {section.sessions.map(session => (
                <tr
                  key={`${session.name}:${session.time}`}
                  data-session-status={session.status ?? "scheduled"}
                  className="border-b last:border-0"
                >
                  <td className="py-2 pr-4 font-medium">
                    {session.name}
                    {session.status ? (
                      <span className="text-muted-foreground ml-2 text-xs font-semibold uppercase tracking-wide">
                        {session.status}
                      </span>
                    ) : null}
                  </td>
                  <td className="py-2 pr-4">{session.time}</td>
                  <td className="py-2">
                    {session.sourceUrl?.startsWith("https://") ? (
                      <a
                        href={session.sourceUrl}
                        className="underline underline-offset-4"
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
      ) : null}
      {section.links.length > 0 ? (
        <ul className="space-y-1">
          {section.links.map(link => (
            <li key={link.href}>
              {link.external ? (
                <a
                  href={link.href}
                  className="underline underline-offset-4"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {link.label}
                </a>
              ) : (
                <Link href={link.href} className="underline underline-offset-4">
                  {link.label}
                </Link>
              )}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}

export function RaceInfoTab({
  race,
  history,
  sessions,
  result,
  travelContent,
  hubHasTravel,
  raceFacts
}: RaceInfoTabProps) {
  const baseDescription = race.description?.trim()
  const description = withGreatBritainEPrixAlias(
    race.slug,
    replacedRoundDescription(race.slug, baseDescription)
  )
  const facts = raceCircuitFacts(race, { raceFacts })
  const hasLapRecord = lapRecordHasData(race)
  const showCircuit = facts.length > 0 || hasLapRecord
  const trackMapUrl = race.circuit?.track_map_url
  const hasTrackMap = Boolean(raceTrackDiagram(race))
  const { fill } = raceInfoContent(race, history, {
    sessions,
    result,
    travelContent,
    hubHasTravel,
    raceFacts
  })
  const fillById = (id: RaceInfoFillSection["id"]) =>
    fill.sections.find(section => section.id === id)
  const later = (
    [
      "getting-there",
      "where-to-stay",
      "weekend",
      "how-it-went",
      "guides"
    ] as const
  )
    .map(fillById)
    .filter((section): section is RaceInfoFillSection => Boolean(section))

  return (
    <div
      className="space-y-6 overflow-hidden sm:space-y-8"
      data-info-sections={fill.sections.map(section => section.id).join(",")}
    >
      <div className="prose prose-base prose-gray dark:prose-invert max-w-none">
        {description && (
          <>
            <h2 className="text-h2 font-bold">About the Race</h2>
            <div className="-mx-4 px-4 sm:mx-0 sm:px-0">
              <div className="text-base">
                <ReactMarkdown
                  className="prose-p:break-words prose-base prose-gray dark:prose-invert max-w-measure"
                  remarkPlugins={[remarkGfm]}
                  components={demotedMarkdownHeadings}
                >
                  {formatDisplayDates(description)}
                </ReactMarkdown>
              </div>
            </div>
          </>
        )}

        {fillById("circuit-summary") ? (
          <div className="not-prose -mx-4 px-4 sm:mx-0 sm:px-0">
            <InfoFillSection section={fillById("circuit-summary")!} />
          </div>
        ) : null}

        {showCircuit && race.circuit && (
          <>
            <h2 className="text-h2 mt-8 font-bold">Circuit Information</h2>
            <div className="not-prose -mx-4 px-4 sm:mx-0 sm:px-0">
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
            </div>
          </>
        )}

        {hasTrackMap && (
          <>
            <h2 className="text-h2 mt-8 font-bold">Track Map</h2>
            <div className="not-prose -mx-4 sm:mx-0">
              <TrackMap
                trackMapUrl={trackMapUrl}
                name={race.circuit?.name || race.name}
                circuitName={race.circuit?.name}
                seriesSlug={race.series?.slug}
              />
            </div>
          </>
        )}

        {history && (
          <>
            <h2 className="text-h2 mt-8 font-bold">Circuit History</h2>
            <div className="not-prose -mx-4 sm:mx-0">
              <CircuitHistory
                history={history}
                raceId={race.id}
                raceSlug={race.slug || undefined}
              />
            </div>
          </>
        )}

        {later.length > 0 ? (
          <div className="not-prose -mx-4 mt-8 space-y-8 px-4 sm:mx-0 sm:px-0">
            {later.map(section => (
              <InfoFillSection key={section.id} section={section} />
            ))}
          </div>
        ) : null}
      </div>
    </div>
  )
}
