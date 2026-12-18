"use client"

import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import type { SeriesCalendarRace } from "@/lib/series-card-image"
import { CalendarDays, MapPin } from "lucide-react"
import { cn } from "@/lib/utils"
import { formatRaceWeekendLabel } from "@/lib/race-datetime"
import { formatDayFirstDatesInText } from "@/lib/format-date"
import { raceHasFinished } from "@/lib/finished-race"
import { RaceCircuitImage } from "@/components/races/race-circuit-image"
import { raceCardImage } from "@/lib/race-series-image"
import { ticketChip } from "@/lib/race-tile"
import { CardTicketChip } from "@/components/races/ticket-status-chip"
import { isMissingRaceImage } from "@/lib/race-image"
import { CoverageBadge } from "@/components/coverage/coverage-badge"
import { SeriesBadge } from "@/components/series/series-badge"
import type { PublicCoverageSummary } from "@/lib/public-coverage"
import type { TicketListingState } from "@/components/races/tickets/ticket-availability"
import { RaceCardCtas } from "@/components/races/race-card-ctas"
import "@/styles/race-card-media.css"

interface RaceCardProps {
  /** The race to display */
  race: SeriesCalendarRace
  /** The variant of the card */
  variant?: "grid" | "list"
  /** Additional class names */
  className?: string
  /** Callback when the card is clicked */
  onClick?: () => void
  /** Safe public coverage summary for this race */
  coverage?: PublicCoverageSummary
  /** Preload the photo when this card is the largest above-the-fold image. */
  imagePriority?: boolean
  /** Override the grid image sizes. Series pages pass the real frame width. */
  imageSizes?: string
  /** Ticket rows for this race. Omitted keeps the details button. */
  listingState?: TicketListingState
}

function CancelledBadge() {
  return (
    <span className="bg-destructive/10 text-destructive dark:bg-destructive dark:text-destructive-foreground inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold">
      Cancelled
    </span>
  )
}

export function RaceCard({
  race,
  variant = "grid",
  className,
  onClick,
  coverage,
  imagePriority = false,
  imageSizes,
  listingState
}: RaceCardProps) {
  const raceDateLabel = formatRaceWeekendLabel(race)
  const isCancelled = race.status === "cancelled"
  const finished = raceHasFinished(race, new Date())
  const cardListingState = isCancelled || finished ? undefined : listingState
  const raceHref = `/races/${race.slug || race.id}`
  const image = raceCardImage(race)
  const hasPhoto = !isMissingRaceImage(image.src)
  const chip = ticketChip({
    slug: race.slug,
    listingState: cardListingState,
    finished,
    cancelled: isCancelled
  })
  const showTicketChip =
    chip !== null && cardListingState !== "listed" && chip.status !== "listed"
  const showPhotoTicketChip = showTicketChip && hasPhoto
  const showListTicketChip = showTicketChip
  const tileFallback = {
    ...image.fallback,
    // The card paints its own series badge over the tile's top-left corner,
    // so the tile must not draw a second one beneath it.
    series: race.series ? null : image.fallback.series,
    dateLabel: raceDateLabel || image.fallback.dateLabel,
    ticketLabel: chip?.label ?? null,
    ticketStatus: chip?.status ?? null
  }

  if (variant === "list") {
    return (
      <Card
        data-race-card=""
        className={cn(
          "flex flex-col sm:flex-row sm:items-center sm:justify-between",
          isCancelled && "opacity-70",
          className
        )}
        onClick={onClick}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-6">
          <CardHeader className="shrink-0 pb-2 pt-6 sm:pb-6">
            <div className="relative size-20 overflow-hidden rounded-lg">
              <RaceCircuitImage
                src={image.src}
                alt={image.alt}
                fill
                sizes="80px"
                className="object-cover"
                compact
                credit={image.credit}
                fallback={image.fallback}
              />
            </div>
          </CardHeader>
          <CardContent className="pb-2 pt-0 sm:py-6">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                {race.series ? (
                  <SeriesBadge
                    label={race.series.short_name}
                    accentColor={race.series.accent_color}
                  />
                ) : null}
                {isCancelled && <CancelledBadge />}
                {coverage && (
                  <CoverageBadge summary={coverage} compact positiveOnly />
                )}
                <h3
                  className={cn(
                    "font-semibold",
                    isCancelled && "line-through decoration-1"
                  )}
                >
                  {race.name}
                </h3>
                {showListTicketChip && chip ? (
                  <CardTicketChip status={chip.status} label={chip.label} />
                ) : null}
              </div>
              <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm">
                <div className="flex items-center gap-1">
                  <MapPin className="size-3.5" />
                  <span>
                    {race.circuit?.location}, {race.country}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <CalendarDays className="size-3.5" />
                  <span>{raceDateLabel}</span>
                </div>
              </div>
              {isCancelled && race.cancellation_reason && (
                <p className="text-destructive dark:text-destructive-foreground text-xs">
                  {formatDayFirstDatesInText(race.cancellation_reason)}
                </p>
              )}
            </div>
          </CardContent>
        </div>
        <CardFooter className="shrink-0 pb-6">
          <RaceCardCtas
            raceName={race.name}
            raceHref={raceHref}
            listingState={cardListingState}
            slug={race.slug}
            seriesSlug={race.series?.slug}
            season={race.season}
            cancelled={isCancelled}
            fullWidth={false}
            onViewDetails={onClick}
          />
        </CardFooter>
      </Card>
    )
  }

  return (
    <Card
      data-race-card=""
      className={cn(
        "group cursor-pointer",
        isCancelled && "opacity-70",
        className
      )}
      onClick={onClick}
    >
      <CardHeader className="pb-4">
        <div
          data-race-card-media=""
          className={cn(
            // 16:9 is the minimum for the designed tile: on a narrow phone
            // the frame grows so the glyph and chips are never cut off. Only
            // a photograph is clipped to the frame.
            "race-card-media relative flex aspect-[16/9] flex-col rounded-lg",
            hasPhoto && "overflow-hidden"
          )}
        >
          <div
            data-race-card-media-top=""
            className="absolute inset-x-2 top-2 z-10 flex items-start justify-between gap-1.5"
          >
            <div className="flex shrink-0 flex-wrap gap-1.5">
              {race.series ? (
                <SeriesBadge
                  label={race.series.short_name}
                  accentColor={race.series.accent_color}
                />
              ) : null}
              {isCancelled && <CancelledBadge />}
            </div>
            {showPhotoTicketChip && chip ? (
              <div
                data-race-card-ticket-overlay=""
                className="flex min-w-0 flex-1 justify-end"
              >
                <CardTicketChip status={chip.status} label={chip.label} />
              </div>
            ) : null}
          </div>
          <RaceCircuitImage
            src={image.src}
            alt={image.alt}
            fill
            priority={imagePriority}
            sizes={
              imageSizes ??
              "(max-width: 640px) calc(100vw - 8rem), (max-width: 1024px) 50vw, 33vw"
            }
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            credit={image.credit}
            fallback={tileFallback}
          />
        </div>
      </CardHeader>
      <CardContent className="space-y-2.5">
        <h3
          className={cn(
            "line-clamp-2 font-semibold",
            isCancelled && "line-through decoration-1"
          )}
        >
          {race.name}
        </h3>
        {coverage && <CoverageBadge summary={coverage} compact positiveOnly />}
        <div className="text-muted-foreground flex flex-col gap-2 text-sm">
          <div className="flex items-center gap-1">
            <MapPin className="size-3.5" />
            <span>
              {race.circuit?.location}, {race.country}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <CalendarDays className="size-3.5" />
            <span>{raceDateLabel}</span>
          </div>
          {isCancelled && race.cancellation_reason && (
            <p className="text-destructive dark:text-destructive-foreground text-xs">
              {formatDayFirstDatesInText(race.cancellation_reason)}
            </p>
          )}
        </div>
      </CardContent>
      <CardFooter>
        <RaceCardCtas
          raceName={race.name}
          raceHref={raceHref}
          listingState={cardListingState}
          slug={race.slug}
          seriesSlug={race.series?.slug}
          season={race.season}
          cancelled={isCancelled}
          onViewDetails={onClick}
        />
      </CardFooter>
    </Card>
  )
}
