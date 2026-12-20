import { Fragment, type ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import { SeatViewDisclosure } from "@/components/grandstands/seat-view-figure"
import { RacePhotoCredit } from "@/components/races/race-photo-credit"
import { GrandstandDiagramFigure } from "@/components/maps/grandstand-diagram"
import { SiteBreadcrumb } from "@/components/site-breadcrumb"
import { NightHeroCredit, NightHeroImage } from "@/components/photos/night-hero"
import { brand } from "@/config/brand"
import { fanTipsStatusParts, type FanTipSlot } from "@/content/fan-tips"
import { FanReportBlock } from "@/components/fan-reports/fan-report-block"
import { FanTipSlotSourceLine } from "@/components/races/fan-tips/fan-tip-slot-source"
import {
  buildCircuitHubJsonLd,
  CIRCUIT_HUB_SECTION_LABELS,
  CIRCUIT_HUB_SUBSECTION_LABELS,
  circuitHubSectionHeadingId,
  type CircuitHub,
  type CircuitHubPhoto,
  type CircuitHubLink,
  type CircuitHubRace,
  type CircuitHubSectionId,
  type CircuitHubSubsectionId,
  type CircuitHubTransportGroup,
  type CircuitHubTransportItem
} from "@/lib/circuit-hub-data"
import { listPhrase } from "@/lib/circuit-hubs"
import { GRANDSTAND_PRICE_LEGEND } from "@/lib/grandstand-copy"
import { serializeJsonLd } from "@/lib/site-metadata"
import {
  CircuitPicker,
  type CircuitPickerOption
} from "@/components/circuits/circuit-picker"
import { LocationMap } from "./location-map"
import { TrackLayout } from "./track-layout"
import { narrowTracks, trackFacilities } from "@/data/track-facilities"
import { LocatorMap, LocatorThumb } from "@/components/circuits/locator-thumb"
import {
  CIRCUIT_TYPE_LABELS,
  circuitTypeForSlug
} from "@/data/indycar-circuit-types"
import { countryFromPlace } from "@/lib/circuit-locator"
import { countryFlagEmoji } from "@/lib/country-flag"
import {
  CircuitTravelFactCards,
  CircuitTravelSections
} from "@/components/circuits/circuit-travel-sections"
import { CircuitHubOfficialStands } from "@/components/circuits/circuit-hub-extras"
import { circuitHubExtras } from "@/data/circuit-hub-extras"
import { IndyCarCircuitBlock } from "@/components/indycar/indycar-circuit-block"
import { withIndyCarFaqJsonLd } from "@/components/indycar/indycar-json-ld"
import { IndyCarPhotoFigure } from "@/components/indycar/indycar-photo"
import { getBuiltIndyCarVenue } from "@/content/indycar-venues"
import { cn } from "@/lib/utils"
import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  ExternalLink as ExternalLinkIcon,
  Globe,
  Map as MapIcon,
  MapPin,
  Plane,
  Waypoints
} from "lucide-react"
import { SeriesBadge } from "@/components/series/series-badge"
import { SERIES } from "@/config/series"
import { trackMapForSlug } from "@/data/track-maps"
import { TrackMapArt, TrackMapCredit } from "@/components/maps/track-map-figure"
import { CircuitSectionNav } from "@/components/circuits/circuit-section-nav"
import {
  CIRCUIT_HUB_NAV_LABELS,
  HubIcon,
  HubSection,
  factIcon,
  travelIcon
} from "@/components/circuits/circuit-hub-parts"
import "@/styles/circuit-hub.css"

const LINK = "ch-link"
const TAP_LINK = `${LINK} inline-flex min-h-11 items-center`
/** Body photographs sit in a panel no wider than half the page. */
const BODY_PHOTO_SIZES =
  "(min-width: 1100px) 400px, (min-width: 768px) 50vw, 100vw"

function ExternalLink({
  href,
  className = LINK,
  children
}: {
  href: string
  className?: string
  children: ReactNode
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
    </a>
  )
}

const Section = HubSection

function Subsection({
  id,
  children
}: {
  id: CircuitHubSubsectionId
  children: ReactNode
}) {
  return (
    <div className="ch-sub">
      <h3 id={id} className="text-lg font-semibold">
        {CIRCUIT_HUB_SUBSECTION_LABELS[id]}
      </h3>
      {children}
    </div>
  )
}

function CreditLine({ photo }: { photo: CircuitHubPhoto }) {
  return <span dangerouslySetInnerHTML={{ __html: photo.creditHtml }} />
}

function seriesAccent(name: string | null): string | undefined {
  return SERIES.find(series => series.name === name)?.accentColor
}

/** A licensed photograph with its credit. Only the hero loads eagerly. */
function HubPhoto({
  photo,
  sizes,
  priority = false,
  className,
  imageClassName
}: {
  photo: CircuitHubPhoto
  sizes: string
  priority?: boolean
  className?: string
  imageClassName?: string
}) {
  return (
    <figure className={cn("min-w-0", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP files with their own srcset */}
      <img
        src={photo.src}
        srcSet={photo.srcSet}
        sizes={sizes}
        width={photo.width}
        height={photo.height}
        alt={photo.alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        className={cn("h-auto w-full rounded-lg", imageClassName)}
      />
      <figcaption className="attribution pt-1">
        {photo.caption ? (
          <span className="block pb-0.5">{photo.caption}</span>
        ) : null}
        <CreditLine photo={photo} />
      </figcaption>
    </figure>
  )
}

/**
 * A hero with its own upright crop below 768px. One `picture`, so the eager
 * hero downloads only the file on screen.
 */
function ArtDirectedHero({
  photo,
  mobilePhoto
}: {
  photo: CircuitHubPhoto
  mobilePhoto: { src: string }
}) {
  return (
    <figure className="min-w-0">
      <picture>
        <source media="(max-width: 767px)" srcSet={mobilePhoto.src} />
        {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP crops */}
        <img
          src={photo.src}
          srcSet={photo.srcSet}
          sizes="(min-width: 1024px) 720px, 100vw"
          alt={photo.alt}
          fetchPriority="high"
          decoding="async"
          className="w-full object-cover"
        />
      </picture>
      <figcaption className="attribution pt-1">
        {photo.caption ? <span className="block">{photo.caption}</span> : null}
        <CreditLine photo={photo} />
      </figcaption>
    </figure>
  )
}

function raceDetail(race: CircuitHubRace): string {
  return [
    race.seriesName,
    race.dates,
    race.sprint ? "Sprint weekend" : null,
    race.detail ?? null,
    race.state === "live" ? "On now" : null,
    race.state === "finished" ? "Finished" : null,
    race.state === "cancelled" ? "Cancelled" : null
  ]
    .filter(Boolean)
    .join(" · ")
}

function RaceList({
  races,
  finished,
  stacked
}: {
  races: readonly CircuitHubRace[]
  /** Shown after the open races, on a quieter card. */
  finished: readonly CircuitHubRace[]
  /** One column, for a list that shares the row with another section. */
  stacked: boolean
}) {
  const muted = new Set(finished.map(race => race.id))
  return (
    <ul className={cn("grid gap-3", !stacked && "md:grid-cols-2")}>
      {[...races, ...finished].map(race => (
        <li
          key={race.id}
          className="ch-card relative flex items-center gap-4"
          data-link=""
          data-tone={muted.has(race.id) ? "muted" : undefined}
        >
          <HubIcon icon={CalendarDays} />
          <div className="min-w-0 flex-1 space-y-1">
            {race.seriesName ? (
              <SeriesBadge
                label={race.seriesName}
                accentColor={seriesAccent(race.seriesName)}
              />
            ) : null}
            <p className="break-words font-semibold">
              {race.external ? (
                <ExternalLink
                  href={race.href}
                  className="after:absolute after:inset-0 hover:underline"
                >
                  {race.title}
                </ExternalLink>
              ) : (
                <Link
                  href={race.href}
                  className="after:absolute after:inset-0 hover:underline"
                >
                  {race.title}
                </Link>
              )}
            </p>
            <p className="text-muted-foreground text-sm">{raceDetail(race)}</p>
          </div>
          <ChevronRight
            aria-hidden="true"
            className="text-muted-foreground size-5 shrink-0"
          />
        </li>
      ))}
    </ul>
  )
}

function TransportItems({
  items
}: {
  items: readonly CircuitHubTransportItem[]
}) {
  return (
    <ul className="grid gap-3 lg:grid-cols-2">
      {items.map(item => (
        <li key={item.id} className="ch-card space-y-2 break-words">
          <p className="flex items-center gap-3 font-semibold">
            <HubIcon
              icon={travelIcon(`${item.mode} ${item.label}`)}
              size="sm"
            />
            {item.label}
          </p>
          {item.summary ? <p>{item.summary}</p> : null}
          {item.details.length > 0 ? (
            <ul className="list-disc space-y-1 pl-5">
              {item.details.map(detail => (
                <li key={`${detail.label}-${detail.text}`}>
                  {detail.label}: {detail.text}
                </li>
              ))}
            </ul>
          ) : null}
          {item.options.length > 0 ? (
            <ul className="list-disc space-y-1 pl-5">
              {item.options.map(option => (
                <li key={option}>{option}</li>
              ))}
            </ul>
          ) : null}
        </li>
      ))}
    </ul>
  )
}

function SlotBody({
  slot,
  columns = false
}: {
  slot: FanTipSlot
  /** Two columns on a wide screen, for a list that has the page to itself. */
  columns?: boolean
}) {
  return (
    <>
      {slot.source ? <FanTipSlotSourceLine source={slot.source} /> : null}
      <ul className="ch-checklist" data-columns={columns ? "2" : undefined}>
        {slot.bullets.map(bullet => (
          <li key={bullet}>{bullet}</li>
        ))}
      </ul>
      {slot.note ? (
        <p className="text-muted-foreground ch-copy break-words text-sm">
          {slot.note}
        </p>
      ) : null}
    </>
  )
}

function HeroHeading({
  hub,
  onPhoto = false
}: {
  hub: CircuitHub
  /** Light text, for a heading set over a darkened photograph. */
  onPhoto?: boolean
}) {
  const flag = countryFlagEmoji(countryFromPlace(hub.place))
  return (
    <header
      className={cn(
        "min-w-0 space-y-3",
        onPhoto ? "relative px-5 pt-16 text-white md:px-9" : "ch-hero-head"
      )}
    >
      <p className={cn("ch-kicker", onPhoto && "text-white")}>Circuit guide</p>
      <h1 id="hero" className="text-h1 break-words font-bold">
        {hub.name}
      </h1>
      {hub.place ? (
        <p className={cn("text-lg", onPhoto ? "text-white" : "ch-hero-place")}>
          {onPhoto ? null : flag ? (
            <span aria-hidden="true">{flag}</span>
          ) : (
            <MapPin aria-hidden="true" className="mt-1 size-5 shrink-0" />
          )}
          {hub.place}
        </p>
      ) : null}
      {hub.series.length + hub.hero.otherSeries.length > 0 ? (
        <p className={onPhoto ? "text-white/90" : "ch-hero-muted"}>
          Series: {listPhrase([...hub.series, ...hub.hero.otherSeries])}
        </p>
      ) : null}
    </header>
  )
}

/**
 * The signpost for the next race: a boxed "Next race" label, the dates in
 * the largest type, then the race name and series on a smaller line. With no
 * dated race it says so and points to the official calendar.
 */
function HeroSignpost({
  race,
  calendars
}: {
  race: CircuitHubRace | undefined
  calendars: readonly CircuitHubLink[]
}) {
  const detail = race
    ? [race.seriesName, race.sprint ? "Sprint weekend" : null]
        .filter(Boolean)
        .join(" · ")
    : ""
  return (
    <div
      className="ch-signpost"
      data-state={race ? race.state : "undated"}
      data-next-race=""
    >
      <p className="ch-signpost-label">
        <CalendarDays aria-hidden="true" />
        {race?.state === "live" ? "On now" : "Next race"}
      </p>
      {race ? (
        <>
          <p className="ch-signpost-date">{race.dates}</p>
          <p className="ch-signpost-race">
            {race.external ? (
              <ExternalLink href={race.href} className="ch-signpost-link">
                {race.title}
              </ExternalLink>
            ) : (
              <Link href={race.href} className="ch-signpost-link">
                {race.title}
              </Link>
            )}
            {detail ? (
              <span className="ch-signpost-series">{detail}</span>
            ) : null}
          </p>
        </>
      ) : (
        <>
          <p className="ch-signpost-date" data-undated="">
            Dates not announced yet
          </p>
          {calendars.length > 0 ? (
            <ul className="ch-signpost-calendars">
              {calendars.map(link => (
                <li key={link.href}>
                  <ExternalLink href={link.href} className="ch-signpost-link">
                    {link.label}
                    <ExternalLinkIcon aria-hidden="true" className="size-3.5" />
                  </ExternalLink>
                </li>
              ))}
            </ul>
          ) : null}
        </>
      )}
    </div>
  )
}

/** The next race, the primary action to its page, and the hero links. */
function HeroNext({ hub }: { hub: CircuitHub }) {
  const { nextRaces, calendars, guideHref, websiteUrl } = hub.hero
  const next = nextRaces[0]
  return (
    <div className="ch-hero-next">
      <div className="space-y-3">
        <HeroSignpost race={next} calendars={calendars} />
        {nextRaces.length > 1 ? (
          <ul className="ch-hero-rule space-y-1 pt-2">
            {nextRaces.slice(1).map(race => (
              <li key={race.id}>
                {race.external ? (
                  <ExternalLink
                    href={race.href}
                    className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
                  >
                    {race.title}
                  </ExternalLink>
                ) : (
                  <Link
                    href={race.href}
                    className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
                  >
                    {race.title}
                  </Link>
                )}
                <p className="ch-hero-muted text-sm">{raceDetail(race)}</p>
              </li>
            ))}
          </ul>
        ) : null}
        {next ? (
          next.external ? (
            <ExternalLink
              href={next.href}
              className="ch-cta"
              aria-label={`Event details and tickets for the ${next.title}`}
            >
              Event details and tickets
              <ExternalLinkIcon aria-hidden="true" className="size-4" />
            </ExternalLink>
          ) : (
            <Link
              href={next.href}
              className="ch-cta"
              aria-label={`Plan your trip to the ${next.title}`}
              data-circuit-hero-cta=""
            >
              Plan this race weekend
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          )
        ) : null}
      </div>
      {guideHref || websiteUrl ? (
        <p className="ch-hero-rule flex flex-wrap gap-x-6 pt-2">
          {guideHref ? (
            <Link
              href={guideHref}
              className="inline-flex min-h-11 items-center underline underline-offset-4"
            >
              Read the Formula 1 travel guide
            </Link>
          ) : null}
          {websiteUrl ? (
            <ExternalLink
              href={websiteUrl}
              className="inline-flex min-h-11 items-center gap-1.5 underline underline-offset-4"
            >
              Circuit website
              <ExternalLinkIcon aria-hidden="true" className="size-3.5" />
            </ExternalLink>
          ) : null}
        </p>
      ) : null}
    </div>
  )
}

/** The licensed track drawing that stands in when no photograph is on file. */
function heroTrackMap(hub: CircuitHub, trackMapSlug: string) {
  return hub.hero.image === null ? trackMapForSlug(trackMapSlug) : null
}

function HeroMedia({
  hub,
  trackMapSlug
}: {
  hub: CircuitHub
  trackMapSlug: string
}) {
  const { image, nextRaces } = hub.hero
  if (image?.kind === "licensed" && image.mobile) {
    return (
      <div className="ch-hero-media">
        <ArtDirectedHero photo={image} mobilePhoto={image.mobile} />
      </div>
    )
  }
  if (image?.kind === "licensed") {
    return (
      <div className="ch-hero-media">
        <HubPhoto
          photo={image}
          priority
          sizes="(min-width: 1024px) 720px, 100vw"
        />
      </div>
    )
  }
  if (image?.kind === "indycar") {
    return (
      <div className="ch-hero-media">
        <IndyCarPhotoFigure
          photo={image.photo}
          mobileSrc={image.mobileSrc}
          sizes="(min-width: 1024px) 720px, 100vw"
          priority
        />
      </div>
    )
  }
  if (image) {
    return (
      <div className="ch-hero-media">
        <figure>
          <Image
            src={image.src}
            alt={image.alt}
            width={1600}
            height={900}
            sizes="(min-width: 1024px) 720px, 100vw"
            priority
            className="w-full object-cover"
          />
          <figcaption>
            <RacePhotoCredit credit={image.credit} />
          </figcaption>
        </figure>
      </div>
    )
  }
  const trackMap = heroTrackMap(hub, trackMapSlug)
  if (trackMap) {
    const flag = countryFlagEmoji(countryFromPlace(hub.place))
    const circuitType = circuitTypeForSlug(hub.slug)
    return (
      <div className="ch-hero-media" data-kind="track">
        <figure data-hub-track-map="" data-circuit-track-hero="">
          <div
            className="ch-track-hero-art overflow-hidden"
            style={{ aspectRatio: "auto" }}
          >
            <CircuitDrawing map={trackMap} name={hub.name} />
          </div>
          <ul className="ch-track-hero-meta" aria-label="Circuit at a glance">
            {hub.place ? (
              <li>
                {flag ? (
                  <span aria-hidden="true">{flag}</span>
                ) : (
                  <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
                )}
                <span className="min-w-0 break-words">{hub.place}</span>
              </li>
            ) : null}
            {circuitType ? (
              <li>
                <span className="text-muted-foreground">Circuit type:</span>
                {CIRCUIT_TYPE_LABELS[circuitType]}
              </li>
            ) : null}
          </ul>
          <figcaption>
            <p className="attribution">
              Track layout. We don&apos;t have a photo of this circuit yet.
            </p>
            <TrackMapCredit map={trackMap} />
          </figcaption>
        </figure>
      </div>
    )
  }
  if (hub.geo) {
    return (
      <div className="ch-hero-media" data-kind="locator">
        <LocatorThumb
          name={hub.name}
          label={hub.place}
          latitude={hub.geo.latitude}
          longitude={hub.geo.longitude}
          circuitType={circuitTypeForSlug(hub.slug)}
          flag={countryFlagEmoji(countryFromPlace(hub.place))}
          className="max-w-none"
          nextRace={
            nextRaces[0]
              ? {
                  title: nextRaces[0].title,
                  dates: nextRaces[0].dates,
                  href: nextRaces[0].href
                }
              : null
          }
        />
      </div>
    )
  }
  return null
}

function Hero({
  hub,
  trackMapSlug
}: {
  hub: CircuitHub
  trackMapSlug: string
}) {
  const { image } = hub.hero
  const night = image?.kind === "licensed" ? image.night : undefined
  if (night) {
    const next = <HeroNext hub={hub} />
    return (
      <section aria-labelledby="hero" className="min-w-0">
        <div className="ch-hero-night" data-night-hero="">
          <NightHeroImage photo={night} />
          <HeroHeading hub={hub} onPhoto />
          <div className="relative mt-2 px-3 md:px-7">
            <NightHeroCredit photo={night} />
          </div>
        </div>
        <div className="ch-hero-card">{next}</div>
      </section>
    )
  }
  const media = <HeroMedia hub={hub} trackMapSlug={trackMapSlug} />
  const hasMedia =
    image !== null ||
    hub.geo !== null ||
    heroTrackMap(hub, trackMapSlug) !== null
  return (
    <section aria-labelledby="hero" className="min-w-0">
      <div className="ch-hero-card" data-media={hasMedia ? "" : undefined}>
        <HeroHeading hub={hub} />
        {media}
        <HeroNext hub={hub} />
      </div>
    </section>
  )
}

/** A short value reads as a figure; a sentence stays at body size. */
function isFigure(value: string): boolean {
  return value.length <= 34
}

function KeyFacts({ hub }: { hub: CircuitHub }) {
  const shown = new Set(hub.keyFacts.map(fact => fact.term.toLowerCase()))
  const hasLength = [...shown].some(term => /length/.test(term))
  const hasTurns = [...shown].some(term => /turns|corners/.test(term))
  const trackFacts = hub.trackFacts.filter(
    fact =>
      !(hasLength && /length/i.test(fact.label)) &&
      !(hasTurns && /turns|corners/i.test(fact.label))
  )
  const count = hub.keyFacts.length + trackFacts.length
  return (
    <Section id="key-facts">
      <dl className="ch-tiles" data-count={count}>
        {hub.keyFacts.map(fact => {
          const text = [fact.link?.label, fact.text].filter(Boolean).join(", ")
          return (
            <div key={fact.term} className="ch-tile">
              <HubIcon icon={factIcon(fact.term)} size="sm" />
              <div className="min-w-0 space-y-0.5">
                <dt>{fact.term}</dt>
                <dd data-figure={isFigure(text) ? "" : undefined}>
                  {fact.link ? (
                    fact.link.external ? (
                      <ExternalLink href={fact.link.href}>
                        {fact.link.label}
                      </ExternalLink>
                    ) : (
                      <Link href={fact.link.href} className={LINK}>
                        {fact.link.label}
                      </Link>
                    )
                  ) : null}
                  {fact.link && fact.text ? ", " : null}
                  {fact.text}
                </dd>
              </div>
            </div>
          )
        })}
        {trackFacts.map(fact => (
          <div key={fact.label} className="ch-tile" data-track-fact="">
            <HubIcon icon={factIcon(fact.label)} size="sm" />
            <div className="min-w-0 space-y-0.5">
              <dt>{fact.label}</dt>
              <dd data-figure={isFigure(fact.value) ? "" : undefined}>
                {fact.value}
              </dd>
              {fact.note ? <dd data-note="">{fact.note}</dd> : null}
            </div>
          </div>
        ))}
      </dl>
    </Section>
  )
}

/**
 * The track drawing, a location map and the overview photograph, side by
 * side under the key facts. Each is left out when the circuit has none.
 */
function CircuitDrawing({
  map,
  name
}: {
  map: NonNullable<ReturnType<typeof trackMapForSlug>>
  name: string
}) {
  return (
    <TrackLayout
      key={map.slug}
      narrow={narrowTracks.has(map.slug)}
      features={trackFacilities[map.slug]}
    >
      <TrackMapArt src={map.src} alt={`${name} track map`} />
    </TrackLayout>
  )
}

function Visuals({
  hub,
  trackMapSlug
}: {
  hub: CircuitHub
  trackMapSlug: string
}) {
  const map = heroTrackMap(hub, trackMapSlug)
    ? null
    : trackMapForSlug(trackMapSlug)
  const showLocation = hub.geo !== null
  const photo = hub.overviewPhoto
  const count = [map, showLocation, photo].filter(Boolean).length
  if (count === 0) return null
  return (
    <div
      className="grid gap-4 md:grid-cols-2"
      data-count={count}
      data-circuit-visuals=""
    >
      {map ? (
        <figure className="ch-panel col-span-full" data-hub-track-map="">
          <p className="ch-panel-label">
            <Waypoints aria-hidden="true" />
            Track map
          </p>
          <CircuitDrawing map={map} name={hub.name} />
          <figcaption>
            <TrackMapCredit map={map} />
          </figcaption>
        </figure>
      ) : null}
      {showLocation && hub.geo ? (
        <div className={photo ? "ch-panel" : "ch-panel col-span-full"}>
          <p className="ch-panel-label">
            <Globe aria-hidden="true" />
            Where it is
          </p>
          <LocationMap
            name={hub.name}
            latitude={hub.geo.latitude}
            longitude={hub.geo.longitude}
          >
            <LocatorMap
              name={hub.place || hub.name}
              latitude={hub.geo.latitude}
              longitude={hub.geo.longitude}
            />
          </LocationMap>
          <p className="ch-panel-credit flex items-start gap-2 text-sm">
            <MapPin
              aria-hidden="true"
              className="text-brand-text mt-0.5 size-4 shrink-0"
            />
            <span className="min-w-0 break-words">
              {[hub.name, hub.place].filter(Boolean).join(", ")}
            </span>
          </p>
        </div>
      ) : null}
      {photo ? (
        <div className="ch-panel">
          <p className="ch-panel-label">
            <MapIcon aria-hidden="true" />
            From above
          </p>
          {hub.overviewPhotoMobile ? (
            <>
              <div className="hidden md:block">
                <OverviewPhoto photo={photo} />
              </div>
              <div className="md:hidden">
                <OverviewPhoto photo={hub.overviewPhotoMobile} />
              </div>
            </>
          ) : (
            <OverviewPhoto photo={photo} />
          )}
        </div>
      ) : null}
    </div>
  )
}

function OverviewPhoto({ photo }: { photo: CircuitHubPhoto }) {
  return (
    <HubPhoto
      photo={photo}
      sizes={BODY_PHOTO_SIZES}
      imageClassName="ch-panel-photo"
      className="[&>figcaption]:px-4 [&>figcaption]:pb-3 [&>figcaption]:pt-2"
    />
  )
}

function Races({ hub, stacked }: { hub: CircuitHub; stacked: boolean }) {
  return (
    <Section id="races">
      <RaceList
        races={hub.upcomingRaces}
        finished={hub.finishedRaces}
        stacked={stacked}
      />
    </Section>
  )
}

function ticketTone(label: string): string | undefined {
  if (/^on sale(?! soon)/i.test(label) && !/not on sale/i.test(label)) {
    return "on-sale"
  }
  if (/soon|from|opens/i.test(label)) return "soon"
  return undefined
}

function Tickets({ hub, stacked }: { hub: CircuitHub; stacked: boolean }) {
  return (
    <Section id="tickets">
      <ul className={cn("grid gap-3", !stacked && "md:grid-cols-2")}>
        {hub.tickets.map(ticket => (
          <li key={ticket.raceHref} className="ch-card space-y-3">
            <p className="font-semibold">
              {[ticket.seriesName, ticket.raceTitle]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <p className="ch-status" data-tone={ticketTone(ticket.statusLabel)}>
              {ticket.statusLabel} ({ticket.checkedOnLabel})
            </p>
            <p className="flex flex-wrap gap-2">
              <ExternalLink href={ticket.sellerUrl} className="ch-action">
                {ticket.sellerName}
                <ExternalLinkIcon aria-hidden="true" />
              </ExternalLink>
              <Link href={ticket.raceHref} className="ch-action">
                Race page for the {ticket.raceTitle}
              </Link>
            </p>
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground text-sm">
        {brand.name} does not sell tickets.
      </p>
    </Section>
  )
}

function Seating({ seating }: { seating: NonNullable<CircuitHub["seating"]> }) {
  return (
    <Section id="seating">
      <div className="ch-card flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="ch-copy space-y-1">
          <p className="font-semibold">{seating.summary}</p>
          <p className="text-muted-foreground text-sm">{seating.note}</p>
        </div>
        <Link
          href={seating.guideHref}
          className="ch-action shrink-0 self-start lg:self-center"
          data-primary=""
        >
          Full Formula 1 grandstand guide
          <ArrowRight aria-hidden="true" />
        </Link>
      </div>
      <Subsection id="grandstands">
        {seating.showPriceLegend ? (
          <p className="text-muted-foreground ch-copy text-sm">
            {GRANDSTAND_PRICE_LEGEND}
          </p>
        ) : null}
        {/* Diagrams need the full reading width, so those lists are one column. */}
        <ul
          className={cn(
            "grid gap-3",
            seating.stands.some(stand => stand.seatView)
              ? "max-w-reading"
              : "sm:grid-cols-2 xl:grid-cols-3"
          )}
        >
          {seating.stands.map(stand => (
            <li
              key={stand.id}
              className="ch-card space-y-1.5 sm:has-[details[open]]:col-span-2 xl:has-[details[open]]:col-span-3"
            >
              {stand.photo ? (
                <HubPhoto
                  photo={stand.photo}
                  // The smallest file is 800 wide, enough for a card at any density.
                  sizes="320px"
                  className="mb-2"
                  imageClassName="aspect-video object-cover"
                />
              ) : null}
              <Link href={stand.href} className={`${TAP_LINK} font-semibold`}>
                {stand.name}
              </Link>
              <p className="text-muted-foreground text-sm">
                {[
                  stand.view ? `View ${stand.view}` : null,
                  stand.cover,
                  stand.priceBand
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              {stand.bestFor ? (
                <p className="text-sm">{stand.bestFor}</p>
              ) : null}
              {stand.note ? <p className="text-sm">{stand.note}</p> : null}
              {stand.diagram ? (
                <GrandstandDiagramFigure diagram={stand.diagram} />
              ) : null}
              {stand.seatView ? (
                <SeatViewDisclosure view={stand.seatView} />
              ) : null}
            </li>
          ))}
        </ul>
      </Subsection>
    </Section>
  )
}

function GettingThere({ hub }: { hub: CircuitHub }) {
  const transfers = hub.airports.filter(
    airport => airport.transferTime || airport.transferMode
  )
  return (
    <Section id="getting-there">
      <div
        className="ch-split"
        data-media={hub.gettingTherePhoto ? "" : undefined}
      >
        <div className="flex min-w-0 flex-col gap-6">
          {hub.airports.length > 0 ? (
            <Subsection id="airports">
              <ul className="grid gap-3 sm:grid-cols-2">
                {hub.airports.map(airport => (
                  <li
                    key={airport.key}
                    className="ch-card flex items-start gap-3 break-words"
                  >
                    <HubIcon icon={Plane} size="sm" />
                    <span className="min-w-0">
                      <span className="font-medium">{airport.name}</span>
                      {airport.distance
                        ? `, ${airport.distance} from the circuit`
                        : null}
                    </span>
                  </li>
                ))}
              </ul>
            </Subsection>
          ) : null}
          {transfers.length > 0 ? (
            <Subsection id="transfers">
              <ul className="grid gap-3 sm:grid-cols-2">
                {transfers.map(airport => (
                  <li key={airport.key} className="ch-card break-words">
                    <p className="font-medium">From {airport.name}</p>
                    {airport.transferTime ? (
                      <p>Journey time: {airport.transferTime}</p>
                    ) : null}
                    {airport.transferMode ? (
                      <p>{airport.transferMode}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </Subsection>
          ) : null}
        </div>
        {hub.gettingTherePhoto ? (
          <HubPhoto photo={hub.gettingTherePhoto} sizes={BODY_PHOTO_SIZES} />
        ) : null}
      </div>
      {hub.longDistance.length > 0 ? (
        <Subsection id="long-distance">
          <TransportItems items={hub.longDistance} />
        </Subsection>
      ) : null}
    </Section>
  )
}

function TransportGroup({ group }: { group: CircuitHubTransportGroup }) {
  return (
    <Subsection id={group.id}>
      <TransportItems items={group.items} />
    </Subsection>
  )
}

function GettingAround({ hub }: { hub: CircuitHub }) {
  return (
    <Section id="getting-around">
      {hub.transportNote ? (
        <p className="text-muted-foreground ch-copy text-sm">
          {hub.transportNote}
        </p>
      ) : null}
      {hub.transportGroups.map(group => (
        <TransportGroup key={group.id} group={group} />
      ))}
      {hub.otherTransport.length > 0 ? (
        <TransportItems items={hub.otherTransport} />
      ) : null}
      {hub.leaving ? (
        <Subsection id="leaving">
          <FanReportBlock>
            <SlotBody slot={hub.leaving} columns />
          </FanReportBlock>
        </Subsection>
      ) : null}
    </Section>
  )
}

function FanTips({ tips }: { tips: NonNullable<CircuitHub["fanTips"]> }) {
  return (
    <Section id="fan-tips">
      <FanReportBlock className="space-y-4">
        <p className="ch-copy">
          {fanTipsStatusParts(tips.box).map((part, index) => (
            <Fragment key={index}>
              {typeof part === "string" ? (
                part.replace(/\s*\[L?\d+\]/g, "")
              ) : (
                <ExternalLink href={part.href}>{part.text}</ExternalLink>
              )}
            </Fragment>
          ))}
        </p>
        {tips.box.leads.map(lead => (
          <p key={lead} className="ch-copy">
            {lead.replace(/\s*\[L?\d+\]/g, "")}
          </p>
        ))}
        <div className="ch-cards grid gap-3 lg:grid-cols-2">
          {tips.slots.map(slot => (
            <div key={slot.id} className="ch-card space-y-3">
              <h3 className="text-lg font-semibold">{slot.title}</h3>
              <SlotBody slot={slot} />
            </div>
          ))}
        </div>
        <p className="text-muted-foreground ch-copy text-sm">
          {tips.box.footer}
        </p>
      </FanReportBlock>
    </Section>
  )
}

function Faq({ hub }: { hub: CircuitHub }) {
  const targets = new Map<string, string>([
    ...Object.entries(CIRCUIT_HUB_SECTION_LABELS),
    ...Object.entries(CIRCUIT_HUB_SUBSECTION_LABELS)
  ])
  return (
    <Section id="faq">
      <dl className="ch-faq ch-cards grid gap-3 lg:grid-cols-2">
        {hub.faqs.map(faq => (
          <div key={faq.question} className="ch-card space-y-2">
            <dt className="font-semibold">{faq.question}</dt>
            <dd className="break-words">
              <p data-faq-answer="">{faq.answer}</p>
              <a href={`#${faq.sectionId}`} className={TAP_LINK}>
                More under {targets.get(faq.sectionId)}
              </a>
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}

function Sources({ hub }: { hub: CircuitHub }) {
  return (
    <Section id="sources">
      {hub.sources.length > 0 ? (
        <details className="ch-card">
          <summary className="min-h-11 cursor-pointer py-2 font-medium">
            Show sources ({hub.sources.length})
          </summary>
          <ul className="ch-cards grid gap-3 pt-2 lg:grid-cols-2">
            {hub.sources.map(source => (
              <li key={source.url} className="min-w-0 [overflow-wrap:anywhere]">
                <ExternalLink href={source.url} className={LINK}>
                  {source.label}
                </ExternalLink>
                {source.checkedOn ? (
                  <p className="text-muted-foreground text-sm">
                    Checked {source.checkedOn}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </details>
      ) : null}
      {hub.photoCredits.length > 0 ? (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">Photo credits</h3>
          <ul className="attribution space-y-2">
            {hub.photoCredits.map(photo => (
              <li key={photo.src} className="break-words">
                <CreditLine photo={photo} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </Section>
  )
}

/** Server-rendered circuit hub. A section with no data is not rendered. */
export function CircuitHubView({
  hub,
  circuitPicker = []
}: {
  hub: CircuitHub
  circuitPicker?: readonly CircuitPickerOption[]
}) {
  const has = (id: CircuitHubSectionId) =>
    hub.sections.some(section => section.id === id)
  const indycar = getBuiltIndyCarVenue(hub.slug)
  const extras = circuitHubExtras(hub.slug)
  const otherSeries = hub.series.filter(name => !/indycar/i.test(name))
  const jsonLd = withIndyCarFaqJsonLd(
    buildCircuitHubJsonLd(hub),
    indycar,
    hub.path
  )
  // In page order: the IndyCar block follows races, tickets and seating.
  const beforeIndyCar: readonly CircuitHubSectionId[] = [
    "races",
    "tickets",
    "seating"
  ]
  const sectionItems = (ids: (id: CircuitHubSectionId) => boolean) =>
    hub.sections
      .filter(section => section.id !== "key-facts" && ids(section.id))
      .map(section => ({
        target: circuitHubSectionHeadingId(section.id),
        label: CIRCUIT_HUB_NAV_LABELS[section.id]
      }))
  const navItems = [
    ...sectionItems(id => beforeIndyCar.includes(id)),
    ...(indycar ? [{ target: "indycar", label: "IndyCar" }] : []),
    ...sectionItems(id => !beforeIndyCar.includes(id))
  ]
  // A page with nothing but its hero shows no extra drawings or maps.
  const showVisuals = hub.sections.length > 0 || indycar !== null

  return (
    <div className="circuit-hub mx-auto w-full min-w-0 max-w-screen-xl px-4 pb-16 text-base sm:px-6">
      <SiteBreadcrumb items={hub.crumbs} />
      {jsonLd.map(data => (
        <script
          key={String(data["@id"])}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
        />
      ))}
      <Hero hub={hub} trackMapSlug={extras?.trackMapSlug ?? hub.slug} />
      {circuitPicker.length > 0 || navItems.length > 0 ? (
        <div className="ch-toolbar">
          {circuitPicker.length > 0 ? (
            <div className="ch-picker">
              <CircuitPicker circuits={circuitPicker} currentSlug={hub.slug} />
            </div>
          ) : null}
          {navItems.length > 0 ? <CircuitSectionNav items={navItems} /> : null}
        </div>
      ) : null}
      <div className="ch-body">
        {hub.travel ? <CircuitTravelFactCards travel={hub.travel} /> : null}
        {has("key-facts") ? <KeyFacts hub={hub} /> : null}
        {showVisuals ? (
          <Visuals hub={hub} trackMapSlug={extras?.trackMapSlug ?? hub.slug} />
        ) : null}
        {has("races") && has("tickets") ? (
          <div className="ch-pair">
            <Races hub={hub} stacked />
            <Tickets hub={hub} stacked />
          </div>
        ) : (
          <>
            {has("races") ? <Races hub={hub} stacked={false} /> : null}
            {has("tickets") ? <Tickets hub={hub} stacked={false} /> : null}
          </>
        )}
        {hub.seating ? <Seating seating={hub.seating} /> : null}
        {extras && !hub.seating ? (
          <CircuitHubOfficialStands
            seating={extras.seating}
            heading={CIRCUIT_HUB_SECTION_LABELS.seating}
          />
        ) : null}
        <IndyCarCircuitBlock venue={indycar} otherSeries={otherSeries} />
        {hub.travel ? (
          <CircuitTravelSections hub={hub} />
        ) : (
          <>
            {has("getting-there") ? <GettingThere hub={hub} /> : null}
            {has("getting-around") ? <GettingAround hub={hub} /> : null}
          </>
        )}
        {hub.fanTips ? <FanTips tips={hub.fanTips} /> : null}
        {hub.whatToBring ? (
          <Section id="know-before-you-go">
            <Subsection id="what-to-bring">
              <p className="text-muted-foreground ch-copy text-sm">
                These rules are for the Formula 1 weekend. Other events can set
                their own.
              </p>
              <SlotBody slot={hub.whatToBring} columns />
            </Subsection>
          </Section>
        ) : null}
        {has("faq") ? <Faq hub={hub} /> : null}
        {has("sources") ? <Sources hub={hub} /> : null}
      </div>
    </div>
  )
}
