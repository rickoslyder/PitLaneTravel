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
  type CircuitHubRace,
  type CircuitHubSectionId,
  type CircuitHubSubsectionId,
  type CircuitHubTransportItem
} from "@/lib/circuit-hub-data"
import { listPhrase } from "@/lib/circuit-hubs"
import { GRANDSTAND_PRICE_LEGEND } from "@/lib/grandstand-copy"
import { serializeJsonLd } from "@/lib/site-metadata"
import {
  CircuitPicker,
  type CircuitPickerOption
} from "@/components/circuits/circuit-picker"
import { LocatorThumb } from "@/components/circuits/locator-thumb"
import { circuitTypeForSlug } from "@/data/indycar-circuit-types"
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
  children
}: {
  id: CircuitHubSectionId
  children: ReactNode
}) {
  return (
    <section aria-labelledby={id} className="min-w-0 space-y-4 border-t pt-8">
      {id === "getting-around" ? (
        <span id="getting-around-on-race-weekend" className="scroll-mt-24" />
      ) : null}
      <h2 id={id} className="text-h2 scroll-mt-24 font-semibold">
        {CIRCUIT_HUB_SECTION_LABELS[id]}
      </h2>
      {children}
    </section>
  )
}

function Subsection({
  id,
  children
}: {
  id: CircuitHubSubsectionId
  children: ReactNode
}) {
  return (
    <div className="min-w-0 space-y-3">
      <h3 id={id} className="scroll-mt-24 text-lg font-semibold">
        {CIRCUIT_HUB_SUBSECTION_LABELS[id]}
      </h3>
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
    <figure className="min-w-0 max-w-4xl">
      <picture>
        <source media="(max-width: 767px)" srcSet={mobilePhoto.src} />
        {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP crops */}
        <img
          src={photo.src}
          srcSet={photo.srcSet}
          sizes="(min-width: 960px) 896px, 100vw"
          alt={photo.alt}
          fetchPriority="high"
          decoding="async"
          className="aspect-[4/5] h-auto w-full rounded-lg object-cover md:aspect-video"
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
    race.state === "live" ? "On now" : null,
    race.state === "finished" ? "Finished" : null,
    race.state === "cancelled" ? "Cancelled" : null
  ]
    .filter(Boolean)
    .join(" · ")
}

function RaceList({ races }: { races: readonly CircuitHubRace[] }) {
  return (
    <ul className="divide-y">
      {races.map(race => (
        <li key={race.id} className="py-2">
          <Link href={race.href} className={`${TAP_LINK} font-medium`}>
            {race.title}
          </Link>
          <p className="text-muted-foreground text-sm">{raceDetail(race)}</p>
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
    <ul className="max-w-[70ch] space-y-4">
      {items.map(item => (
        <li key={item.id} className="space-y-2 break-words">
          <p className="font-medium">{item.label}</p>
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

function SlotBody({ slot }: { slot: FanTipSlot }) {
  return (
    <>
      {slot.source ? <FanTipSlotSourceLine source={slot.source} /> : null}
      <ul className="max-w-[70ch] list-disc space-y-2 break-words pl-5">
        {slot.bullets.map(bullet => (
          <li key={bullet}>{bullet}</li>
        ))}
      </ul>
      {slot.note ? (
        <p className="text-muted-foreground max-w-[70ch] break-words text-sm">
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
  const muted = onPhoto ? "text-white/90" : "text-muted-foreground"
  return (
    <header
      className={cn(
        "max-w-3xl space-y-3",
        onPhoto && "relative px-4 pt-16 text-white md:px-8"
      )}
    >
      <h1 id="hero" className="text-h1 scroll-mt-24 break-words font-bold">
        {hub.name}
      </h1>
      {hub.place ? <p className={cn(muted, "text-lg")}>{hub.place}</p> : null}
      {hub.series.length > 0 ? (
        <p className={muted}>Series: {listPhrase(hub.series)}</p>
      ) : null}
    </header>
  )
}

function Hero({ hub }: { hub: CircuitHub }) {
  const { image, nextRaces, guideHref, websiteUrl } = hub.hero
  const night = image?.kind === "licensed" ? image.night : undefined
  return (
    <section
      aria-labelledby="hero"
      className={cn(
        "bg-card grid min-w-0 items-center gap-6 rounded-2xl border p-4 shadow-sm sm:p-6",
        !night && (image || hub.geo) && "lg:grid-cols-[2fr_3fr]"
      )}
    >
      <div className="min-w-0 space-y-4">
        {night ? (
          <div
            className="relative flex aspect-[4/5] w-full max-w-4xl flex-col justify-end overflow-hidden rounded-lg bg-black md:aspect-video"
            data-night-hero=""
          >
            <NightHeroImage photo={night} />
            <HeroHeading hub={hub} onPhoto />
            <div className="relative mt-2 px-2 md:px-6">
              <NightHeroCredit photo={night} />
            </div>
          </div>
        ) : (
          <HeroHeading hub={hub} />
        )}
        {nextRaces.length > 0 ? (
          <ul>
            {nextRaces.map((race, index) => (
              <li key={race.id} className="mb-3 space-y-1">
                <Link
                  href={race.href}
                  className={cn(
                    TAP_LINK,
                    "font-semibold",
                    index === 0 &&
                      "bg-primary !text-primary-foreground rounded-lg px-4 py-3 hover:opacity-90"
                  )}
                >
                  {index === 0 && "Next race: "}
                  {race.title} <span aria-hidden="true">→</span>
                </Link>
                <p className="text-muted-foreground text-sm">
                  {raceDetail(race)}
                </p>
              </li>
            ))}
          </ul>
        ) : null}
        {guideHref || websiteUrl ? (
          <p className="flex flex-wrap gap-x-6">
            {guideHref ? (
              <Link href={guideHref} className={TAP_LINK}>
                Read the Formula 1 travel guide
              </Link>
            ) : null}
            {websiteUrl ? (
              <ExternalLink href={websiteUrl} className={TAP_LINK}>
                Circuit website
              </ExternalLink>
            ) : null}
          </p>
        ) : null}
      </div>
      {night ? null : image?.kind === "licensed" && image.mobile ? (
        <ArtDirectedHero photo={image} mobilePhoto={image.mobile} />
      ) : image?.kind === "licensed" ? (
        <HubPhoto
          photo={image}
          priority
          sizes="(min-width: 1280px) 1232px, 100vw"
          className="max-w-4xl"
          imageClassName="aspect-video object-cover"
        />
      ) : image?.kind === "indycar" ? (
        <div className="max-w-4xl">
          <IndyCarPhotoFigure
            photo={image.photo}
            mobileSrc={image.mobileSrc}
            sizes="(min-width: 960px) 896px, 100vw"
            priority
          />
        </div>
      ) : image ? (
        <figure className="max-w-4xl">
          <Image
            src={image.src}
            alt={image.alt}
            width={1600}
            height={900}
            sizes="(min-width: 1280px) 1232px, 100vw"
            priority
            className="aspect-video w-full rounded-lg object-cover"
          />
          <figcaption>
            <RacePhotoCredit credit={image.credit} />
          </figcaption>
        </figure>
      ) : hub.geo ? (
        <LocatorThumb
          name={hub.name}
          label={hub.place}
          latitude={hub.geo.latitude}
          longitude={hub.geo.longitude}
          circuitType={circuitTypeForSlug(hub.slug)}
          flag={countryFlagEmoji(countryFromPlace(hub.place))}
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

function KeyFacts({ hub }: { hub: CircuitHub }) {
  return (
    <Section id="key-facts">
      <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {hub.keyFacts.map(fact => (
          <div
            key={fact.term}
            className="bg-card flex min-w-0 flex-col gap-2 rounded-xl border p-4 shadow-sm"
          >
            <dt className="text-muted-foreground text-sm font-semibold">
              {fact.term}
            </dt>
            <dd className="min-w-0 max-w-[70ch] break-words">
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
        <RaceList races={hub.finishedRaces} />
      ) : null}
    </Section>
  )
}

function Tickets({ hub }: { hub: CircuitHub }) {
  return (
    <Section id="tickets">
      <ul className="space-y-4">
        {hub.tickets.map(ticket => (
          <li key={ticket.raceHref} className="bg-card rounded-lg border p-4">
            <p className="font-medium">
              {[ticket.seriesName, ticket.raceTitle]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <p>
              {ticket.statusLabel} ({ticket.checkedOnLabel})
            </p>
            <p className="flex flex-wrap gap-x-6">
              <ExternalLink href={ticket.sellerUrl} className={TAP_LINK}>
                {ticket.sellerName}
              </ExternalLink>
              <Link href={ticket.raceHref} className={TAP_LINK}>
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
      <p className="max-w-[70ch]">{seating.note}</p>
      <p className="max-w-[70ch]">{seating.summary}</p>
      <Link href={seating.guideHref} className={TAP_LINK}>
        Full Formula 1 grandstand guide
      </Link>
      <Subsection id="grandstands">
        {seating.showPriceLegend ? (
          <p className="text-muted-foreground max-w-[70ch] text-sm">
            {GRANDSTAND_PRICE_LEGEND}
          </p>
        ) : null}
        <ul className="grid gap-4 sm:grid-cols-2">
          {seating.stands.map(stand => (
            <li
              key={stand.id}
              className="bg-card min-w-0 rounded-lg border p-4 sm:has-[details[open]]:col-span-2"
            >
              {stand.photo ? (
                <HubPhoto
                  photo={stand.photo}
                  sizes="320px"
                  className="mb-2 max-w-80"
                />
              ) : null}
              <Link href={stand.href} className={`${TAP_LINK} font-medium`}>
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
      {hub.gettingTherePhoto ? (
        <HubPhoto
          photo={hub.gettingTherePhoto}
          sizes={BODY_PHOTO_SIZES}
          className="max-w-reading"
        />
      ) : null}
      {hub.airports.length > 0 ? (
        <Subsection id="airports">
          <ul className="space-y-2">
            {hub.airports.map(airport => (
              <li key={airport.key} className="break-words">
                <span className="font-medium">{airport.name}</span>
                {airport.distance
                  ? `, ${airport.distance} from the circuit`
                  : null}
              </li>
            ))}
          </ul>
        </Subsection>
      ) : null}
      {transfers.length > 0 ? (
        <Subsection id="transfers">
          <ul className="max-w-[70ch] space-y-4">
            {transfers.map(airport => (
              <li key={airport.key} className="break-words">
                <p className="font-medium">From {airport.name}</p>
                {airport.transferTime ? (
                  <p>Journey time: {airport.transferTime}</p>
                ) : null}
                {airport.transferMode ? <p>{airport.transferMode}</p> : null}
              </li>
            ))}
          </ul>
        </Subsection>
      ) : null}
      {hub.longDistance.length > 0 ? (
        <Subsection id="long-distance">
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
        <p className="text-muted-foreground max-w-[70ch] text-sm">
          {hub.transportNote}
        </p>
      ) : null}
      {hub.transportGroups.map(group => (
        <Subsection key={group.id} id={group.id}>
          <TransportItems items={group.items} />
        </Subsection>
      ))}
      {hub.otherTransport.length > 0 ? (
        <TransportItems items={hub.otherTransport} />
      ) : null}
      {hub.leaving ? (
        <Subsection id="leaving">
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
      <FanReportBlock className="space-y-4">
        <p className="max-w-[70ch]">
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
          <p key={lead} className="max-w-[70ch]">
            {lead.replace(/\s*\[L?\d+\]/g, "")}
          </p>
        ))}
        {tips.slots.map(slot => (
          <div key={slot.id} className="space-y-3">
            <h3 className="text-lg font-semibold">{slot.title}</h3>
            <SlotBody slot={slot} />
          </div>
        ))}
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
      <dl className="max-w-[70ch] space-y-6">
        {hub.faqs.map(faq => (
          <div key={faq.question} className="space-y-2">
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
        <details>
          <summary className="min-h-11 cursor-pointer py-2 font-medium">
            Show sources ({hub.sources.length})
          </summary>
          <ul className="space-y-3 pt-2">
            {hub.sources.map(source => (
              <li key={source.url} className="min-w-0 [overflow-wrap:anywhere]">
                <p>
                  {source.label}
                  {source.checkedOn ? ` (checked ${source.checkedOn})` : null}
                </p>
                <ExternalLink href={source.url} className={`${LINK} text-sm`}>
                  {source.url}
                </ExternalLink>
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
  const navSections = hub.sections.filter(section => section.id !== "key-facts")
  const indycar = getBuiltIndyCarVenue(hub.slug)
  const extras = circuitHubExtras(hub.slug)
  const otherSeries = hub.series.filter(name => !/indycar/i.test(name))
  const jsonLd = withIndyCarFaqJsonLd(
    buildCircuitHubJsonLd(hub),
    indycar,
    hub.path
  )

  return (
    <div className="mx-auto w-full min-w-0 max-w-screen-xl space-y-8 px-4 pb-16 text-base sm:px-6">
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
        <CircuitPicker circuits={circuitPicker} currentSlug={hub.slug} />
      ) : null}
      {hub.travel ? <CircuitTravelFactCards travel={hub.travel} /> : null}
      {has("key-facts") ? <KeyFacts hub={hub} /> : null}
      {extras ? (
        <CircuitHubTrackMap slug={extras.trackMapSlug} name={hub.name} />
      ) : null}
      {hub.overviewPhoto ? (
        hub.overviewPhotoMobile ? (
          <ResponsiveHubPhoto
            photo={hub.overviewPhoto}
            mobilePhoto={hub.overviewPhotoMobile}
            sizes={BODY_PHOTO_SIZES}
            className="max-w-reading"
          />
        ) : (
          <HubPhoto
            photo={hub.overviewPhoto}
            sizes={BODY_PHOTO_SIZES}
            className="max-w-reading"
          />
        )
      ) : null}
      {navSections.length > 0 || indycar ? (
        <nav aria-label="On this page">
          <ul className="flex flex-wrap gap-x-6">
            {navSections.map(section => (
              <li key={section.id}>
                <a
                  href={`#${circuitHubSectionHeadingId(section.id)}`}
                  className={TAP_LINK}
                >
                  {section.label}
                </a>
              </li>
            ))}
            {indycar ? (
              <li>
                <a href="#indycar" className={TAP_LINK}>
                  IndyCar
                </a>
              </li>
            ) : null}
          </ul>
        </nav>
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
          <Subsection id="what-to-bring">
            <p className="text-muted-foreground max-w-[70ch] text-sm">
              These rules are for the Formula 1 weekend. Other events can set
              their own.
            </p>
            <SlotBody slot={hub.whatToBring} />
          </Subsection>
        </Section>
      ) : null}
      {has("faq") ? <Faq hub={hub} /> : null}
      {has("sources") ? <Sources hub={hub} /> : null}
    </div>
  )
}
