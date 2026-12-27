/**
 * Photographs listed on the public credits page.
 *
 * Race-card photos come first. Circuit-hub heroes follow, except when the
 * same file is already credited on a race card: that row gains a circuit link
 * instead of a second copy. Photos placed inside a guide close the list.
 */

import { INDYCAR_VENUES } from "@/content/indycar-venues"
import {
  CIRCUIT_PHOTOS,
  circuitPhotoSrc,
  type CircuitPhoto
} from "@/data/circuit-photos"
import { INDY_500_FIRST_TIMER_PHOTOS } from "@/data/guides/indycar-guide-photos"
import { INDYCAR_2027_TRACKER } from "@/data/guides/indycar-2027-ticket-tracker"
import { RACE_CARD_PHOTOS } from "@/data/race-card-photos"
import { RACE_HERO_MAPS, type RaceHeroMap } from "@/data/race-hero-maps"
import {
  INDYCAR_VENUE_PHOTOS,
  type IndyCarPhotoImage
} from "@/data/indycar-venue-photos"
import {
  CHANG_GRANDSTAND_MAIN_STAND_PHOTO,
  CHANG_GRANDSTAND_PAGE_PHOTO
} from "@/content/chang-grandstands"
import {
  NASCAR_HUB_HERO_PHOTO,
  nascarVenuePhoto
} from "@/data/nascar/venue-photos"
import {
  getGuidePresentation,
  guidePhotoRefs,
  guidePresentationSlugs
} from "@/lib/guide-presentation"
import { resolveGuidePhoto, type ResolvedGuidePhoto } from "@/lib/guide-photos"
import { getGuide } from "@/lib/guides"
import { nascarVenues, nascarWeekends } from "@/lib/nascar/weekends"
import { slugify } from "@/lib/series"
import { guideFigurePhotoCredits } from "@/components/guides/guide-figures"

export type ImageCreditUse = {
  href: string
  name: string
}

export type ImageCreditPhoto = {
  src: string
  alt: string
  author: string
  licence: string
  licenceUrl: string
  commonsUrl: string
  sourceName?: string
  creditDate?: string
  usedOn: readonly ImageCreditUse[]
}

/**
 * A map drawn from OpenStreetMap data. It opens its race pages and, where a
 * race has no free-licence photograph, fills its /races card. It is credited
 * as map data, never as a photograph.
 */
export type ImageCreditMap = {
  id: RaceHeroMap["id"]
  creditsLine: string
  credit: RaceHeroMap["credit"]
  usedOn: readonly ImageCreditUse[]
}

/** The maps on the credits page, each with every race page it appears on. */
export function imageCreditMaps(): ImageCreditMap[] {
  return RACE_HERO_MAPS.map(map => ({
    id: map.id,
    creditsLine: map.creditsLine,
    credit: map.credit,
    usedOn: map.races.map(race => ({
      href: `/races/${race.slug}`,
      name: race.name
    }))
  }))
}

/** Names already used for these hubs. A missing slug falls back to its words. */
const CIRCUIT_NAMES = [
  "Albert Park Circuit",
  "Autodromo Enzo e Dino Ferrari",
  "Autódromo Hermanos Rodríguez",
  "Autódromo Internacional do Algarve",
  "Autodromo Internazionale del Mugello",
  "Autódromo José Carlos Pace",
  "Autodromo Nazionale Monza",
  "Autódromo Oscar y Juan Gálvez",
  "Bahrain International Circuit",
  "Baku City Circuit",
  "Chang International Circuit",
  "Circuit de Barcelona-Catalunya",
  "Circuit de la Sarthe",
  "Circuit de Monaco",
  "Circuit de Spa-Francorchamps",
  "Circuit Gilles Villeneuve",
  "Circuit of The Americas",
  "Circuit Zandvoort",
  "Circuito de Jerez - Ángel Nieto",
  "Hungaroring",
  "Istanbul Park",
  "Jeddah Corniche Circuit",
  "Las Vegas Strip Circuit",
  "Lusail International Circuit",
  "Madring",
  "Marina Bay Street Circuit",
  "Miami International Autodrome",
  "MotorLand Aragón",
  "Pertamina Mandalika International Circuit",
  "Petronas Sepang International Circuit",
  "Red Bull Ring",
  "Shanghai International Circuit",
  "Streets of St. Petersburg",
  "Streets of Washington (temporary circuit around the National Mall)",
  "Silverstone Circuit",
  "Suzuka International Racing Course",
  "TT Circuit Assen",
  "Yas Marina Circuit",
  "Adelaide Street Circuit",
  "Autódromo Internacional Ayrton Senna",
  "Circuito del Jarama",
  "ExCeL London Circuit",
  "São Paulo Street Circuit"
] as const

const CIRCUIT_NAME_BY_SLUG = new Map(
  CIRCUIT_NAMES.map(name => [slugify(name), name])
)

const SMALL_WORDS = new Set(["da", "de", "di", "do", "e", "of", "the"])

export function circuitCreditName(slug: string): string {
  const known = CIRCUIT_NAME_BY_SLUG.get(slug)
  if (known) return known
  return slug
    .split("-")
    .map((word, index) => {
      if (index > 0 && SMALL_WORDS.has(word)) return word
      return word.charAt(0).toUpperCase() + word.slice(1)
    })
    .join(" ")
}

/** One key per source file, so a Commons or Pexels file is listed once. */
export function photographFileKey(url: string): string {
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return url
  }
  const host = parsed.hostname.toLowerCase()
  if (host.endsWith("pexels.com")) {
    const id = parsed.pathname.match(/\d+/g)?.at(-1)
    return id ? `pexels:${id}` : url
  }
  if (host.endsWith("wikimedia.org")) {
    const file = decodeURIComponent(parsed.pathname.split("/").pop() ?? "")
    const name = file.replace(/^File:/i, "").toLowerCase()
    return name ? `commons:${name}` : url
  }
  return url
}

function heroSrc(photo: CircuitPhoto): string {
  const size =
    photo.sizes.find(entry => entry.width === 1200) ??
    photo.sizes[photo.sizes.length - 1]
  return circuitPhotoSrc(photo, size.width)
}

function pexelsSource(url: string): { sourceName?: "Pexels" } {
  return photographFileKey(url).startsWith("pexels:")
    ? { sourceName: "Pexels" }
    : {}
}

/** Names the photo site for a circuit photograph that is not on Commons. */
function circuitPhotoSource(url: string): { sourceName?: "Pexels" | "Flickr" } {
  const host = (() => {
    try {
      return new URL(url).hostname.toLowerCase()
    } catch {
      return ""
    }
  })()
  if (host.endsWith("flickr.com")) return { sourceName: "Flickr" }
  return pexelsSource(url)
}

type ListedPhoto = Omit<ImageCreditPhoto, "usedOn"> & {
  usedOn: ImageCreditUse[]
}

/** Guides whose template photographs every race card with its venue's photograph. */
const RACE_CARD_PHOTO_GUIDES = [
  "indycar-2027-ticket-on-sale-dates",
  "indycar-race-trip-cost-2027"
] as const

/**
 * The photographs a guide shows in its hero image slot or its cards. Each
 * gains that guide as a use, and one that no other page lists, such as a
 * hub's getting-there photograph, is listed for the guide.
 */
function addGuidePhotographs(
  byFile: Map<string, ListedPhoto>,
  order: string[]
): void {
  const show = (photo: ResolvedGuidePhoto, use: ImageCreditUse) => {
    const key = photographFileKey(photo.sourcePageUrl)
    const existing = byFile.get(key)
    if (existing) {
      if (!existing.usedOn.some(item => item.href === use.href)) {
        existing.usedOn = [...existing.usedOn, use]
      }
      return
    }
    order.push(key)
    byFile.set(key, {
      src: photo.src,
      alt: photo.alt,
      author: photo.author,
      licence: photo.licence,
      licenceUrl: photo.licenceUrl,
      commonsUrl: photo.sourcePageUrl,
      ...(photo.sourceName === "Wikimedia Commons"
        ? {}
        : { sourceName: photo.sourceName }),
      usedOn: [use]
    })
  }

  for (const slug of guidePresentationSlugs()) {
    const guide = getGuide(slug)
    const presentation = getGuidePresentation(slug)
    if (!guide || !presentation) continue
    const use: ImageCreditUse = {
      href: `/guides/${slug}`,
      name: guide.title
    }
    for (const ref of guidePhotoRefs(presentation)) {
      const photo = resolveGuidePhoto(ref, "card")
      if (photo) show(photo, use)
    }
  }

  // These two templates photograph every race card with its venue's own
  // photograph, which their presentation data does not list.
  for (const slug of RACE_CARD_PHOTO_GUIDES) {
    const guide = getGuide(slug)
    if (!guide) continue
    const use: ImageCreditUse = {
      href: `/guides/${slug}`,
      name: guide.title
    }
    for (const circuitSlug of new Set(
      INDYCAR_2027_TRACKER.map(row => row.circuitSlug)
    )) {
      const photo = resolveGuidePhoto(
        { circuitSlug, indycarSlot: "hero", alt: "" },
        "card"
      )
      if (photo) show(photo, use)
    }
  }

  // A figure the article draws itself is credited in its caption and in no
  // registry: the caption's credit lists it here, under the guide's title
  // and the page that shows it.
  for (const figure of guideFigurePhotoCredits()) {
    const [slug] = figure.routeKey.split("/")
    const use: ImageCreditUse = {
      href: `/guides/${figure.routeKey}`,
      name: getGuide(slug)?.title ?? figure.routeKey
    }
    const key = photographFileKey(figure.commonsUrl)
    const existing = byFile.get(key)
    if (existing) {
      if (!existing.usedOn.some(item => item.href === use.href)) {
        existing.usedOn = [...existing.usedOn, use]
      }
      continue
    }
    order.push(key)
    byFile.set(key, {
      src: figure.src,
      alt: figure.alt,
      author: figure.author,
      licence: figure.licence,
      licenceUrl: figure.licenceUrl,
      commonsUrl: figure.commonsUrl,
      usedOn: [use]
    })
  }
}

function listPhotographs(): ImageCreditPhoto[] {
  const byFile = new Map<string, ListedPhoto>()
  const order: string[] = []

  // A race card may wear a file that a circuit hub or an IndyCar venue already
  // files and hosts. Its row is then the hub's, and the race pages join it
  // below. A race card's own copy of a photograph keeps its own row.
  const filedFiles = new Set<string>()
  for (const photo of CIRCUIT_PHOTOS) {
    for (const size of photo.sizes) {
      filedFiles.add(circuitPhotoSrc(photo, size.width))
    }
    if (photo.mobile) {
      filedFiles.add(
        `/images/circuits/${photo.circuitSlug}/${photo.mobile.file}`
      )
    }
  }
  for (const set of Object.values(INDYCAR_VENUE_PHOTOS)) {
    for (const photo of Object.values(set)) {
      filedFiles.add(photo.src)
      for (const part of (photo.srcSet ?? "").split(",")) {
        const file = part.trim().split(/\s+/)[0]
        if (file) filedFiles.add(file)
      }
    }
  }
  const reusesFiledPhoto = (photo: (typeof RACE_CARD_PHOTOS)[number]) =>
    filedFiles.has(photo.src)
  const raceCardListing = (photo: (typeof RACE_CARD_PHOTOS)[number]) => ({
    src: photo.src,
    alt: photo.alt,
    author: photo.author,
    licence: photo.licence,
    licenceUrl: photo.licenceUrl,
    commonsUrl: photo.commonsUrl,
    ...(photo.sourceName ? { sourceName: photo.sourceName } : {}),
    usedOn: photo.races.map(race => ({
      href: `/races/${race.slug}`,
      name: race.name
    }))
  })

  for (const photo of RACE_CARD_PHOTOS) {
    const key = photographFileKey(photo.commonsUrl)
    if (reusesFiledPhoto(photo)) continue
    order.push(key)
    byFile.set(key, raceCardListing(photo))
  }

  for (const photo of CIRCUIT_PHOTOS) {
    if (
      photo.slot !== "photo-hero" &&
      !photo.creditPage &&
      !photo.slot.startsWith("photo-stand-")
    ) {
      continue
    }
    const key = photographFileKey(photo.sourcePageUrl)
    const use: ImageCreditUse = {
      href: `/circuits/${photo.circuitSlug}`,
      name: circuitCreditName(photo.circuitSlug)
    }
    const uses: ImageCreditUse[] = [
      ...(photo.racePages ?? []).map(race => ({
        href: `/races/${race.slug}`,
        name: race.name
      })),
      use,
      ...(photo.slot.startsWith("photo-stand-")
        ? [
            {
              href: `/circuits/${photo.circuitSlug}/grandstands`,
              name: `${circuitCreditName(photo.circuitSlug)} grandstands`
            }
          ]
        : [])
    ]
    const existing = byFile.get(key)
    if (existing) {
      existing.usedOn = [
        ...existing.usedOn,
        ...uses.filter(
          added => !existing.usedOn.some(item => item.href === added.href)
        )
      ]
      continue
    }
    order.push(key)
    byFile.set(key, {
      src: heroSrc(photo),
      alt: photo.alt ?? circuitCreditName(photo.circuitSlug),
      author: photo.author,
      licence: photo.licence,
      licenceUrl: photo.licenceUrl,
      commonsUrl: photo.sourcePageUrl,
      ...circuitPhotoSource(photo.sourcePageUrl),
      usedOn: uses
    })
  }

  for (const [slug, set] of Object.entries(INDYCAR_VENUE_PHOTOS)) {
    for (const [slot, photo] of Object.entries(set) as [
      string,
      IndyCarPhotoImage
    ][]) {
      const key = photographFileKey(photo.commonsUrl)
      const uses = indyCarPhotoUses(slug, slot)
      const existing = byFile.get(key)
      if (existing) {
        existing.usedOn = [
          ...existing.usedOn,
          ...uses.filter(
            use => !existing.usedOn.some(item => item.href === use.href)
          )
        ]
        continue
      }
      order.push(key)
      byFile.set(key, {
        src: photo.src,
        alt: photo.alt,
        author: photo.author,
        licence: photo.licence,
        licenceUrl: photo.licenceUrl,
        commonsUrl: photo.commonsUrl,
        ...(photo.creditDate ? { creditDate: photo.creditDate } : {}),
        usedOn: uses
      })
    }
  }

  // NASCAR: the series page, and the race page of every weekend at the venue.
  const nascarSeriesUse: ImageCreditUse = {
    href: "/series/nascar",
    name: "NASCAR Cup Series"
  }
  const nascarPhotos: [IndyCarPhotoImage, ImageCreditUse[]][] = [
    [NASCAR_HUB_HERO_PHOTO, [nascarSeriesUse]]
  ]
  for (const venue of nascarVenues()) {
    const photo = nascarVenuePhoto(venue.slug)
    if (!photo) continue
    nascarPhotos.push([
      photo,
      [
        nascarSeriesUse,
        ...nascarWeekends()
          .filter(weekend => weekend.venue.trackId === venue.trackId)
          .map(weekend => ({
            href: `/races/${weekend.slug}`,
            name: weekend.displayName
          }))
      ]
    ])
  }
  for (const [photo, uses] of nascarPhotos) {
    const key = photographFileKey(photo.commonsUrl)
    const existing = byFile.get(key)
    if (existing) {
      existing.usedOn = [
        ...existing.usedOn,
        ...uses.filter(
          use => !existing.usedOn.some(item => item.href === use.href)
        )
      ]
      continue
    }
    order.push(key)
    byFile.set(key, {
      src: photo.src,
      alt: photo.alt,
      author: photo.author,
      licence: photo.licence,
      licenceUrl: photo.licenceUrl,
      commonsUrl: photo.commonsUrl,
      usedOn: uses
    })
  }

  for (const photo of Object.values(INDY_500_FIRST_TIMER_PHOTOS)) {
    const key = photographFileKey(photo.commonsUrl)
    const existing = byFile.get(key)
    if (existing) {
      if (
        !existing.usedOn.some(
          item => item.href === INDY_500_FIRST_TIMER_USE.href
        )
      ) {
        existing.usedOn = [...existing.usedOn, INDY_500_FIRST_TIMER_USE]
      }
      continue
    }
    order.push(key)
    byFile.set(key, {
      src: photo.src,
      alt: photo.alt,
      author: photo.author,
      licence: photo.licence,
      licenceUrl: photo.licenceUrl,
      commonsUrl: photo.commonsUrl,
      usedOn: [INDY_500_FIRST_TIMER_USE]
    })
  }

  for (const photo of [
    CHANG_GRANDSTAND_PAGE_PHOTO,
    CHANG_GRANDSTAND_MAIN_STAND_PHOTO
  ]) {
    const key = photographFileKey(photo.sourceUrl)
    const existing = byFile.get(key)
    if (existing) {
      if (
        !existing.usedOn.some(item => item.href === CHANG_GRANDSTAND_USE.href)
      ) {
        existing.usedOn = [...existing.usedOn, CHANG_GRANDSTAND_USE]
      }
      continue
    }
    order.push(key)
    byFile.set(key, {
      src: photo.src,
      alt: photo.alt,
      author: photo.author,
      licence: photo.licence,
      licenceUrl: photo.licenceUrl,
      commonsUrl: photo.sourceUrl,
      ...(photo.sourceName ? { sourceName: photo.sourceName } : {}),
      usedOn: [CHANG_GRANDSTAND_USE]
    })
  }

  for (const photo of RACE_CARD_PHOTOS) {
    const key = photographFileKey(photo.commonsUrl)
    if (!reusesFiledPhoto(photo)) continue
    const listing = raceCardListing(photo)
    const existing = byFile.get(key)
    if (existing) {
      existing.usedOn = [
        ...existing.usedOn,
        ...listing.usedOn.filter(
          use => !existing.usedOn.some(item => item.href === use.href)
        )
      ]
      continue
    }
    order.push(key)
    byFile.set(key, listing)
  }

  addGuidePhotographs(byFile, order)

  return order.map(key => byFile.get(key)!)
}

const INDY_500_FIRST_TIMER_USE: ImageCreditUse = {
  href: "/guides/indianapolis-500-2027-first-timer-guide",
  name: "Indianapolis 500 2027 first-timer guide"
}

const CHANG_GRANDSTAND_USE: ImageCreditUse = {
  href: "/circuits/chang-international-circuit/grandstands",
  name: "Chang International Circuit grandstands"
}

/**
 * The race pages that show a venue's photographs, by circuit hub slug. A
 * doubleheader has one page per race.
 */
const INDYCAR_RACE_PAGES: Readonly<Record<string, readonly ImageCreditUse[]>> =
  {
    "streets-of-st-petersburg": [
      {
        href: "/races/grand-prix-of-st-petersburg-2027-indycar-2027",
        name: "IndyCar St. Petersburg 2027"
      }
    ],
    "phoenix-raceway": [
      {
        href: "/races/indycar-at-phoenix-2027-indycar-2027",
        name: "IndyCar Phoenix 2027"
      }
    ],
    "streets-of-arlington": [
      {
        href: "/races/grand-prix-of-arlington-2027-indycar-2027",
        name: "IndyCar Arlington 2027"
      }
    ],
    "barber-motorsports-park": [
      {
        href: "/races/indy-grand-prix-at-barber-2027-indycar-2027",
        name: "IndyCar Barber 2027"
      }
    ],
    "streets-of-long-beach": [
      {
        href: "/races/grand-prix-of-long-beach-2027-indycar-2027",
        name: "IndyCar Long Beach 2027"
      }
    ],
    "indianapolis-motor-speedway": [
      {
        href: "/races/111th-running-of-the-indianapolis-500-2027-indycar-2027",
        name: "Indianapolis 500 2027"
      }
    ],
    "circuit-de-barcelona-catalunya": [
      {
        href: "/races/grand-prix-of-barcelona-2027-indycar-2027",
        name: "IndyCar Grand Prix of Barcelona 2027"
      }
    ],
    "indianapolis-motor-speedway-road-course": [
      {
        href: "/races/sonsio-grand-prix-2027-indycar-2027",
        name: "Indianapolis road course 2027"
      }
    ],
    "streets-of-detroit": [
      {
        href: "/races/detroit-grand-prix-2027-indycar-2027",
        name: "Detroit Grand Prix 2027"
      }
    ],
    "road-america": [
      {
        href: "/races/grand-prix-at-road-america-2027-indycar-2027",
        name: "Road America 2027"
      }
    ],
    "mid-ohio-sports-car-course": [
      {
        href: "/races/indy-at-mid-ohio-2027-indycar-2027",
        name: "Mid-Ohio 2027"
      }
    ],
    "streets-of-markham": [
      {
        href: "/races/indy-at-markham-2027-indycar-2027",
        name: "Markham 2027"
      }
    ],
    "kansas-speedway": [
      {
        href: "/races/indycar-at-kansas-speedway-2027-indycar-2027",
        name: "IndyCar at Kansas 2027"
      }
    ],
    "world-wide-technology-raceway-gateway": [
      {
        href: "/races/indy-at-world-wide-technology-raceway-2027-indycar-2027",
        name: "IndyCar at Gateway 2027"
      }
    ],
    "portland-international-raceway": [
      {
        href: "/races/grand-prix-of-portland-2027-indycar-2027",
        name: "IndyCar at Portland 2027"
      }
    ],
    "milwaukee-mile": [
      {
        href: "/races/milwaukee-mile-race-1-2027-indycar-2027",
        name: "IndyCar at Milwaukee 2027 (Race 1)"
      },
      {
        href: "/races/milwaukee-mile-race-2-2027-indycar-2027",
        name: "IndyCar at Milwaukee 2027 (Race 2)"
      }
    ],
    "weathertech-raceway-laguna-seca": [
      {
        href: "/races/grand-prix-of-monterey-2027-indycar-2027",
        name: "IndyCar Grand Prix of Monterey 2027"
      }
    ]
  }

/** The venue as the heading of its circuit's IndyCar block names it. */
function indyCarVenueName(slug: string): string {
  return (
    INDYCAR_VENUES.find(venue => venue.slug === slug)?.name ??
    circuitCreditName(slug)
  )
}

/**
 * Where an IndyCar photograph appears: the race page, and, for a hero, an
 * overview or a getting-there photograph, the circuit's IndyCar block.
 */
function indyCarPhotoUses(slug: string, slot: string): ImageCreditUse[] {
  const onCircuit =
    slot === "hero" || slot === "overview" || slot === "getting-there"
  const onGuide =
    slug === "indianapolis-motor-speedway" &&
    (slot === "hero" || slot === "hero-mobile")
  return [
    ...(INDYCAR_RACE_PAGES[slug] ?? []),
    ...(onGuide ? [INDY_500_FIRST_TIMER_USE] : []),
    ...(onCircuit
      ? [
          {
            href: `/circuits/${slug}#indycar`,
            name: `IndyCar at ${indyCarVenueName(slug)}`
          }
        ]
      : [])
  ]
}

export const IMAGE_CREDIT_PHOTOS: readonly ImageCreditPhoto[] =
  listPhotographs()
