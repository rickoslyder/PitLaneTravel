/**
 * Photographs listed on the public credits page.
 *
 * Race-card photos come first. Circuit-hub heroes follow, except when the
 * same file is already credited on a race card: that row gains a circuit link
 * instead of a second copy. Photos placed inside a guide close the list.
 */

import {
  CIRCUIT_PHOTOS,
  circuitPhotoSrc,
  type CircuitPhoto
} from "@/data/circuit-photos"
import { INDY_500_FIRST_TIMER_PHOTOS } from "@/data/guides/indycar-guide-photos"
import { RACE_CARD_PHOTOS } from "@/data/race-card-photos"
import {
  INDYCAR_VENUE_PHOTOS,
  type IndyCarPhotoImage
} from "@/data/indycar-venue-photos"
import { slugify } from "@/lib/series"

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
  usedOn: readonly ImageCreditUse[]
}

/** Names already used for these hubs. A missing slug falls back to its words. */
const CIRCUIT_NAMES = [
  "Albert Park Circuit",
  "Autodromo Enzo e Dino Ferrari",
  "Autódromo Hermanos Rodríguez",
  "Autódromo Internacional do Algarve",
  "Autódromo José Carlos Pace",
  "Autodromo Nazionale Monza",
  "Bahrain International Circuit",
  "Baku City Circuit",
  "Circuit de Barcelona-Catalunya",
  "Circuit de Monaco",
  "Circuit de Spa-Francorchamps",
  "Circuit Gilles Villeneuve",
  "Circuit of The Americas",
  "Circuit Zandvoort",
  "Hungaroring",
  "Istanbul Park",
  "Jeddah Corniche Circuit",
  "Las Vegas Strip Circuit",
  "Lusail International Circuit",
  "Madring",
  "Marina Bay Street Circuit",
  "Miami International Autodrome",
  "Pertamina Mandalika International Circuit",
  "Petronas Sepang International Circuit",
  "Red Bull Ring",
  "Shanghai International Circuit",
  "Streets of St. Petersburg",
  "Silverstone Circuit",
  "Suzuka International Racing Course",
  "Yas Marina Circuit"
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

type ListedPhoto = Omit<ImageCreditPhoto, "usedOn"> & {
  usedOn: ImageCreditUse[]
}

function listPhotographs(): ImageCreditPhoto[] {
  const byFile = new Map<string, ListedPhoto>()
  const order: string[] = []

  for (const photo of RACE_CARD_PHOTOS) {
    const key = photographFileKey(photo.commonsUrl)
    order.push(key)
    byFile.set(key, {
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
  }

  for (const photo of CIRCUIT_PHOTOS) {
    if (photo.slot !== "photo-hero") continue
    const key = photographFileKey(photo.sourcePageUrl)
    const use: ImageCreditUse = {
      href: `/circuits/${photo.circuitSlug}`,
      name: circuitCreditName(photo.circuitSlug)
    }
    const existing = byFile.get(key)
    if (existing) {
      if (!existing.usedOn.some(item => item.href === use.href)) {
        existing.usedOn = [...existing.usedOn, use]
      }
      continue
    }
    order.push(key)
    byFile.set(key, {
      src: heroSrc(photo),
      alt: circuitCreditName(photo.circuitSlug),
      author: photo.author,
      licence: photo.licence,
      licenceUrl: photo.licenceUrl,
      commonsUrl: photo.sourcePageUrl,
      ...pexelsSource(photo.sourcePageUrl),
      usedOn: [use]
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
        usedOn: uses
      })
    }
  }

  for (const photo of Object.values(INDY_500_FIRST_TIMER_PHOTOS)) {
    const key = photographFileKey(photo.commonsUrl)
    const guideUse = {
      href: "/guides/indianapolis-500-2027-first-timer-guide",
      name: "Indianapolis 500 2027 first-timer guide"
    }
    const existing = byFile.get(key)
    if (existing) {
      if (!existing.usedOn.some(item => item.href === guideUse.href)) {
        existing.usedOn = [...existing.usedOn, guideUse]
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
      usedOn: [
        {
          href: "/guides/indianapolis-500-2027-first-timer-guide",
          name: "Indianapolis 500 2027 first-timer guide"
        }
      ]
    })
  }

  return order.map(key => byFile.get(key)!)
}

const INDYCAR_RACE_PAGES: Readonly<Record<string, ImageCreditUse>> = {
  "indianapolis-motor-speedway": {
    href: "/races/111th-running-of-the-indianapolis-500-2027-indycar-2027",
    name: "Indianapolis 500 2027"
  },
  "circuit-de-barcelona-catalunya": {
    href: "/races/grand-prix-of-barcelona-2027-indycar-2027",
    name: "IndyCar Grand Prix of Barcelona 2027"
  },
  "streets-of-st-petersburg": {
    href: "/races/grand-prix-of-st-petersburg-2027-indycar-2027",
    name: "IndyCar St. Petersburg 2027"
  },
  "phoenix-raceway": {
    href: "/races/indycar-at-phoenix-2027-indycar-2027",
    name: "IndyCar Phoenix 2027"
  },
  "streets-of-arlington": {
    href: "/races/grand-prix-of-arlington-2027-indycar-2027",
    name: "IndyCar Arlington 2027"
  },
  "barber-motorsports-park": {
    href: "/races/indy-grand-prix-at-barber-2027-indycar-2027",
    name: "IndyCar Barber 2027"
  },
  "streets-of-long-beach": {
    href: "/races/grand-prix-of-long-beach-2027-indycar-2027",
    name: "IndyCar Long Beach 2027"
  }
}

/**
 * Where an IndyCar photograph appears: the race page, and the circuit page
 * for the hero and the overview. The IndyCar block on a circuit page shows
 * those two once an overview has been cleared.
 */
function indyCarPhotoUses(slug: string, slot: string): ImageCreditUse[] {
  const race = INDYCAR_RACE_PAGES[slug]
  const onCircuit =
    (slot === "hero" || slot === "overview") &&
    Boolean(INDYCAR_VENUE_PHOTOS[slug]?.overview)
  return [
    ...(race ? [race] : []),
    ...(onCircuit
      ? [
          {
            href: `/circuits/${slug}#indycar`,
            name: `IndyCar at ${circuitCreditName(slug)}`
          }
        ]
      : [])
  ]
}

export const IMAGE_CREDIT_PHOTOS: readonly ImageCreditPhoto[] =
  listPhotographs()
