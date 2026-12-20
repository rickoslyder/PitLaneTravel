import { Fragment, type ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  Backpack,
  Bus,
  CalendarDays,
  Car,
  CarTaxiFront,
  Check,
  Clock,
  Compass,
  ExternalLink as ExternalLinkIcon,
  Flag,
  Footprints,
  Gauge,
  MapPin,
  MessageSquareQuote,
  Plane,
  Route,
  Ticket,
  Timer,
  TrainFront,
  Users
} from "lucide-react"
import { SeatViewDisclosure } from "@/components/grandstands/seat-view-figure"
import { RacePhotoCredit } from "@/components/races/race-photo-credit"
import { GrandstandDiagramFigure } from "@/components/maps/grandstand-diagram"
import { SiteBreadcrumb } from "@/components/site-breadcrumb"
import { NightHeroCredit, NightHeroImage } from "@/components/photos/night-hero"
import { SeriesBadge } from "@/components/series/series-badge"
import { brand } from "@/config/brand"
import { SERIES_BY_SLUG } from "@/config/series"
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
  type CircuitHubRace,
  type CircuitHubSectionId,
  type CircuitHubStatTile,
  type CircuitHubSubsectionId,
  type CircuitHubTransportItem
} from "@/lib/circuit-hub-data"
import { listPhrase } from "@/lib/circuit-hubs"
import { GRANDSTAND_PRICE_LEGEND } from "@/lib/grandstand-copy"
import { seriesDisplayName } from "@/lib/series"
import { serializeJsonLd } from "@/lib/site-metadata"
import {
  CircuitPicker,
  type CircuitPickerOption
} from "@/components/circuits/circuit-picker"
import { CircuitMapsShowcase } from "@/components/circuits/circuit-maps-showcase"
import { CircuitSectionNav } from "@/components/circuits/circuit-section-nav"
import { LocatorThumb } from "@/components/circuits/locator-thumb"
import { circuitTypeForSlug } from "@/data/indycar-circuit-types"
import { trackMapForSlug } from "@/data/track-maps"
import { countryFromPlace } from "@/lib/circuit-locator"
import { countryFlagEmoji } from "@/lib/country-flag"
import {
  CircuitTravelFactCards,
  CircuitTravelSections
} from "@/components/circuits/circuit-travel-sections"
import {
  CircuitHubOfficialStands,
  CircuitHubTrackMap
} from "@/components/circuits/circuit-hub-extras"
import { circuitHubExtras } from "@/data/circuit-hub-extras"
import { IndyCarCircuitBlock } from "@/components/indycar/indycar-circuit-block"
import { withIndyCarFaqJsonLd } from "@/components/indycar/indycar-json-ld"
import { IndyCarPhotoFigure } from "@/components/indycar/indycar-photo"
import { getBuiltIndyCarVenue } from "@/content/indycar-venues"
import { cn } from "@/lib/utils"
import "@/styles/circuit-hub.css"

const LINK = "underline underline-offset-4"
const TAP_LINK = `${LINK} inline-flex min-h-11 items-center`
/** Body photographs stop at the `reading` width. */
const BODY_PHOTO_SIZES = "(min-width: 720px) 672px, 100vw"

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

function Section({
  id,
  headerAction,
  children
}: {
  id: CircuitHubSectionId
  headerAction?: ReactNode
  children: ReactNode
}) {
  return (
    <section aria-labelledby={id} className="ch-section space-y-5">
      {id === "getting-around" ? (
        <span id="getting-around-on-race-weekend" className="scroll-mt-24" />
      ) : null}
      {headerAction ? (
        <div className="ch-section-head">
          <h2 id={id} className="text-h2 scroll-mt-24 font-semibold">
            {CIRCUIT_HUB_SECTION_LABELS[id]}
          </h2>
          {headerAction}
        </div>
      ) : (
        <h2 id={id} className="text-h2 scroll-mt-24 font-semibold">
          {CIRCUIT_HUB_SECTION_LABELS[id]}
        </h2>
      )}
      {children}
    </section>
  )
}

function Subsection({
  id,
  icon,
  children
}: {
  id: CircuitHubSubsectionId
  icon?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="min-w-0 space-y-3">
      <div className="flex items-center gap-2.5">
        {icon ? <span className="ch-icon-badge">{icon}</span> : null}
        <h3 id={id} className="scroll-mt-24 text-lg font-semibold">
          {CIRCUIT_HUB_SUBSECTION_LABELS[id]}
        </h3>
      </div>
      {children}
    </div>
  )
}

function CreditLine({ photo }: { photo: CircuitHubPhoto }) {
  return <span dangerouslySetInnerHTML={{ __html: photo.creditHtml }} />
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

/** A photograph with a different file below 768px, credited with each image. */
function ResponsiveHubPhoto({
  photo,
  mobilePhoto,
  sizes,
  className
}: {
  photo: CircuitHubPhoto
  mobilePhoto: CircuitHubPhoto
  sizes: string
  className?: string
}) {
  return (
    <>
      <div className={cn("hidden md:block", className)}>
        <HubPhoto photo={photo} sizes={sizes} />
      </div>
      <div className={cn("md:hidden", className)}>
        <HubPhoto photo={mobilePhoto} sizes={sizes} />
      </div>
    </>
  )
}

/**
 * A hero with its own 4:5 crop below 768px. One `picture`, so the eager hero
 * downloads only the file on screen.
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
          sizes="(min-width: 1024px) 740px, 100vw"
          alt={photo.alt}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="aspect-[4/5] h-auto w-full object-cover md:aspect-[16/10]"
        />
      </picture>
      <figcaption className="attribution pt-1">
        {photo.caption ? <span className="block">{photo.caption}</span> : null}
        <CreditLine photo={photo} />
      </figcaption>
    </figure>
  )
}

function statIcon(id: CircuitHubStatTile["id"]): ReactNode {
  switch (id) {
    case "lap-length":
      return <Route aria-hidden="true" className="text-brand-text size-4" />
    case "turns":
      return <Compass aria-hidden="true" className="text-brand-text size-4" />
    case "lap-record":
      return <Timer aria-hidden="true" className="text-brand-text size-4" />
    case "circuit-type":
      return <Gauge aria-hidden="true" className="text-brand-text size-4" />
    case "nearest-airport":
      return <Plane aria-hidden="true" className="text-brand-text size-4" />
    case "best-access":
      return (
        <TrainFront aria-hidden="true" className="text-brand-text size-4" />
      )
  }
}

function transportModeIcon(mode: string): ReactNode {
  const normalized = mode.toLowerCase()
  if (normalized.includes("shuttle")) {
    return <Bus aria-hidden="true" className="size-4" />
  }
  if (normalized.includes("parking")) {
    return <Car aria-hidden="true" className="size-4" />
  }
  if (normalized.includes("taxi") || normalized.includes("rideshare")) {
    return <CarTaxiFront aria-hidden="true" className="size-4" />
  }
  if (normalized.includes("walk")) {
    return <Footprints aria-hidden="true" className="size-4" />
  }
  if (normalized.includes("long")) {
    return <Plane aria-hidden="true" className="size-4" />
  }
  return <TrainFront aria-hidden="true" className="size-4" />
}

function raceDetail(race: CircuitHubRace): string {
  return [
    race.seriesName,
    race.dates,
    race.sprint ? "Sprint weekend" : null,
    race.state === "live" ? "On now" : null,
    race.state === "finished" ? "Finished" : null,
    race.state === "cancelled" ? "Cancelled" : null
  ]
    .filter(Boolean)
    .join(" · ")
}

function RaceCard({
  race,
  muted = false
}: {
  race: CircuitHubRace
  muted?: boolean
}) {
  const accent = race.seriesSlug
    ? SERIES_BY_SLUG[race.seriesSlug]?.accentColor
    : null
  const badgeLabel =
    seriesDisplayName({ slug: race.seriesSlug, name: race.seriesName }) ??
    race.seriesName

  return (
    <li
      className={cn(
        "ch-surface-card justify-between",
        !muted && race.state !== "finished" && "ch-surface-card-highlight",
        muted && "bg-muted/30"
      )}
    >
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          {badgeLabel ? (
            <SeriesBadge label={badgeLabel} accentColor={accent} />
          ) : null}
          {race.sprint ? (
            <span className="ch-meta-pill">Sprint weekend</span>
          ) : null}
          {race.state === "live" ? (
            <span className="ch-status-pill ch-status-on-sale">On now</span>
          ) : race.state === "finished" ? (
            <span className="ch-status-pill ch-status-neutral">Finished</span>
          ) : race.state === "cancelled" ? (
            <span className="ch-status-pill ch-status-neutral">Cancelled</span>
          ) : null}
        </div>
        <Link
          href={race.href}
          className="text-foreground inline-flex min-h-11 items-center text-lg font-semibold leading-snug underline-offset-4 hover:underline"
        >
          {race.title}
        </Link>
        <p className="text-muted-foreground flex items-center gap-1.5 text-sm">
          <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
          <span>{raceDetail(race)}</span>
        </p>
      </div>
      <div className="pt-1">
        <Link
          href={race.href}
          className="text-brand-text inline-flex min-h-11 items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline"
        >
          {race.state === "finished" ? "View race page" : "Open race guide"}
          <ArrowRight aria-hidden="true" className="size-3.5 shrink-0" />
        </Link>
      </div>
    </li>
  )
}

function RaceList({
  races,
  muted = false
}: {
  races: readonly CircuitHubRace[]
  muted?: boolean
}) {
  return (
    <ul className={cn(races.length > 1 ? "ch-card-grid-2" : "space-y-4")}>
      {races.map(race => (
        <RaceCard key={race.id} race={race} muted={muted} />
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
    <ul className="ch-card-grid-2">
      {items.map(item => (
        <li key={item.id} className="ch-surface-card break-words">
          <div className="flex items-start gap-3">
            <span className="ch-icon-badge">
              {transportModeIcon(item.mode)}
            </span>
            <p className="text-foreground pt-0.5 font-semibold">{item.label}</p>
          </div>
          {item.summary ? (
            <p className="text-muted-foreground max-w-[70ch] text-sm leading-relaxed">
              {item.summary}
            </p>
          ) : null}
          {item.details.length > 0 ? (
            <ul className="space-y-2 text-sm">
              {item.details.map(detail => (
                <li
                  key={`${detail.label}-${detail.text}`}
                  className="border-border/70 border-l-2 pl-3"
                >
                  <span className="font-medium">{detail.label}: </span>
                  <span className="text-muted-foreground">{detail.text}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {item.options.length > 0 ? (
            <ul className="ch-checklist text-sm">
              {item.options.map(option => (
                <li key={option} className="ch-checklist-item">
                  <Check
                    aria-hidden="true"
                    className="text-brand-text mt-0.5 size-4 shrink-0"
                  />
                  <span>{option}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </li>
      ))}
    </ul>
  )
}

function SlotBody({ slot }: { slot: FanTipSlot }) {
  return (
    <div className="space-y-3">
      {slot.source ? <FanTipSlotSourceLine source={slot.source} /> : null}
      <ul className="ch-checklist max-w-[70ch] text-sm leading-relaxed">
        {slot.bullets.map(bullet => (
          <li key={bullet} className="ch-checklist-item">
            <Check
              aria-hidden="true"
              className="text-brand-text mt-0.5 size-4 shrink-0"
            />
            <span>{bullet}</span>
          </li>
        ))}
      </ul>
      {slot.note ? (
        <p className="text-muted-foreground max-w-[70ch] break-words text-sm">
          {slot.note}
        </p>
      ) : null}
    </div>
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
  const muted = onPhoto ? "text-white/90" : "text-muted-foreground"
  const seriesDots = hub.seriesSlugs
    .map(slug => SERIES_BY_SLUG[slug]?.accentColor)
    .filter((color): color is string => Boolean(color))

  return (
    <header
      className={cn(
        "space-y-3",
        onPhoto && "relative max-w-3xl px-4 pt-16 text-white md:px-8"
      )}
    >
      {hub.place ? (
        <p
          className={cn(
            muted,
            "inline-flex items-center gap-1.5 text-sm font-medium"
          )}
        >
          {flag ? (
            <span aria-hidden="true">{flag}</span>
          ) : (
            <MapPin aria-hidden="true" className="size-4 shrink-0" />
          )}
          <span>{hub.place}</span>
        </p>
      ) : null}
      <h1 id="hero" className="text-h1 scroll-mt-24 break-words font-bold">
        {hub.name}
      </h1>
      {hub.series.length > 0 ? (
        <p
          className={cn(
            onPhoto
              ? "inline-flex flex-wrap items-center gap-2 rounded-full bg-black/45 px-3 py-1 text-sm text-white/95 backdrop-blur-sm"
              : "ch-series-pill"
          )}
        >
          {seriesDots.length > 0 ? (
            <span className="ch-series-dots" aria-hidden="true">
              {seriesDots.map((color, index) => (
                <span
                  key={`${color}-${index}`}
                  className="ch-series-dot"
                  style={{ backgroundColor: color }}
                />
              ))}
            </span>
          ) : null}
          <span>Series: {listPhrase(hub.series)}</span>
        </p>
      ) : null}
    </header>
  )
}

function HeroActions({
  nextRaces,
  guideHref,
  websiteUrl
}: {
  nextRaces: readonly CircuitHubRace[]
  guideHref: string | null
  websiteUrl: string | null
}) {
  const primaryRace = nextRaces[0] ?? null
  const secondaryRaces = nextRaces.slice(1)

  return (
    <div className="space-y-4">
      {primaryRace ? (
        <div className="ch-next-race-box">
          <div className="space-y-1">
            <p className="ch-kicker">
              <Flag aria-hidden="true" className="size-3.5" />
              Next race at this circuit
            </p>
            <p className="text-foreground text-lg font-semibold leading-snug">
              {primaryRace.title}
            </p>
            <p className="text-muted-foreground flex items-center gap-1.5 text-sm">
              <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
              <span>{raceDetail(primaryRace)}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link href={primaryRace.href} className="ch-btn-primary">
              Plan {primaryRace.title}
              <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
            </Link>
            {guideHref ? (
              <Link href={guideHref} className="ch-btn-secondary">
                Read the Formula 1 travel guide
              </Link>
            ) : null}
          </div>
          {secondaryRaces.length > 0 ? (
            <ul className="ch-next-race-secondary">
              {secondaryRaces.map(race => (
                <li key={race.id} className="text-sm">
                  <Link href={race.href} className={`${LINK} font-medium`}>
                    {race.title}
                  </Link>
                  <span className="text-muted-foreground">
                    {" "}
                    · {raceDetail(race)}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : guideHref ? (
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href={guideHref} className="ch-btn-primary">
            Read the Formula 1 travel guide
            <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
          </Link>
        </div>
      ) : null}

      {websiteUrl ? (
        <div className="flex flex-wrap items-center gap-3">
          <ExternalLink href={websiteUrl} className="ch-btn-secondary">
            Circuit website
            <ExternalLinkIcon aria-hidden="true" className="size-3.5" />
          </ExternalLink>
        </div>
      ) : null}
    </div>
  )
}

function Hero({ hub }: { hub: CircuitHub }) {
  const { image, nextRaces, guideHref, websiteUrl } = hub.hero
  const night = image?.kind === "licensed" ? image.night : undefined

  if (night) {
    return (
      <section aria-labelledby="hero" className="min-w-0 space-y-4">
        <div className="ch-night-hero" data-night-hero="">
          <NightHeroImage photo={night} />
          <HeroHeading hub={hub} onPhoto />
          <div className="relative mt-2 px-2 md:px-6">
            <NightHeroCredit photo={night} />
          </div>
        </div>
        {nextRaces.length > 0 || guideHref || websiteUrl ? (
          <div className="ch-night-footer">
            <HeroActions
              nextRaces={nextRaces}
              guideHref={guideHref}
              websiteUrl={websiteUrl}
            />
          </div>
        ) : null}
      </section>
    )
  }

  const hasPhoto = image !== null
  const showLocatorHero = !hasPhoto && hub.geo !== null

  return (
    <section aria-labelledby="hero" className="min-w-0 space-y-4">
      <div className="ch-hero-card">
        <div className="ch-hero-bar" aria-hidden="true" />
        <div
          className={cn("ch-hero-grid", hasPhoto && "ch-hero-grid-with-media")}
        >
          <div className="ch-hero-copy">
            <HeroHeading hub={hub} />
            {nextRaces.length > 0 || guideHref || websiteUrl ? (
              <HeroActions
                nextRaces={nextRaces}
                guideHref={guideHref}
                websiteUrl={websiteUrl}
              />
            ) : null}
          </div>

          {hasPhoto ? (
            <div className="ch-hero-media">
              {image.kind === "licensed" && image.mobile ? (
                <ArtDirectedHero photo={image} mobilePhoto={image.mobile} />
              ) : image.kind === "licensed" ? (
                <HubPhoto
                  photo={image}
                  priority
                  sizes="(min-width: 1024px) 740px, 100vw"
                  imageClassName="rounded-none"
                />
              ) : image.kind === "indycar" ? (
                <IndyCarPhotoFigure
                  photo={image.photo}
                  mobileSrc={image.mobileSrc}
                  sizes="(min-width: 960px) 896px, 100vw"
                  priority
                />
              ) : (
                <figure className="min-w-0">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    width={1600}
                    height={900}
                    sizes="(min-width: 1024px) 740px, 100vw"
                    priority
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <figcaption>
                    <RacePhotoCredit credit={image.credit} />
                  </figcaption>
                </figure>
              )}
            </div>
          ) : null}
        </div>
      </div>

      {showLocatorHero && hub.geo ? (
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
      ) : null}
    </section>
  )
}

function KeyFacts({
  hub,
  hasExtrasTrackMap
}: {
  hub: CircuitHub
  hasExtrasTrackMap: boolean
}) {
  const hasTrackLayout =
    !hasExtrasTrackMap && trackMapForSlug(hub.slug) !== null
  const hasLocationHere =
    hub.geo !== null && hub.hero.image !== null && hub.overviewPhoto === null
  const showSideMaps = hasTrackLayout || hasLocationHere

  return (
    <Section id="key-facts">
      {hub.trackStats.length > 0 ? (
        <dl aria-label="At a glance" className="ch-stat-grid">
          {hub.trackStats.map(stat => (
            <div key={stat.id} className="ch-stat-tile">
              <dt className="ch-stat-label">
                {statIcon(stat.id)}
                <span>{stat.label}</span>
              </dt>
              <dd className="ch-stat-value">{stat.value}</dd>
              {stat.detail ? (
                <dd className="ch-stat-detail">{stat.detail}</dd>
              ) : null}
            </div>
          ))}
        </dl>
      ) : null}

      <div
        className={cn(
          "ch-facts-visual-split",
          showSideMaps && "ch-facts-visual-split-with-maps"
        )}
      >
        <dl className="bg-card divide-y rounded-lg border px-5">
          {hub.keyFacts.map(fact => (
            <div
              key={fact.term}
              className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:gap-4"
            >
              <dt className="text-muted-foreground shrink-0 text-sm font-medium sm:w-44">
                {fact.term}
              </dt>
              <dd className="text-foreground min-w-0 max-w-[70ch] break-words text-sm font-medium">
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
          ))}
        </dl>

        {showSideMaps ? (
          <CircuitMapsShowcase
            slug={hub.slug}
            name={hub.name}
            place={hub.place}
            geo={hub.geo}
            showTrackMap={hasTrackLayout}
            showLocationMap={hasLocationHere}
            layout="stack"
          />
        ) : null}
      </div>
    </Section>
  )
}

function Races({ hub }: { hub: CircuitHub }) {
  return (
    <Section id="races">
      {hub.upcomingRaces.length > 0 ? (
        <RaceList races={hub.upcomingRaces} />
      ) : null}
      {hub.finishedRaces.length > 0 ? (
        <div className="space-y-3">
          {hub.upcomingRaces.length > 0 ? (
            <p className="text-muted-foreground text-sm font-semibold uppercase tracking-wide">
              Recent races
            </p>
          ) : null}
          <RaceList races={hub.finishedRaces} muted />
        </div>
      ) : null}
    </Section>
  )
}

function Tickets({ hub }: { hub: CircuitHub }) {
  return (
    <Section id="tickets">
      <ul
        className={cn(hub.tickets.length > 1 ? "ch-card-grid-2" : "space-y-4")}
      >
        {hub.tickets.map(ticket => {
          const isOnSale = /^on sale\b/i.test(ticket.statusLabel)
          return (
            <li
              key={ticket.raceHref}
              className="ch-surface-card ch-surface-card-highlight justify-between"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "ch-status-pill",
                      isOnSale ? "ch-status-on-sale" : "ch-status-neutral"
                    )}
                  >
                    <Ticket aria-hidden="true" className="size-3.5" />
                    {ticket.statusLabel}
                  </span>
                  <span className="text-muted-foreground text-sm">
                    ({ticket.checkedOnLabel})
                  </span>
                </div>
                <p className="text-foreground text-lg font-semibold">
                  {[ticket.seriesName, ticket.raceTitle]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <ExternalLink
                  href={ticket.sellerUrl}
                  className="ch-btn-primary"
                >
                  {ticket.sellerName}
                  <ExternalLinkIcon aria-hidden="true" className="size-3.5" />
                </ExternalLink>
                <Link href={ticket.raceHref} className="ch-btn-secondary">
                  Race page for the {ticket.raceTitle}
                </Link>
              </div>
            </li>
          )
        })}
      </ul>
      <p className="text-muted-foreground text-sm">
        {brand.name} does not sell tickets.
      </p>
    </Section>
  )
}

function Seating({ seating }: { seating: NonNullable<CircuitHub["seating"]> }) {
  return (
    <Section
      id="seating"
      headerAction={
        <Link href={seating.guideHref} className="ch-btn-primary">
          Full Formula 1 grandstand guide
          <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
        </Link>
      }
    >
      <div className="ch-surface-card bg-brand-tint/40 gap-1.5">
        <p className="text-foreground max-w-[70ch] font-medium">
          {seating.summary}
        </p>
        <p className="text-muted-foreground max-w-[70ch] text-sm">
          {seating.note}
        </p>
      </div>

      <Subsection
        id="grandstands"
        icon={<Users aria-hidden="true" className="size-4" />}
      >
        {seating.showPriceLegend ? (
          <p className="text-muted-foreground max-w-[70ch] text-sm">
            {GRANDSTAND_PRICE_LEGEND}
          </p>
        ) : null}
        {/* Diagrams need the full reading width, so those lists are one column. */}
        <ul
          className={cn(
            "grid gap-4",
            seating.stands.some(stand => stand.seatView)
              ? "max-w-reading"
              : "sm:grid-cols-2"
          )}
        >
          {seating.stands.map(stand => (
            <li
              key={stand.id}
              className="ch-surface-card sm:has-[details[open]]:col-span-2"
            >
              {stand.photo ? (
                <HubPhoto
                  photo={stand.photo}
                  sizes="320px"
                  className="max-w-80"
                />
              ) : null}
              <div className="space-y-2">
                <Link
                  href={stand.href}
                  className="text-foreground inline-flex min-h-11 items-center text-lg font-semibold leading-snug underline-offset-4 hover:underline"
                >
                  {stand.name}
                </Link>
                <div className="flex flex-wrap gap-1.5">
                  {stand.view ? (
                    <span className="ch-meta-pill">View {stand.view}</span>
                  ) : null}
                  {stand.cover ? (
                    <span className="ch-meta-pill">{stand.cover}</span>
                  ) : null}
                  {stand.priceBand ? (
                    <span className="ch-meta-pill">{stand.priceBand}</span>
                  ) : null}
                </div>
                {stand.bestFor ? (
                  <p className="text-foreground text-sm">
                    <span className="text-muted-foreground font-medium">
                      Best for:{" "}
                    </span>
                    {stand.bestFor}
                  </p>
                ) : null}
                {stand.note ? (
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {stand.note}
                  </p>
                ) : null}
              </div>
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
        className={cn(
          hub.gettingTherePhoto &&
            (hub.airports.length > 0 || transfers.length > 0) &&
            "ch-editorial-split"
        )}
      >
        <div className="min-w-0 space-y-6">
          {hub.airports.length > 0 ? (
            <Subsection
              id="airports"
              icon={<Plane aria-hidden="true" className="size-4" />}
            >
              <ul className="space-y-2.5">
                {hub.airports.map(airport => (
                  <li
                    key={airport.key}
                    className="ch-surface-card gap-1 break-words py-3.5"
                  >
                    <span className="font-semibold">{airport.name}</span>
                    {airport.distance ? (
                      <span className="text-muted-foreground text-sm">
                        {airport.distance} from the circuit
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </Subsection>
          ) : null}
          {transfers.length > 0 ? (
            <Subsection
              id="transfers"
              icon={<TrainFront aria-hidden="true" className="size-4" />}
            >
              <ul className="space-y-3">
                {transfers.map(airport => (
                  <li
                    key={airport.key}
                    className="ch-surface-card gap-1.5 break-words"
                  >
                    <p className="font-semibold">From {airport.name}</p>
                    {airport.transferTime ? (
                      <p className="text-brand-text text-sm font-medium">
                        Journey time: {airport.transferTime}
                      </p>
                    ) : null}
                    {airport.transferMode ? (
                      <p className="text-muted-foreground text-sm leading-relaxed">
                        {airport.transferMode}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </Subsection>
          ) : null}
        </div>

        {hub.gettingTherePhoto ? (
          <HubPhoto
            photo={hub.gettingTherePhoto}
            sizes={BODY_PHOTO_SIZES}
            className="w-full"
          />
        ) : null}
      </div>

      {hub.longDistance.length > 0 ? (
        <Subsection
          id="long-distance"
          icon={<Route aria-hidden="true" className="size-4" />}
        >
          <TransportItems items={hub.longDistance} />
        </Subsection>
      ) : null}
    </Section>
  )
}

function GettingAround({ hub }: { hub: CircuitHub }) {
  return (
    <Section id="getting-around">
      {hub.transportNote ? (
        <p className="bg-brand-tint/60 text-muted-foreground max-w-[70ch] rounded-md border px-3.5 py-2 text-sm">
          {hub.transportNote}
        </p>
      ) : null}
      {hub.transportGroups.map(group => (
        <Subsection
          key={group.id}
          id={group.id}
          icon={transportModeIcon(group.id)}
        >
          <TransportItems items={group.items} />
        </Subsection>
      ))}
      {hub.otherTransport.length > 0 ? (
        <TransportItems items={hub.otherTransport} />
      ) : null}
      {hub.leaving ? (
        <Subsection
          id="leaving"
          icon={<Clock aria-hidden="true" className="size-4" />}
        >
          <FanReportBlock>
            <SlotBody slot={hub.leaving} />
          </FanReportBlock>
        </Subsection>
      ) : null}
    </Section>
  )
}

function FanTips({ tips }: { tips: NonNullable<CircuitHub["fanTips"]> }) {
  return (
    <Section id="fan-tips">
      <FanReportBlock className="space-y-5">
        <div className="space-y-2 border-b pb-4">
          <p className="text-foreground flex items-start gap-2 font-medium">
            <MessageSquareQuote
              aria-hidden="true"
              className="text-brand-text mt-1 size-4 shrink-0"
            />
            <span className="max-w-[70ch]">
              {fanTipsStatusParts(tips.box).map((part, index) => (
                <Fragment key={index}>
                  {typeof part === "string" ? (
                    part.replace(/\s*\[L?\d+\]/g, "")
                  ) : (
                    <ExternalLink href={part.href}>{part.text}</ExternalLink>
                  )}
                </Fragment>
              ))}
            </span>
          </p>
          {tips.box.leads.map(lead => (
            <p
              key={lead}
              className="text-muted-foreground max-w-[70ch] text-sm"
            >
              {lead.replace(/\s*\[L?\d+\]/g, "")}
            </p>
          ))}
        </div>
        <div
          className={cn(tips.slots.length > 1 ? "ch-card-grid-2" : "space-y-4")}
        >
          {tips.slots.map(slot => (
            <div key={slot.id} className="ch-surface-card bg-background">
              <h3 className="text-lg font-semibold">{slot.title}</h3>
              <SlotBody slot={slot} />
            </div>
          ))}
        </div>
        <p className="text-muted-foreground max-w-[70ch] text-sm">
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
      <dl className="ch-card-grid-2">
        {hub.faqs.map(faq => (
          <div
            key={faq.question}
            className="ch-surface-card ch-surface-card-highlight justify-between"
          >
            <dt className="font-semibold">{faq.question}</dt>
            <dd className="text-muted-foreground flex flex-1 flex-col justify-between gap-3 break-words text-sm leading-relaxed">
              <p data-faq-answer="">{faq.answer}</p>
              <a
                href={`#${faq.sectionId}`}
                className="text-brand-text inline-flex min-h-11 items-center gap-1 border-t pt-2 text-sm font-medium underline-offset-4 hover:underline"
              >
                More under {targets.get(faq.sectionId)}
                <ArrowRight aria-hidden="true" className="size-3.5 shrink-0" />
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
        <details className="ch-surface-card">
          <summary className="min-h-11 cursor-pointer py-1 font-semibold">
            Show sources ({hub.sources.length})
          </summary>
          <ul className="space-y-3 border-t pt-3">
            {hub.sources.map(source => (
              <li
                key={source.url}
                className="min-w-0 text-sm [overflow-wrap:anywhere]"
              >
                <p className="font-medium">
                  {source.label}
                  {source.checkedOn ? (
                    <span className="text-muted-foreground font-normal">
                      {" "}
                      (checked {source.checkedOn})
                    </span>
                  ) : null}
                </p>
                <ExternalLink
                  href={source.url}
                  className={`${LINK} text-muted-foreground text-sm`}
                >
                  {source.url}
                </ExternalLink>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
      {hub.photoCredits.length > 0 ? (
        <div className="ch-surface-card">
          <h3 className="text-lg font-semibold">Photo credits</h3>
          <ul className="attribution grid gap-2 sm:grid-cols-2">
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
  const navSections = hub.sections
    .filter(section => section.id !== "key-facts")
    .map(section => ({
      id: circuitHubSectionHeadingId(section.id),
      label: section.label
    }))
  const indycar = getBuiltIndyCarVenue(hub.slug)
  const extras = circuitHubExtras(hub.slug)
  const otherSeries = hub.series.filter(name => !/indycar/i.test(name))
  const jsonLd = withIndyCarFaqJsonLd(
    buildCircuitHubJsonLd(hub),
    indycar,
    hub.path
  )

  const hasOverviewPhoto = hub.overviewPhoto !== null
  const showOverviewLocationPair =
    hasOverviewPhoto && hub.geo !== null && hub.hero.image !== null
  const showStandaloneMaps =
    !has("key-facts") &&
    !extras &&
    (trackMapForSlug(hub.slug) !== null ||
      (hub.geo !== null && hub.hero.image !== null))

  return (
    <div className="ch-page space-y-8 text-base">
      <SiteBreadcrumb items={hub.crumbs} />
      {jsonLd.map(data => (
        <script
          key={String(data["@id"])}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
        />
      ))}

      <Hero hub={hub} />

      {circuitPicker.length > 0 ? (
        <div className="ch-toolbar">
          <CircuitPicker
            circuits={circuitPicker}
            currentSlug={hub.slug}
            layout="inline"
          />
          <Link
            href="/circuits"
            className="text-brand-text inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
          >
            All circuits
            <ArrowRight aria-hidden="true" className="size-3.5 shrink-0" />
          </Link>
        </div>
      ) : null}

      {navSections.length > 0 || indycar ? (
        <CircuitSectionNav
          items={navSections}
          includeIndyCar={Boolean(indycar)}
        />
      ) : null}

      {hub.travel ? <CircuitTravelFactCards travel={hub.travel} /> : null}

      {has("key-facts") ? (
        <KeyFacts hub={hub} hasExtrasTrackMap={Boolean(extras)} />
      ) : null}

      {extras ? (
        <div className="ch-overview-split ch-overview-split-dual">
          <CircuitHubTrackMap slug={extras.trackMapSlug} name={hub.name} />
          {hub.geo && hub.hero.image ? (
            <CircuitMapsShowcase
              slug={hub.slug}
              name={hub.name}
              place={hub.place}
              geo={hub.geo}
              showTrackMap={false}
              showLocationMap
            />
          ) : null}
        </div>
      ) : showStandaloneMaps ? (
        <CircuitMapsShowcase
          slug={hub.slug}
          name={hub.name}
          place={hub.place}
          geo={hub.geo}
          showTrackMap
          showLocationMap={hub.geo !== null && hub.hero.image !== null}
          layout="dual"
        />
      ) : null}

      {hub.overviewPhoto ? (
        <div
          className={cn(
            "ch-overview-split",
            showOverviewLocationPair && "ch-overview-split-dual"
          )}
        >
          {hub.overviewPhotoMobile ? (
            <ResponsiveHubPhoto
              photo={hub.overviewPhoto}
              mobilePhoto={hub.overviewPhotoMobile}
              sizes={BODY_PHOTO_SIZES}
              className={showOverviewLocationPair ? "w-full" : "max-w-reading"}
            />
          ) : (
            <HubPhoto
              photo={hub.overviewPhoto}
              sizes={BODY_PHOTO_SIZES}
              className={showOverviewLocationPair ? "w-full" : "max-w-reading"}
            />
          )}
          {showOverviewLocationPair ? (
            <CircuitMapsShowcase
              slug={hub.slug}
              name={hub.name}
              place={hub.place}
              geo={hub.geo}
              showTrackMap={false}
              showLocationMap
            />
          ) : null}
        </div>
      ) : null}

      {has("races") ? <Races hub={hub} /> : null}
      {has("tickets") ? <Tickets hub={hub} /> : null}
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
          <Subsection
            id="what-to-bring"
            icon={<Backpack aria-hidden="true" className="size-4" />}
          >
            <div className="ch-surface-card ch-surface-card-highlight">
              <p className="text-muted-foreground max-w-[70ch] text-sm">
                These rules are for the Formula 1 weekend. Other events can set
                their own.
              </p>
              <SlotBody slot={hub.whatToBring} />
            </div>
          </Subsection>
        </Section>
      ) : null}
      {has("faq") ? <Faq hub={hub} /> : null}
      {has("sources") ? <Sources hub={hub} /> : null}
    </div>
  )
}
