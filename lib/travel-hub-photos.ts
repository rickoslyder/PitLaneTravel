import {
  circuitPhotoSrc,
  circuitPhotoSrcSet,
  findCircuitPhoto,
  type CircuitPhoto,
  type CircuitPhotoSlot
} from "@/data/circuit-photos"
import { RACE_CARD_PHOTOS, type RaceCardPhoto } from "@/data/race-card-photos"
import { resolveRaceImage } from "@/lib/race-series-image"

export type LicensedHubPhoto = {
  src: string
  srcSet?: string
  sizes?: string
  width: number
  height: number
  alt: string
  creditHtml: string
  credit: string
}

const CARD_SIZES = "(min-width:1024px) 400px, (min-width:640px) 50vw, 88px"
const HERO_SIZES = "(min-width:1024px) 520px, 100vw"

function fromCircuitPhoto(
  photo: CircuitPhoto,
  alt: string,
  sizes: string
): LicensedHubPhoto {
  const largest = photo.sizes[photo.sizes.length - 1] ?? photo.sizes[0]
  return {
    src: circuitPhotoSrc(photo, largest.width),
    srcSet: circuitPhotoSrcSet(photo),
    sizes,
    width: largest.width,
    height: largest.height,
    alt,
    creditHtml: photo.creditHtml,
    credit: photo.credit
  }
}

function fromRaceCard(photo: RaceCardPhoto, sizes?: string): LicensedHubPhoto {
  return {
    src: photo.src,
    sizes,
    width: 1200,
    height: 675,
    alt: photo.alt,
    creditHtml: `Photo: <a href="${photo.commonsUrl}" target="_blank" rel="noopener noreferrer">${photo.author}</a>, via <a href="${photo.commonsUrl}" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="${photo.licenceUrl}" target="_blank" rel="noopener noreferrer">${photo.licence}</a>`,
    credit: `Photo: ${photo.author}, ${photo.licence}, via Wikimedia Commons`
  }
}

export function findHubHeroPhoto(
  slug: "flights" | "hotels" | "transport"
): LicensedHubPhoto | null {
  const pick: Record<
    typeof slug,
    { circuitSlug: string; slot: CircuitPhotoSlot; alt: string }
  > = {
    flights: {
      circuitSlug: "miami-international-autodrome",
      slot: "photo-getting-there",
      alt: "Aerial view of Miami International Airport, near Miami International Autodrome"
    },
    hotels: {
      circuitSlug: "marina-bay-street-circuit",
      slot: "photo-overview",
      alt: "Marina Bay waterfront grandstands at the Singapore circuit"
    },
    transport: {
      circuitSlug: "suzuka-international-racing-course",
      slot: "photo-getting-there",
      alt: "Fans and a train at a station near Suzuka"
    }
  }
  const chosen = pick[slug]
  const photo = findCircuitPhoto(chosen.circuitSlug, chosen.slot)
  if (!photo) return null
  return fromCircuitPhoto(photo, chosen.alt, HERO_SIZES)
}

export function findTravelCardPhoto(
  circuitSlug: string,
  circuitName: string,
  raceImageInputs: readonly {
    slug: string
    series: { slug: string; name: string }
    circuit?: { name: string; image_url?: string | null }
  }[]
): LicensedHubPhoto | null {
  const hero = findCircuitPhoto(circuitSlug, "photo-hero")
  if (hero) {
    return fromCircuitPhoto(hero, circuitName, CARD_SIZES)
  }

  for (const race of raceImageInputs) {
    const src = resolveRaceImage({
      slug: race.slug,
      series: race.series,
      circuit: {
        name: circuitName,
        image_url: race.circuit?.image_url ?? null
      }
    })
    const photo = RACE_CARD_PHOTOS.find(
      entry => entry.src === src && !entry.anyVenue
    )
    if (photo) return fromRaceCard(photo, CARD_SIZES)
  }

  return null
}
