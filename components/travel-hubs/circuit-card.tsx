import Link from "next/link"
import { ArrowRight, MapPin } from "lucide-react"
import { formatTravelDistance } from "@/lib/brand-format"
import { AirportList } from "@/components/travel/airport-row"
import { CreditedPhoto } from "@/components/travel/credited-photo"
import { FactTile } from "@/components/travel/fact-tile"
import { LocatorThumb } from "@/components/travel/locator-thumb"
import { PendingNote } from "@/components/travel/pending-note"
import { SeasonChip } from "@/components/travel/season-chip"
import { StayAreaList } from "@/components/travel/stay-area-card"
import { TransportRow } from "@/components/travel/transport-row"
import type { TravelHubCircuitRecord } from "@/lib/travel-hub-circuits"
import type { TravelHubSlug } from "@/lib/travel-hubs"
import { TRAVEL_HUB_UI } from "@/lib/travel-hub-ui-copy"
import { cn } from "@/lib/utils"

function officialLabel(circuit: TravelHubCircuitRecord) {
  return circuit.officialLinks[0]?.label ?? TRAVEL_HUB_UI.officialTravel
}

function cityLabel(where: string): string | null {
  const city = where.split(",")[0]?.trim()
  return city || null
}

function journeyLine(circuit: TravelHubCircuitRecord): string | null {
  const first = circuit.airports[0]
  const parts = [
    first?.transferTime,
    first?.note,
    circuit.journeyNotes[0]
  ].filter((part): part is string => Boolean(part))
  const distance = first?.distance ? formatTravelDistance(first.distance) : null
  if (distance && !parts.length) return distance
  if (distance && parts[0]) return `${distance} · ${parts[0]}`
  return parts[0] ?? null
}

function GlanceFacts({
  kind,
  circuit
}: {
  kind: TravelHubSlug
  circuit: TravelHubCircuitRecord
}) {
  if (kind === "flights") {
    const first = circuit.airports[0]
    return (
      <dl className="grid gap-3 sm:grid-cols-2">
        <FactTile
          label="Fly into"
          pending={!first}
          pendingLabel={TRAVEL_HUB_UI.notListedYet}
        >
          {first ? (
            <>
              {first.code ? (
                <span className="font-mono">{first.code}</span>
              ) : null}
              {first.code ? " · " : null}
              {first.name}
            </>
          ) : null}
        </FactTile>
        <FactTile
          label="Journey"
          pending={!journeyLine(circuit)}
          pendingLabel={TRAVEL_HUB_UI.journeyTimesPending}
        >
          {journeyLine(circuit)}
        </FactTile>
      </dl>
    )
  }

  if (kind === "hotels") {
    const first = circuit.stayAreas[0]
    return (
      <dl>
        <FactTile
          label="Stay in"
          pending={!first}
          pendingLabel={TRAVEL_HUB_UI.notListedYet}
        >
          {first?.name}
        </FactTile>
      </dl>
    )
  }

  return (
    <dl>
      <FactTile
        label="Last leg"
        pending={!circuit.transport}
        pendingLabel={TRAVEL_HUB_UI.notListedYet}
      >
        {circuit.transport?.label}
      </FactTile>
    </dl>
  )
}

export function CircuitCard({
  circuit,
  kind,
  hidden = false,
  highlighted = false
}: {
  circuit: TravelHubCircuitRecord
  kind: TravelHubSlug
  hidden?: boolean
  highlighted?: boolean
}) {
  const official = circuit.officialLinks[0]
  return (
    <article
      id={circuit.slug}
      hidden={hidden}
      data-slug={circuit.slug}
      data-name={`${circuit.name} ${circuit.where}`.toLowerCase()}
      data-series={circuit.series.map(item => item.slug).join(" ")}
      data-region={circuit.region ?? ""}
      data-notes={circuit.hasNotes ? "1" : "0"}
      className={cn(
        "anchor card bg-card scroll-mt-hub border-border overflow-hidden rounded-lg border",
        hidden ? "hidden" : "flex flex-col",
        highlighted && "ring-foreground ring-2 ring-offset-2"
      )}
    >
      <div>
        <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3 p-3 sm:grid-cols-1 sm:gap-0 sm:p-0">
          {circuit.photo ? (
            <CreditedPhoto
              photo={circuit.photo}
              hideCaption
              className="min-w-0"
              imageClassName="aspect-square sm:aspect-[16/9] sm:rounded-none"
            />
          ) : (
            <LocatorThumb
              name={circuit.name}
              label={cityLabel(circuit.where)}
              src={circuit.locatorSrc}
              latitude={circuit.latitude}
              longitude={circuit.longitude}
              className="sm:m-0"
              caption={false}
            />
          )}
          <div className="min-w-0 sm:px-4 sm:pt-3">
            <h3 className="text-lead sm:text-h3 font-semibold leading-snug">
              <Link
                href={circuit.guideHref}
                className="focus-visible:ring-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
              >
                {circuit.name}
              </Link>
            </h3>
            <p className="text-muted-foreground text-small mt-0.5 flex items-center gap-1">
              <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
              {circuit.where}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {circuit.seriesLabel ? (
                <span className="text-muted-foreground text-small font-medium">
                  {circuit.seriesLabel}
                </span>
              ) : null}
              {circuit.seasonChip ? (
                <SeasonChip chip={circuit.seasonChip} />
              ) : null}
              <span className="bg-card/95 text-muted-foreground ring-border text-small inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 font-semibold ring-1">
                {circuit.hasNotes
                  ? TRAVEL_HUB_UI.travelNotes
                  : TRAVEL_HUB_UI.travelNotesToCome}
              </span>
            </div>
          </div>
        </div>
        {circuit.photo ? (
          <p
            className="text-muted-foreground text-small px-4 pb-2 leading-5"
            dangerouslySetInnerHTML={{ __html: circuit.photo.creditHtml }}
          />
        ) : null}
      </div>
      <div className="border-border flex flex-1 flex-col gap-3 border-t px-4 py-3">
        {circuit.hasNotes ? (
          <GlanceFacts kind={kind} circuit={circuit} />
        ) : (
          <PendingNote
            message={circuit.pendingReason ?? TRAVEL_HUB_UI.researchedOrWritten}
            href={official?.href}
            hrefLabel={official ? officialLabel(circuit) : null}
          />
        )}
        {circuit.hasNotes ? (
          <details className="group">
            <summary className="text-small focus-visible:ring-foreground cursor-pointer list-none font-semibold underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2">
              More on this circuit
            </summary>
            <div className="mt-3 space-y-3">
              {kind === "flights" && circuit.airports.length > 0 ? (
                <AirportList
                  airports={circuit.airports}
                  journeyNotes={circuit.journeyNotes}
                />
              ) : null}
              {kind === "hotels" && circuit.stayAreas.length > 0 ? (
                <StayAreaList areas={circuit.stayAreas} />
              ) : null}
              {kind === "transport" && circuit.transport ? (
                <TransportRow
                  fact={circuit.transport}
                  extras={circuit.transitOptions}
                />
              ) : null}
            </div>
          </details>
        ) : null}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
          <Link
            href={circuit.sectionHref}
            className="bg-brand text-brand-foreground hover:bg-brand-hover text-small inline-flex items-center gap-1 rounded-md px-3 py-2 font-medium"
          >
            {kind === "hotels"
              ? "Where to stay"
              : kind === "transport"
                ? "Getting around"
                : "Getting there"}
            <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
          </Link>
          <Link
            href={circuit.guideHref}
            className="border-border bg-card hover:bg-secondary text-small inline-flex items-center gap-1 rounded-md border px-3 py-2 font-medium"
          >
            {TRAVEL_HUB_UI.circuitGuide}
            <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
          </Link>
          {official ? (
            <a
              href={official.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-small underline underline-offset-2"
            >
              {officialLabel(circuit)}
            </a>
          ) : (
            <span className="text-muted-foreground text-small">
              <span className="text-foreground font-semibold">
                {TRAVEL_HUB_UI.notAddedYet}
              </span>{" "}
              {TRAVEL_HUB_UI.officialTravelPending}
            </span>
          )}
        </div>
      </div>
    </article>
  )
}
