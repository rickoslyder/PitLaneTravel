import { RaceWithDetails } from "@/types/race"
import type {
  HeroTicketLine,
  RaceTicketsState
} from "@/lib/race-tickets-view-model"
import {
  daysLines,
  daysToRaceDay,
  heroPlaceLines,
  heroStandfirst
} from "@/lib/race-hero-copy"
import { Button } from "@/components/ui/button"
import {
  formatRaceCalendarDate,
  formatRaceDateRange
} from "@/lib/race-datetime"
import { RaceCircuitImage } from "@/components/races/race-circuit-image"
import { RaceHeroFallback } from "@/components/races/race-hero-fallback"
import { RaceTicketStatusChip } from "@/components/races/ticket-status-chip"
import { CIRCUIT_TYPE_LABELS } from "@/data/indycar-circuit-types"
import { type RaceVenueHero } from "./race-venue-hero"
import {
  RaceVenueHeroCaption,
  RaceVenueHeroCredits,
  RaceVenueHeroImages
} from "./RaceVenueHeroPhoto"
import {
  RaceHeroCaption,
  RaceHeroMapCredit,
  RaceHeroMapImages,
  RaceHeroPhotoImages
} from "./RaceHeroArt"
import { raceHeroMap } from "@/data/race-hero-maps"
import { raceHeroOutline } from "@/lib/race-hero-outline"
import { NightHeroCredit, NightHeroImage } from "@/components/photos/night-hero"
import type { NightHeroPhoto } from "@/data/circuit-photos"
import { raceCardImage, racePhotoCaption } from "@/lib/race-series-image"
import { RacePhotoCredit } from "@/components/races/race-photo-credit"
import { Share2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { seriesDisplayName } from "@/lib/series"
import { raceHasFinished } from "@/lib/finished-race"
import {
  replacedRoundDescription,
  roundWasReplaced
} from "@/lib/replaced-rounds"
import { FinishedRaceNotice } from "@/components/races/finished-race-notice"
import type { FinishedRaceFollowOn } from "@/lib/finished-race-next-edition"
import { useEffect, useState, useMemo, type ReactNode } from "react"
import type { TicketListingState } from "@/components/races/tickets/ticket-availability"
import { showTicketsNotListedNote } from "@/lib/public-ticket-status"
import { TicketNote } from "@/components/races/tickets/ticket-note"
import { InlineText } from "@/components/races/inline-text"
import { HeroTicketCta } from "./HeroTicketCta"

/**
 * "· 164 days to race day", worked out in the browser. The box has a fixed
 * minimum width, so the line does not move when the number arrives.
 */
function HeroDays({ raceDate, lead }: { raceDate: Date; lead: boolean }) {
  const [days, setDays] = useState<number | null>(null)
  useEffect(() => {
    setDays(daysToRaceDay(raceDate, new Date()))
  }, [raceDate])
  const lines = days === null ? null : daysLines(days)
  // The separator sits outside the fixed-width box: a space at the start of an
  // inline box is dropped, which ran "On sale" into the middot.
  return (
    <>
      {lines && lead ? " · " : null}
      <span className="rg-days" data-race-days="">
        {lines ? (
          <>
            <span className="hidden sm:inline">{lines.long}</span>
            <span className="sm:hidden">{lines.short}</span>
          </>
        ) : null}
      </span>
    </>
  )
}

interface RaceHeroProps {
  race: RaceWithDetails
  userId?: string | null
  existingTripId?: string
  /** Kept for callers that still pass it. The buttons are links to the sections. */
  onTabChange?: (tab: string) => void
  /** The race's ticket state, worked out on the server. */
  ticketState?: RaceTicketsState | null
  /** The words of the ticket line, worked out on the server. */
  ticketLine?: HeroTicketLine | null
  /** Added to the eyebrow, such as "Race 1 of 2 at Zandvoort". */
  eyebrowNote?: string | null
  ticketListings?: TicketListingState
  finishedRaceFollowOn?: FinishedRaceFollowOn | null
  /** Set on venue race pages: photo-first layout with the guide's own title. */
  venue?: RaceVenueHero | null
  /** A night photograph for this race, shown darkened with its full credit. */
  nightPhoto?: NightHeroPhoto | null
}

export function RaceHero({
  race,
  ticketState = null,
  ticketLine = null,
  eyebrowNote = null,
  ticketListings = "listed",
  finishedRaceFollowOn,
  venue = null,
  nightPhoto = null
}: RaceHeroProps) {
  const raceDate = useMemo(() => new Date(race.date), [race.date])
  const weekendStart = useMemo(
    () => (race.weekend_start ? new Date(race.weekend_start) : null),
    [race.weekend_start]
  )
  const weekendEnd = useMemo(
    () => (race.weekend_end ? new Date(race.weekend_end) : null),
    [race.weekend_end]
  )

  const seriesHeading = seriesDisplayName(race.series)
  const finished = raceHasFinished(race, new Date())
  const cancelled = race.status === "cancelled"
  const cardImage = raceCardImage(race)
  const photoCaption = racePhotoCaption(race)
  const [photoFailed, setPhotoFailed] = useState(false)
  const [mapFailed, setMapFailed] = useState(false)
  // A map illustration opens its race page ahead of any other picture. A venue
  // hero keeps its own photograph; the map only stands in where the venue has
  // none, so the tile is not the only thing left.
  const heroMap = mapFailed || venue?.photo ? null : raceHeroMap(race.slug)
  const night = photoFailed || heroMap || venue ? null : nightPhoto
  // A card that shows a map has no photograph to fall back to if the
  // illustration fails, so the tile stands in.
  const showPhoto =
    !venue &&
    Boolean(cardImage.src) &&
    cardImage.credit?.kind !== "map" &&
    !photoFailed
  const heroArt = showPhoto && !night ? cardImage.hero : undefined
  const circuitType = venue ? venue.circuitType : cardImage.fallback.circuitType
  const outline = raceHeroOutline(race.circuit?.name)
  const venuePhoto = venue && !photoFailed ? venue.photo : null
  const caption =
    venue && !heroMap ? null : (heroMap?.caption ?? heroArt?.caption ?? null)

  const handleShare = async () => {
    const shareData = {
      title: race.name,
      text: `Check out the ${race.name} on ${formatRaceCalendarDate(raceDate, undefined, race.circuit?.timezone_id)}`,
      url: window.location.href
    }

    try {
      if (navigator.share) {
        await navigator.share(shareData)
      } else {
        await navigator.clipboard.writeText(window.location.href)
        toast.success("Link copied to clipboard!")
      }
    } catch (error) {
      console.error("Error sharing:", error)
      toast.error("Failed to share")
    }
  }

  const notListedNote =
    !finished &&
    !cancelled &&
    ticketListings === "empty" &&
    showTicketsNotListedNote({ hasListings: false, slug: race.slug }) ? (
      <TicketNote
        slug={race.slug}
        seriesSlug={race.series?.slug}
        season={race.season}
        className="rg-hero-note"
      />
    ) : null

  // The photograph and its credit, by kind of hero.
  const mapCredit =
    venue && !heroMap
      ? null
      : (heroMap?.credit ?? (showPhoto || night ? null : outline))
  let photoLayer: ReactNode
  let creditNode: ReactNode = null
  if (heroMap) {
    photoLayer = (
      <div className="absolute inset-0" data-race-hero-map={heroMap.id}>
        <RaceHeroMapImages map={heroMap} onError={() => setMapFailed(true)} />
        <div className="absolute inset-0 bg-black/30" />
      </div>
    )
  } else if (venue) {
    photoLayer = venuePhoto ? (
      <>
        <RaceVenueHeroImages
          photo={venuePhoto}
          mobilePhoto={venue.mobilePhoto}
          onError={() => setPhotoFailed(true)}
        />
        <div className="absolute inset-0 bg-black/30" />
      </>
    ) : (
      <RaceHeroFallback circuitType={venue.circuitType} outline={outline} />
    )
    creditNode = venuePhoto ? (
      <RaceVenueHeroCredits
        photo={venuePhoto}
        mobilePhoto={venue.mobilePhoto}
      />
    ) : outline ? (
      <RaceHeroMapCredit credit={outline} />
    ) : null
  } else if (night) {
    photoLayer = (
      <div className="absolute inset-0 bg-black" data-night-hero="">
        <NightHeroImage photo={night} onError={() => setPhotoFailed(true)} />
      </div>
    )
  } else if (showPhoto) {
    photoLayer = (
      <div className="absolute inset-0">
        {heroArt && cardImage.src ? (
          <RaceHeroPhotoImages
            src={cardImage.src}
            alt={cardImage.alt}
            hero={heroArt}
            onError={() => setPhotoFailed(true)}
          />
        ) : (
          <RaceCircuitImage
            src={cardImage.src}
            alt={cardImage.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover"
            onLoadError={() => setPhotoFailed(true)}
          />
        )}
        <div className="absolute inset-0 bg-black/30" />
      </div>
    )
  } else {
    photoLayer = (
      <RaceHeroFallback circuitType={circuitType} outline={outline} />
    )
  }
  if (!venue || heroMap) {
    creditNode = mapCredit ? (
      <RaceHeroMapCredit credit={mapCredit} />
    ) : night ? (
      <NightHeroCredit photo={night} />
    ) : showPhoto && cardImage.credit ? (
      <RacePhotoCredit credit={cardImage.credit} />
    ) : null
  }

  // A map's credit is written on the page; a photograph's sits behind a button.
  const mapOnHero =
    creditNode !== null &&
    (venue && !heroMap
      ? !venuePhoto
      : mapCredit !== null ||
        (!night && showPhoto && cardImage.credit?.kind === "map"))

  const typeLabel = circuitType ? CIRCUIT_TYPE_LABELS[circuitType] : null
  const eyebrow = venue
    ? [venue.eyebrow, typeLabel].filter(Boolean).join(" · ")
    : [
        seriesHeading,
        race.is_sprint_weekend ? "Sprint weekend" : null,
        eyebrowNote,
        typeLabel
      ]
        .filter(Boolean)
        .join(" · ")
  const statusWord = (() => {
    switch (race.status) {
      case "in_progress":
        return "Live"
      case "upcoming":
        return "Upcoming"
      case "completed":
        return roundWasReplaced(race.slug) ? "Cancelled" : "Completed"
      case "cancelled":
        return "Cancelled"
      default:
        return null
    }
  })()
  const title = venue ? venue.title : race.name
  const standfirst = heroStandfirst(
    venue ? venue.lead : replacedRoundDescription(race.slug, race.description)
  )

  const place = heroPlaceLines({
    circuitName: race.circuit?.name,
    location: race.circuit?.location,
    country: race.country
  })
  const zone = race.circuit?.timezone_id
  const range =
    weekendStart &&
    weekendEnd &&
    weekendStart.getTime() !== weekendEnd.getTime()
      ? formatRaceDateRange(weekendStart, weekendEnd, zone)
      : null
  const dateShort = venue
    ? venue.dateText
    : (range ?? formatRaceCalendarDate(raceDate, undefined, zone))
  const dateLong = venue
    ? venue.dateText
    : (range ??
      formatRaceCalendarDate(
        raceDate,
        { weekday: "long", month: "long", day: "numeric", year: "numeric" },
        zone
      ))
  const placeShort = venue ? venue.placeText : place.short
  const placeLong = venue ? venue.placeText : place.long
  // The long place line usually just adds the country to the short one, so
  // the shared words are written once and the visible text never hides.
  const placeExtra =
    placeShort && placeLong.startsWith(placeShort)
      ? placeLong.slice(placeShort.length)
      : null

  // The ticket line: what the race's tickets are, then the days to go.
  const live = race.status === "in_progress"
  const upcoming = !finished && !cancelled && !live
  let lineText: { long: string; short: string } | null = null
  let lineTone: "on" | "wait" | null = null
  if (cancelled) {
    lineText = {
      long: "Cancelled by the organiser",
      short: "Cancelled by the organiser"
    }
  } else if (live) {
    lineText = { long: "Race weekend is on now", short: "On now" }
    lineTone = "on"
  } else if (!finished && ticketLine) {
    lineText = ticketLine
    lineTone = ticketState === "buy_now" ? "on" : "wait"
  }
  const showDays = upcoming && daysToRaceDay(raceDate, new Date()) >= 0
  // A checked status the ticket line has no words for keeps its own chip.
  const statusChip =
    !lineText && !finished && !cancelled ? (
      <RaceTicketStatusChip
        slug={race.slug}
        listingState={ticketListings}
        finished={finished}
        cancelled={cancelled}
        className="rg-hero-chip"
      />
    ) : null
  const ticketLineNode =
    lineText || showDays ? (
      <p className="rg-ticketline" data-race-ticket-line="">
        {lineTone ? (
          <span
            className="rg-dot"
            data-wait={lineTone === "wait" ? "" : undefined}
            aria-hidden="true"
          />
        ) : null}
        <span>
          {lineText ? (
            <>
              <span className="hidden sm:inline">{lineText.long}</span>
              <span className="sm:hidden">{lineText.short}</span>
            </>
          ) : null}
          {showDays ? (
            <HeroDays raceDate={raceDate} lead={Boolean(lineText)} />
          ) : null}
        </span>
      </p>
    ) : null

  const buttons = (placement: "photo" | "deck") =>
    finished ? (
      <FinishedRaceNotice
        raceSlug={race.slug}
        series={race.series}
        followOn={finishedRaceFollowOn}
        className={placement === "photo" ? "text-white" : undefined}
      />
    ) : cancelled ? null : (
      <HeroTicketCta
        listingState={ticketListings}
        raceName={title}
        ticketState={ticketState}
        placement={placement}
      />
    )

  const hero = (
    <div
      className="rg-hero-block w-full min-w-0"
      data-race-hero=""
      data-race-venue-hero={venue ? "" : undefined}
    >
      <div className="rg-hero">
        <div className="rg-hero-photo">{photoLayer}</div>
        <div className="rg-hero-scrim" aria-hidden="true" />
        <button
          type="button"
          className="rg-share"
          aria-label="Share this race"
          onClick={handleShare}
        >
          <Share2 aria-hidden="true" className="size-5" />
        </button>
        <div className="rg-hero-text" data-race-hero-content="">
          <div className="rg-wrap">
            <div>
              {eyebrow || statusWord ? (
                <p className="rg-eyebrow">
                  {statusWord ? (
                    <span data-race-status="">{statusWord}</span>
                  ) : null}
                  {statusWord && eyebrow ? " · " : null}
                  {eyebrow}
                </p>
              ) : null}
              <h1 className="rg-h1 text-h1 font-bold">{title}</h1>
              {standfirst ? (
                <p className="rg-lead hidden sm:block">
                  <InlineText text={standfirst.text} />
                </p>
              ) : null}
              <p className="rg-meta" data-race-hero-meta="">
                {dateLong !== dateShort ? (
                  <>
                    <span className="lg:hidden">{dateShort}</span>
                    <span className="hidden lg:inline">{dateLong}</span>
                  </>
                ) : (
                  <span>{dateShort}</span>
                )}
                {placeShort ? (
                  <>
                    <span className="rg-sep" aria-hidden="true">
                      {" · "}
                    </span>
                    {placeExtra !== null ? (
                      <>
                        <span>{placeShort}</span>
                        {placeExtra ? (
                          <span className="hidden lg:inline">{placeExtra}</span>
                        ) : null}
                      </>
                    ) : (
                      <>
                        <span className="lg:hidden">{placeShort}</span>
                        <span className="hidden lg:inline">{placeLong}</span>
                      </>
                    )}
                  </>
                ) : null}
              </p>
              {statusChip}
              {ticketLineNode}
              <div className="rg-hero-ctas" data-race-hero-ctas="">
                {buttons("photo")}
              </div>
              {notListedNote ? (
                <div className="hidden sm:block">{notListedNote}</div>
              ) : null}
            </div>
          </div>
        </div>
        {creditNode && mapOnHero ? (
          <div className="rg-hero-map-line" data-race-hero-credit="">
            {creditNode}
          </div>
        ) : creditNode ? (
          <div className="rg-hero-credit" data-race-hero-credit="">
            {creditNode}
          </div>
        ) : null}
        {photoCaption && showPhoto && !night && !mapCredit ? (
          <p className="race-photo-caption rg-hero-photo-caption">
            {photoCaption}
          </p>
        ) : null}
      </div>
      <div className="rg-deck">
        <div className="rg-wrap">
          {standfirst?.fitsMobile ? (
            <p className="rg-lead">
              <InlineText text={standfirst.text} />
            </p>
          ) : null}
          <div className="rg-deck-ctas" data-race-deck-ctas="">
            {buttons("deck")}
          </div>
          {notListedNote}
          {creditNode && mapOnHero ? (
            <div className="rg-credit" data-race-hero-credit="">
              {creditNode}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )

  const captionNode =
    venue && !heroMap ? (
      venuePhoto ? (
        <RaceVenueHeroCaption
          photo={venuePhoto}
          mobilePhoto={venue.mobilePhoto}
        />
      ) : null
    ) : caption ? (
      <RaceHeroCaption>{caption}</RaceHeroCaption>
    ) : null

  if (!captionNode) return hero
  return (
    <div className="w-full min-w-0">
      {hero}
      {captionNode}
    </div>
  )
}
