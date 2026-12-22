import Image from "next/image"
import Link from "next/link"
import { guideFigureCopy } from "@/components/guides/guide-figures"
import { resolveGuidePhoto, type ResolvedGuidePhoto } from "@/lib/guide-photos"
import {
  getGuidePresentation,
  type GuideHeroVenue
} from "@/lib/guide-presentation"
import "@/styles/guide-article.css"

/** A venue card with its photograph found and credited. */
export type GuideHeroVenueCard = Omit<GuideHeroVenue, "photo"> & {
  photo: ResolvedGuidePhoto
}

/** What fills a guide's hero image slot. */
export type GuideHeroModel =
  /** One venue: its credited photograph beside the title. */
  | { kind: "venue"; photo: ResolvedGuidePhoto; caption?: string }
  /** Several venues: a grid of cards, each with its credited photograph. */
  | {
      kind: "venues"
      title: string
      caption?: string
      venues: readonly GuideHeroVenueCard[]
    }
  /** A hero the article draws itself, from the guide's own figures. */
  | { kind: "figure"; id: string }
  /** A dedicated template that opens with its own credited photograph. */
  | { kind: "template" }

/** Guides laid out by a template that draws its own credited hero. */
const TEMPLATE_HEROES = new Set(["indianapolis-500-2027-first-timer-guide"])

/** The hero figure an article places before its first heading, if it has one. */
function figureHeroId(routeKey: string): string | null {
  return (
    guideFigureCopy().find(
      figure => figure.routeKey === routeKey && figure.id.startsWith("hero-")
    )?.id ?? null
  )
}

/**
 * The visual for a guide's hero image slot, by route: a guide slug, or
 * `<guide slug>/<sub-page slug>`. Null means the route has none, which the
 * page refuses to publish.
 */
export function resolveGuideHero(routeKey: string): GuideHeroModel | null {
  if (routeKey.includes("/")) {
    const id = figureHeroId(routeKey)
    return id ? { kind: "figure", id } : null
  }
  if (TEMPLATE_HEROES.has(routeKey)) return { kind: "template" }

  const hero = getGuidePresentation(routeKey)?.hero
  if (hero?.kind === "venue") {
    const photo = resolveGuidePhoto(hero.photo, "hero")
    if (!photo) return null
    return { kind: "venue", photo, caption: hero.caption ?? photo.caption }
  }
  if (hero?.kind === "venues") {
    // A card that lost its photograph would vanish silently, so name it.
    const missing = hero.venues.filter(
      venue => !resolveGuidePhoto(venue.photo, "hero")
    )
    if (missing.length > 0) {
      throw new Error(
        `Guide ${routeKey} hero cards have no credited photograph: ${missing
          .map(venue => venue.title)
          .join(", ")}`
      )
    }
    return {
      ...hero,
      venues: hero.venues.map(venue => ({
        ...venue,
        photo: resolveGuidePhoto(venue.photo, "hero")!
      }))
    }
  }
  const id = figureHeroId(routeKey)
  return id ? { kind: "figure", id } : null
}

/**
 * The hero for a guide page. Throws for a guide without one, so a guide that
 * is missing its hero image slot fails the build instead of shipping thin.
 */
export function requireGuideHero(routeKey: string): GuideHeroModel {
  const hero = resolveGuideHero(routeKey)
  if (!hero) {
    throw new Error(
      `Guide ${routeKey} has no hero image: give it a venue photograph or a venue grid in its presentation data`
    )
  }
  return hero
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
}

function creditLink(href: string, text: string) {
  return `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${text}</a>`
}

/** One line crediting every photograph in the grid, in card order. */
export function venueGridCreditHtml(venues: readonly GuideHeroVenueCard[]) {
  const items: string[] = []
  const seen = new Set<string>()
  let cropped = false
  for (const { photo } of venues) {
    if (seen.has(photo.sourcePageUrl)) continue
    seen.add(photo.sourcePageUrl)
    const elsewhere =
      photo.sourceName === "Wikimedia Commons" ? "" : ` (${photo.sourceName})`
    items.push(
      `${creditLink(photo.sourcePageUrl, escapeHtml(photo.author))}, ${creditLink(photo.licenceUrl, escapeHtml(photo.licence))}${elsewhere}`
    )
    if (/^CC BY(?:-SA)? \d/.test(photo.licence.trim())) cropped = true
  }
  const viaCommons = venues.every(
    ({ photo }) => photo.sourceName === "Wikimedia Commons"
  )
  const tail = [
    viaCommons ? "via Wikimedia Commons" : "file pages linked",
    cropped ? "cropped and resized" : "resized"
  ].join(", ")
  return `Photos: ${items.join(" · ")}, ${tail}.`
}

function VenuePhoto({
  photo,
  caption
}: {
  photo: ResolvedGuidePhoto
  caption?: string
}) {
  return (
    <figure className="guide-hero-photo" data-guide-hero="venue">
      <div className="guide-hero-photo-frame">
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          priority
          sizes="(min-width: 1024px) 46rem, 100vw"
          style={{ objectFit: "cover" }}
        />
      </div>
      {caption || photo.creditHtml ? (
        <figcaption className="guide-hero-photo-caption">
          {caption ? <span>{caption}</span> : null}
          <span
            className="attribution"
            dangerouslySetInnerHTML={{ __html: photo.creditHtml }}
          />
        </figcaption>
      ) : null}
    </figure>
  )
}

function VenueCard({ venue }: { venue: GuideHeroVenueCard }) {
  const title = venue.href ? (
    <Link href={venue.href} prefetch={false}>
      {venue.title}
    </Link>
  ) : (
    venue.title
  )
  return (
    <li className="guide-venue-card">
      <div className="guide-venue-photo">
        <Image
          src={venue.photo.src}
          alt={venue.photo.alt}
          fill
          sizes="(min-width: 1280px) 24rem, (min-width: 768px) 18rem, 68vw"
          style={{ objectFit: "cover" }}
        />
      </div>
      <div className="guide-venue-body">
        {venue.eyebrow ? (
          <p className="guide-card-eyebrow">{venue.eyebrow}</p>
        ) : null}
        <p className="guide-venue-title">{title}</p>
        {venue.badge ? <p className="guide-card-badge">{venue.badge}</p> : null}
        {venue.rows.length > 0 ? (
          <dl className="guide-venue-rows">
            {venue.rows.map(row => (
              <div key={row.label}>
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {venue.note ? <p className="guide-card-note">{venue.note}</p> : null}
      </div>
    </li>
  )
}

function VenueGrid({
  title,
  caption,
  venues
}: {
  title: string
  caption?: string
  venues: readonly GuideHeroVenueCard[]
}) {
  return (
    <figure className="guide-hero-venues" data-guide-hero="venues">
      <p className="guide-hero-venues-title">{title}</p>
      <ul className="guide-venue-strip">
        {venues.map(venue => (
          <VenueCard key={venue.title} venue={venue} />
        ))}
      </ul>
      <figcaption className="guide-hero-venues-caption">
        {caption ? <p className="guide-caption">{caption}</p> : null}
        <p
          className="attribution"
          dangerouslySetInnerHTML={{ __html: venueGridCreditHtml(venues) }}
        />
      </figcaption>
    </figure>
  )
}

/** Draws the hero image slot. An article's own hero figure needs nothing. */
export function GuideHeroVisual({ hero }: { hero: GuideHeroModel }) {
  if (hero.kind === "venue") {
    return <VenuePhoto photo={hero.photo} caption={hero.caption} />
  }
  if (hero.kind === "venues") {
    return (
      <VenueGrid
        title={hero.title}
        caption={hero.caption}
        venues={hero.venues}
      />
    )
  }
  return null
}

/** The venue cards of a multi-venue hero, for a template's own hero block. */
export function guideHeroVenues(
  hero: GuideHeroModel
): readonly GuideHeroVenueCard[] | null {
  return hero.kind === "venues" ? hero.venues : null
}
