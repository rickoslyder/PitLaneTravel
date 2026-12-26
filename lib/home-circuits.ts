import {
  HOME_CIRCUITS,
  HOME_CIRCUITS_CHECKED_ON,
  type HomeCircuitContent
} from "@/content/home-circuits"
import { findCircuitPhoto, circuitPhotoSrc } from "@/data/circuit-photos"
import {
  airportDistanceKilometres,
  getCircuitTravelContent
} from "@/lib/circuit-travel-content"
import { formatDistanceKm } from "@/lib/format-distance"
import { hasGrandstandGuide } from "@/lib/grandstand-guide-slugs"
import {
  FEATURED_CIRCUIT_PROFILES,
  selectNextRaceForCircuit
} from "@/lib/home-page-copy"
import { homeTicketStatus } from "@/lib/home-race-shelf"
import { officialTicketStatusEntry } from "@/lib/public-ticket-status"
import {
  formatIsoCalendarDay,
  formatRaceCalendarDate
} from "@/lib/race-datetime"
import { slugify } from "@/lib/series"
import type { RaceWithCircuitAndSeries } from "@/types/database"

export type HomeCircuitPhoto = {
  src: string
  srcSet: string
  alt: string
  author: string
  licence: string
  licenceUrl: string
  sourceUrl: string
}

export type HomeCircuitEntry = {
  slug: string
  name: string
  location: string
  description: string
  photo: HomeCircuitPhoto | null
  facts: { label: string; value: string }[]
  race: { name: string; href: string } | null
}

function circuitPhoto(entry: HomeCircuitContent): HomeCircuitPhoto | null {
  const photo = findCircuitPhoto(entry.slug, "photo-hero")
  if (!photo) return null
  const widths = photo.sizes.map(size => size.width)
  return {
    src: circuitPhotoSrc(photo, widths[0]!),
    srcSet: photo.sizes
      .map(size => `${circuitPhotoSrc(photo, size.width)} ${size.width}w`)
      .join(", "),
    alt: `${entry.name}, ${entry.location}`,
    author: photo.author,
    licence: photo.licence,
    licenceUrl: photo.licenceUrl,
    sourceUrl: photo.sourcePageUrl
  }
}

/** "Nice Côte d'Azur, 19 miles (30 km)", from the circuit page's records. */
function nearestAirport(slug: string): string | null {
  const airports = getCircuitTravelContent(slug)?.keyFacts.nearestAirports ?? []
  let best: { name: string; km: number } | null = null
  for (const airport of airports) {
    const km = airportDistanceKilometres(airport.distance)
    if (km != null && (!best || km < best.km)) {
      best = { name: airport.name, km }
    }
  }
  return best ? `${best.name}, ${formatDistanceKm(best.km)}` : null
}

export function buildHomeCircuits(
  races: readonly RaceWithCircuitAndSeries[],
  now: Date,
  /** The stored circuits. A guide route answers only for a circuit in them. */
  storedCircuits: readonly { name: string }[]
): HomeCircuitEntry[] {
  const checked = formatIsoCalendarDay(HOME_CIRCUITS_CHECKED_ON)
  const stored = new Set(storedCircuits.map(circuit => slugify(circuit.name)))
  return HOME_CIRCUITS.filter(
    entry => stored.has(entry.slug) && hasGrandstandGuide(entry.slug)
  ).map(entry => {
    const profile = FEATURED_CIRCUIT_PROFILES.find(
      item => item.id === entry.profileId
    )!
    const next = selectNextRaceForCircuit(races, profile)
    const race = next?.series?.slug === "f1" ? next : undefined
    const facts: HomeCircuitEntry["facts"] = []

    if (race) {
      const date = formatRaceCalendarDate(
        race.date,
        undefined,
        race.circuit?.timezone_id
      )
      facts.push({
        label: "Next F1 race",
        value: race.is_sprint_weekend ? `${date} · Sprint weekend` : date
      })
    } else if (entry.fallback.raceDate > now.toISOString().slice(0, 10)) {
      facts.push({
        label: "Next F1 race",
        value: `${formatIsoCalendarDay(entry.fallback.raceDate)} (checked ${checked})`
      })
    }

    const status = race ? homeTicketStatus(race, false) : null
    const statusCheck = officialTicketStatusEntry(race?.slug)?.checkedOn
    facts.push({
      label: "Tickets",
      value:
        status && statusCheck
          ? `${status.chipLabel} (checked ${formatIsoCalendarDay(statusCheck)})`
          : `${entry.fallback.tickets} (checked ${checked})`
    })
    facts.push({
      label: "Nearest airport",
      value:
        nearestAirport(entry.slug) ??
        `${entry.fallback.airport} (checked ${checked})`
    })

    return {
      slug: entry.slug,
      name: entry.name,
      location: entry.location,
      description: entry.description,
      photo: circuitPhoto(entry),
      facts,
      race: race
        ? { name: race.name, href: `/races/${race.slug || race.id}` }
        : null
    }
  })
}

/**
 * The circuits section for the home page. The section is built from the stored
 * circuit list, so a failed or empty list, or one that matches none of the
 * circuits, must stop the page being built: the alternative is a home page
 * published without the section and no sign of why. A page that is being
 * revalidated keeps its last good version when this throws.
 *
 * A guide route answers for a circuit found in the stored list or in the list
 * of circuits with stored grandstands (the two reads the route itself makes),
 * so a circuit in either counts as stored.
 *
 * The one exception is `allowEmptyStore`, for the disposable, unseeded CI
 * database: a read that succeeded with no rows then gives no section. A failed
 * read, and a non-empty list that matches nothing, still throw.
 */
export function getHomeCircuits(
  races: readonly RaceWithCircuitAndSeries[],
  now: Date,
  stored: {
    isSuccess: boolean
    data?: readonly { name: string }[]
  },
  options: {
    withGrandstands?: readonly { name: string }[]
    allowEmptyStore?: boolean
  } = {}
): HomeCircuitEntry[] {
  if (!stored.isSuccess || !stored.data) {
    throw new Error(
      "Home page circuits: the stored circuit list is unavailable"
    )
  }
  if (stored.data.length === 0) {
    if (options.allowEmptyStore) {
      console.warn(
        "Home page circuits: the stored circuit list is empty (disposable CI database); the section is left out"
      )
      return []
    }
    throw new Error("Home page circuits: the stored circuit list is empty")
  }
  const names = [...stored.data, ...(options.withGrandstands ?? [])]
  const entries = buildHomeCircuits(races, now, names)
  if (entries.length === 0) {
    const slugs = [...new Set(names.map(circuit => slugify(circuit.name)))]
    throw new Error(
      `Home page circuits: none of ${HOME_CIRCUITS.map(c => c.slug).join(", ")} matches a stored circuit ` +
        `(${stored.data.length} stored, ${slugs.length} distinct slugs, first: ${slugs.slice(0, 8).join(", ")})`
    )
  }
  if (entries.length < HOME_CIRCUITS.length) {
    const present = new Set(entries.map(entry => entry.slug))
    const missing = HOME_CIRCUITS.filter(c => !present.has(c.slug)).map(
      c => c.slug
    )
    console.warn(
      `Home page circuits: no stored circuit for ${missing.join(", ")}`
    )
  }
  return entries
}
