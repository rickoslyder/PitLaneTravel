import { RaceWithDetails } from "@/types/race"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  differenceInDays,
  differenceInHours,
  differenceInMinutes,
  differenceInSeconds
} from "date-fns"
import {
  formatRaceCalendarDate,
  formatRaceDateRange
} from "@/lib/race-datetime"
import { RaceCircuitImage } from "@/components/races/race-circuit-image"
import { RaceHeroFallback } from "@/components/races/race-hero-fallback"
import { RaceTicketStatusChip } from "@/components/races/ticket-status-chip"
import { CIRCUIT_TYPE_LABELS } from "@/data/indycar-circuit-types"
import {
  VENUE_TICKETS_ANCHOR,
  VENUE_TRAVEL_ANCHOR,
  type RaceVenueHero
} from "./race-venue-hero"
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
import "@/styles/race-venue-hero.css"
import "@/styles/race-hero-scrim.css"
import { NightHeroCredit, NightHeroImage } from "@/components/photos/night-hero"
import type { NightHeroPhoto } from "@/data/circuit-photos"
import type { CompletedHeroPhoto } from "@/lib/completed-race-hero"
import { raceCardImage, racePhotoCaption } from "@/lib/race-series-image"
import { RacePhotoCredit } from "@/components/races/race-photo-credit"
import { CalendarDays, Gauge, MapPin, Route, Share2, Timer } from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { seriesDisplayName } from "@/lib/series"
import { raceHasFinished } from "@/lib/finished-race"
import { roundWasReplaced } from "@/lib/replaced-rounds"
import { FinishedRaceNotice } from "@/components/races/finished-race-notice"
import type { FinishedRaceFollowOn } from "@/lib/finished-race-next-edition"
import { useEffect, useState, useMemo } from "react"
import type { TicketListingState } from "@/components/races/tickets/ticket-availability"
import { showTicketsNotListedNote } from "@/lib/public-ticket-status"
import { TicketNote } from "@/components/races/tickets/ticket-note"
import { HeroTicketCta } from "./HeroTicketCta"

function remainingUntil(target: Date, now: Date) {
  const difference = target.getTime() - now.getTime()
  if (difference <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 }
  }
  return {
    days: differenceInDays(target, now),
    hours: differenceInHours(target, now) % 24,
    minutes: differenceInMinutes(target, now) % 60,
    seconds: differenceInSeconds(target, now) % 60
  }
}

interface RaceHeroProps {
  race: RaceWithDetails
  userId?: string | null
  existingTripId?: string
  onTabChange: (tab: string) => void
  ticketListings?: TicketListingState
  finishedRaceFollowOn?: FinishedRaceFollowOn | null
  /** Set on venue race pages: photo-first layout with the guide's own title. */
  venue?: RaceVenueHero | null
  /** A night photograph for this race, shown darkened with its full credit. */
  nightPhoto?: NightHeroPhoto | null
  /** A credited photograph for a finished race that has none of its own. */
  completedPhoto?: CompletedHeroPhoto | null
}

export function RaceHero({
  race,
  onTabChange,
  ticketListings = "listed",
  finishedRaceFollowOn,
  venue = null,
  nightPhoto = null,
  completedPhoto = null
}: RaceHeroProps) {
  const [timeLeft, setTimeLeft] = useState(() =>
    remainingUntil(new Date(race.date), new Date())
  )

  const raceDate = useMemo(() => new Date(race.date), [race.date])
  const weekendStart = useMemo(
    () => (race.weekend_start ? new Date(race.weekend_start) : null),
    [race.weekend_start]
  )
  const weekendEnd = useMemo(
    () => (race.weekend_end ? new Date(race.weekend_end) : null),
    [race.weekend_end]
  )

  useEffect(() => {
    let timer: NodeJS.Timeout

    const calculateTimeLeft = () => {
      const now = new Date()
      const difference = raceDate.getTime() - now.getTime()

      if (difference > 0) {
        setTimeLeft(remainingUntil(raceDate, now))
      } else {
        clearInterval(timer)
      }
    }

    calculateTimeLeft()
    timer = setInterval(calculateTimeLeft, 1000)

    return () => clearInterval(timer)
  }, [raceDate])

  // Each pill names both its fill and its text, in both themes, hover
  // included: the theme's ink is near white in dark mode.
  const getStatusColor = (status: RaceWithDetails["status"]) => {
    switch (status) {
      case "in_progress":
        return "bg-white hover:bg-white text-[#166534] border-[#166534]"
      case "upcoming":
        return "bg-white hover:bg-white dark:bg-card dark:hover:bg-card text-foreground border-border"
      case "completed":
        return "bg-white hover:bg-white dark:bg-card dark:hover:bg-card text-foreground border-border"
      case "cancelled":
        return "bg-white hover:bg-white text-[#991b1b] border-[#991b1b]"
      default:
        return "bg-muted hover:bg-muted text-muted-foreground"
    }
  }

  const getStatusText = (status: RaceWithDetails["status"]) => {
    switch (status) {
      case "in_progress":
        return "Live"
      case "upcoming":
        return "Upcoming"
      case "completed":
        return roundWasReplaced(race.slug) ? "Cancelled" : "Completed"
      case "cancelled":
        return "Cancelled"
      default:
        return "Unknown"
    }
  }

  const seriesHeading = seriesDisplayName(race.series)
  const finished = raceHasFinished(race, new Date())
  const cardImage = raceCardImage(race)
  const photoCaption = racePhotoCaption(race)
  const [photoFailed, setPhotoFailed] = useState(false)
  const [mapFailed, setMapFailed] = useState(false)
  // A map illustration opens its race page ahead of any other picture.
  const heroMap = mapFailed ? null : raceHeroMap(race.slug)
  const night = photoFailed || heroMap ? null : nightPhoto
  const showPhoto = Boolean(cardImage.src) && !photoFailed
  const heroArt = showPhoto && !night ? cardImage.hero : undefined
  // A finished race with no photograph of its own borrows a credited one for
  // the same event or circuit. A race that never ran keeps the drawing.
  const [completedFailed, setCompletedFailed] = useState(false)
  const borrowed =
    finished && !completedFailed && !showPhoto && !night && !heroMap
      ? completedPhoto
      : null
  const circuitType = cardImage.fallback.circuitType
  const outline = raceHeroOutline(race.circuit?.name)
  const caption =
    heroMap?.caption ?? heroArt?.caption ?? borrowed?.caption ?? null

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

  const ticketChip = (
    <RaceTicketStatusChip
      slug={race.slug}
      listingState={ticketListings}
      finished={finished}
      cancelled={race.status === "cancelled"}
    />
  )

  const notListedNote =
    !finished &&
    race.status !== "cancelled" &&
    ticketListings === "empty" &&
    showTicketsNotListedNote({ hasListings: false, slug: race.slug }) ? (
      <TicketNote
        slug={race.slug}
        seriesSlug={race.series?.slug}
        season={race.season}
        className={cn(
          "max-w-md text-sm leading-6 text-white/80",
          !venue && "text-center"
        )}
      />
    ) : null

  const shareButton = (
    <Button
      type="button"
      size="lg"
      variant="outline"
      onClick={handleShare}
      className="group relative border-white/40 bg-white/10 px-4 py-2 text-sm font-medium text-white shadow-none backdrop-blur-md transition-all duration-300 hover:scale-105 hover:bg-white/20 hover:text-white sm:p-6 sm:text-base"
    >
      <div className="pointer-events-none absolute inset-0 rounded-md bg-gradient-to-r from-white/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <Share2 className="mr-2 size-4 sm:size-5" />
      Share
    </Button>
  )

  if (venue) {
    // The venue credit line names Wikimedia Commons, so only a Commons file
    // stands in for a missing venue photograph.
    const stand =
      finished &&
      !venue.photo &&
      !completedFailed &&
      !completedPhoto?.sourceName
        ? completedPhoto
        : null
    const photo = photoFailed ? null : (venue.photo ?? stand)
    const mobilePhoto = venue.mobilePhoto ?? stand?.mobile ?? null
    // The venue page has these as sections, not tabs. Before the page below
    // has arrived, the tab event still reaches it.
    const goToSection = (tab: string) => {
      const anchor =
        tab === "tickets" ? VENUE_TICKETS_ANCHOR : VENUE_TRAVEL_ANCHOR
      const section = document.getElementById(anchor)
      if (section) section.scrollIntoView()
      else onTabChange(tab)
    }
    const chip =
      "inline-flex min-w-0 items-center gap-1.5 rounded-full border border-white/45 bg-black/55 px-2.5 py-0.5 text-sm font-medium leading-5 text-white"

    return (
      <div className="w-full min-w-0" data-race-venue-hero="">
        <div className="race-venue-hero relative flex w-full min-w-0 flex-col justify-end overflow-hidden bg-black sm:rounded-lg">
          {photo ? (
            <RaceVenueHeroImages
              photo={photo}
              mobilePhoto={mobilePhoto}
              onError={() =>
                stand ? setCompletedFailed(true) : setPhotoFailed(true)
              }
            />
          ) : (
            <RaceHeroFallback
              circuitType={venue.circuitType}
              outline={outline}
            />
          )}
          <div
            data-race-hero-content=""
            className="race-venue-hero-copy relative px-4 pb-4 pt-24 text-white md:px-10 md:pb-8"
          >
            <p className="text-sm font-semibold uppercase tracking-wide text-white/90">
              {venue.eyebrow}
            </p>
            <h1 className="text-h1 max-w-[22ch] break-words font-bold text-white">
              {venue.title}
            </h1>
            <p className="mt-2 max-w-[60ch] text-lg text-white/90">
              {venue.lead}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge
                variant="secondary"
                className={cn(
                  getStatusColor(race.status),
                  "border font-medium"
                )}
              >
                {getStatusText(race.status)}
              </Badge>
              <span className={chip}>
                <CalendarDays
                  aria-hidden="true"
                  className="size-3.5 shrink-0"
                />
                {venue.dateText}
              </span>
              <span className={chip}>
                <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
                {venue.placeText}
              </span>
              {venue.circuitType ? (
                <span className={chip}>
                  <Gauge aria-hidden="true" className="size-3.5 shrink-0" />
                  {CIRCUIT_TYPE_LABELS[venue.circuitType]}
                </span>
              ) : null}
              {ticketChip}
            </div>
            <div
              className="mt-4 flex flex-wrap items-center gap-3"
              data-race-hero-ctas=""
            >
              {finished ? (
                <FinishedRaceNotice
                  raceSlug={race.slug}
                  series={race.series}
                  followOn={finishedRaceFollowOn}
                  className="text-white"
                />
              ) : (
                race.status !== "cancelled" && (
                  <HeroTicketCta
                    listingState={ticketListings}
                    raceName={venue.title}
                    onTabChange={goToSection}
                  />
                )
              )}
              {shareButton}
            </div>
            {notListedNote}
            {race.status === "upcoming" ? (
              <p
                className="mt-3 flex items-center gap-1.5 text-sm tabular-nums text-white/90"
                suppressHydrationWarning
              >
                <Timer aria-hidden="true" className="size-4 shrink-0" />
                <span suppressHydrationWarning>
                  {`Race starts in ${timeLeft.days} days, ${timeLeft.hours} hours`}
                </span>
              </p>
            ) : null}
          </div>
          {photo ? (
            <RaceVenueHeroCredits photo={photo} mobilePhoto={mobilePhoto} />
          ) : outline ? (
            <div
              data-race-hero-credit=""
              className="absolute right-0 top-0 z-20 max-w-full"
            >
              <RaceHeroMapCredit credit={outline} />
            </div>
          ) : null}
        </div>
        {photo ? (
          <RaceVenueHeroCaption photo={photo} mobilePhoto={mobilePhoto} />
        ) : null}
      </div>
    )
  }

  const mapCredit =
    heroMap?.credit ?? (showPhoto || night || borrowed ? null : outline)

  const hero = (
    // A minimum height, not a fixed one: the chips must never be clipped on a
    // short phone.
    <div className="relative flex min-h-[max(75vh,500px)] w-full min-w-0 flex-col overflow-hidden">
      {heroMap ? (
        <div className="absolute inset-0" data-race-hero-map={heroMap.id}>
          <RaceHeroMapImages map={heroMap} onError={() => setMapFailed(true)} />
          <div className="absolute inset-0 bg-black/30" />
        </div>
      ) : night ? (
        <div className="absolute inset-0 bg-black" data-night-hero="">
          <NightHeroImage photo={night} onError={() => setPhotoFailed(true)} />
        </div>
      ) : showPhoto ? (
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
      ) : borrowed ? (
        <div className="absolute inset-0" data-race-hero-borrowed="">
          <RaceVenueHeroImages
            photo={borrowed}
            mobilePhoto={borrowed.mobile ?? null}
            onError={() => setCompletedFailed(true)}
          />
          <div className="absolute inset-0 bg-black/30" />
        </div>
      ) : (
        <RaceHeroFallback circuitType={circuitType} outline={outline} />
      )}

      <div className="absolute inset-0 -z-10 size-full bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:14px_24px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)]">
        <div className="bg-primary absolute inset-x-0 top-0 -z-10 m-auto size-[310px] rounded-full opacity-20 blur-[100px]" />
      </div>

      <div
        data-race-hero-content=""
        className={cn(
          "container relative flex min-w-0 max-w-full flex-1 flex-col items-center justify-start gap-3 p-4 sm:justify-center sm:gap-6 sm:px-6 sm:pb-28 sm:pt-0 lg:px-8",
          // Room for the full credit line under the buttons on a phone.
          (night || mapCredit) && "pb-12"
        )}
      >
        <div
          className={cn(
            "mx-auto flex w-full max-w-4xl flex-col text-center",
            (showPhoto || night || heroMap || borrowed) && "race-hero-scrim"
          )}
        >
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Badge
              variant="secondary"
              className={cn(
                getStatusColor(race.status),
                "border font-medium shadow-sm backdrop-blur-md transition-all duration-300 hover:scale-105"
              )}
            >
              {getStatusText(race.status)}
            </Badge>
            {race.is_sprint_weekend && (
              <Badge
                variant="secondary"
                className="border border-white/10 bg-white/10 text-white backdrop-blur-md transition-all duration-300 hover:scale-105"
              >
                Sprint Weekend
              </Badge>
            )}
          </div>

          {seriesHeading ? (
            <p className="mt-2 text-sm font-semibold uppercase tracking-[0.2em] text-white sm:mt-4 sm:text-base">
              {seriesHeading}
            </p>
          ) : null}
          <h1 className="text-h1 mt-2 break-words font-bold text-white [text-shadow:_0_4px_24px_rgba(0,0,0,0.5)] sm:mt-4">
            {race.name}
          </h1>

          <div
            className="mt-2 flex flex-wrap items-center justify-center gap-2 empty:hidden sm:mt-4"
            data-race-hero-chips=""
          >
            {circuitType ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/45 bg-black/55 px-2.5 py-0.5 text-sm font-semibold leading-5 text-white">
                <Route aria-hidden="true" className="size-3.5 shrink-0" />
                {CIRCUIT_TYPE_LABELS[circuitType]}
              </span>
            ) : null}
            {ticketChip}
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs text-white/90 sm:mt-6 sm:gap-4 sm:text-base">
            <div className="flex items-center gap-1.5 rounded-xl border border-white/45 bg-black/55 px-3 py-1 text-white transition-all duration-300 hover:bg-black/70 sm:px-4 sm:py-1.5">
              <MapPin className="size-3 sm:size-4" />
              <span className="break-words">
                {race.circuit?.location}, {race.country}
              </span>
            </div>
            <div className="flex items-center gap-1.5 rounded-xl border border-white/45 bg-black/55 px-3 py-1 text-white transition-all duration-300 hover:bg-black/70 sm:px-4 sm:py-1.5">
              <CalendarDays className="size-3 sm:size-4" />
              <span>
                {weekendStart && weekendEnd
                  ? formatRaceDateRange(
                      weekendStart,
                      weekendEnd,
                      race.circuit?.timezone_id
                    )
                  : formatRaceCalendarDate(
                      raceDate,
                      undefined,
                      race.circuit?.timezone_id
                    )}
              </span>
            </div>
          </div>

          {race.status === "upcoming" && (
            <div className="order-2 mt-3 flex flex-col items-center sm:mt-8">
              <div className="flex flex-col items-center space-y-2 rounded-xl border border-white/10 bg-black/55 px-3 py-2 backdrop-blur-md sm:space-y-4 sm:px-6 sm:py-4">
                <div className="flex items-center gap-2 text-white/90">
                  <Timer className="size-4 sm:size-5" />
                  <span className="text-base font-medium sm:text-lg">
                    Race Starts In
                  </span>
                </div>
                <div className="flex items-center justify-center gap-2 sm:gap-4">
                  <CountdownUnit value={timeLeft.days} label="DAYS" />
                  <CountdownSeparator />
                  <CountdownUnit value={timeLeft.hours} label="HRS" />
                  <CountdownSeparator />
                  <CountdownUnit value={timeLeft.minutes} label="MIN" />
                  <CountdownSeparator />
                  <CountdownUnit value={timeLeft.seconds} label="SEC" />
                </div>
              </div>
            </div>
          )}

          <div
            className="order-1 mt-3 flex w-full flex-col items-center gap-2 sm:order-3 sm:mt-8 sm:gap-3"
            data-race-hero-ctas=""
          >
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4">
              {finished ? (
                <FinishedRaceNotice
                  raceSlug={race.slug}
                  series={race.series}
                  followOn={finishedRaceFollowOn}
                  className="text-white"
                />
              ) : (
                race.status !== "cancelled" && (
                  <HeroTicketCta
                    listingState={ticketListings}
                    raceName={race.name}
                    onTabChange={onTabChange}
                  />
                )
              )}
              {shareButton}
            </div>
            {notListedNote}
          </div>
        </div>
      </div>
      {mapCredit ? (
        <div
          data-race-hero-credit=""
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-end"
        >
          <RaceHeroMapCredit credit={mapCredit} />
        </div>
      ) : night ? (
        <div
          data-race-hero-credit=""
          className="absolute bottom-0 right-0 z-20"
        >
          <NightHeroCredit photo={night} />
        </div>
      ) : borrowed ? (
        <div
          data-race-photo-credit-anchor=""
          data-race-hero-credit=""
          className="absolute inset-x-0 bottom-0 z-20"
        >
          <RacePhotoCredit
            credit={{
              author: borrowed.author,
              licence: borrowed.licence,
              licenceUrl: borrowed.licenceUrl,
              commonsUrl: borrowed.commonsUrl,
              ...(borrowed.sourceName
                ? { sourceName: borrowed.sourceName }
                : {})
            }}
          />
        </div>
      ) : showPhoto && cardImage.credit ? (
        <div
          data-race-photo-credit-anchor=""
          data-race-hero-credit=""
          className="absolute inset-x-0 bottom-0 z-20"
        >
          {photoCaption ? (
            <p className="race-photo-caption">{photoCaption}</p>
          ) : null}
          <RacePhotoCredit credit={cardImage.credit} />
        </div>
      ) : null}
    </div>
  )

  if (!caption) return hero
  return (
    <div className="w-full min-w-0">
      {hero}
      <RaceHeroCaption>{caption}</RaceHeroCaption>
    </div>
  )
}

function CountdownUnit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex min-w-0 flex-col items-center sm:min-w-[80px]">
      <div
        className="text-xl font-bold tabular-nums text-white sm:text-3xl"
        suppressHydrationWarning
      >
        {value.toString().padStart(2, "0")}
      </div>
      <div className="text-xs text-white/70">{label}</div>
    </div>
  )
}

function CountdownSeparator() {
  return (
    <div
      aria-hidden="true"
      className="text-2xl font-bold text-white/50 motion-safe:animate-pulse sm:text-3xl"
    >
      :
    </div>
  )
}
