/**
 * Map illustrations that open a race page. They are drawings, not
 * photographs: they are kept apart from the race-card photographs, are never
 * labelled as one, and carry the OpenStreetMap data credit.
 */

export type RaceHeroFile = {
  src: string
  width: number
  height: number
}

/** One crop of an illustration, drawn once for each colour theme. */
export type RaceHeroThemedFiles = {
  light: RaceHeroFile
  dark: RaceHeroFile
}

export type RaceHeroMap = {
  id: "lusail-outline" | "madrid-ifema-map"
  /** The race pages this opens, for the page itself and the credits page. */
  races: readonly { slug: string; name: string }[]
  /** From 768px up. */
  wide: RaceHeroThemedFiles
  /** Under 768px. */
  tall: RaceHeroThemedFiles
  alt: string
  caption: string
  /** The line on the image credits page, before the pages it appears on. */
  creditsLine: string
  credit: {
    holder: string
    holderUrl: string
    licence: string
    licenceUrl: string
  }
}

const OPENSTREETMAP_CREDIT: RaceHeroMap["credit"] = {
  holder: "OpenStreetMap contributors",
  holderUrl: "https://www.openstreetmap.org/copyright",
  licence: "ODbL",
  licenceUrl: "https://opendatacommons.org/licenses/odbl/"
}

function themed(
  stem: string,
  crop: "wide" | "tall",
  width: number,
  height: number
): RaceHeroThemedFiles {
  const file = (theme: "light" | "dark"): RaceHeroFile => ({
    src: `/images/race-heroes/${stem}-${crop}-${theme}.webp`,
    width,
    height
  })
  return { light: file("light"), dark: file("dark") }
}

export const RACE_HERO_MAPS: readonly RaceHeroMap[] = [
  {
    id: "lusail-outline",
    races: [
      {
        slug: "qatar-1812km-2026-wec-2026",
        name: "Qatar 1812km 2026"
      },
      {
        slug: "qatar-1812km-2027-wec-2027",
        name: "Qatar 1812km 2027"
      }
    ],
    wide: themed("lusail-outline", "wide", 1600, 900),
    tall: themed("lusail-outline", "tall", 960, 1200),
    alt: "Line drawing of the Lusail International Circuit layout, north up, in warm copper tones, with the pit lane dashed. No buildings, no labels.",
    caption:
      "Layout of the Lusail International Circuit, drawn from OpenStreetMap data, north up. Illustration, not a photo of the race.",
    creditsLine:
      "Lusail International Circuit: the circuit layout, drawn from OpenStreetMap data.",
    credit: OPENSTREETMAP_CREDIT
  },
  {
    id: "madrid-ifema-map",
    races: [
      {
        slug: "spanish-grand-prix-2026-f1-2026",
        name: "Spanish Grand Prix 2026"
      },
      {
        slug: "spanish-grand-prix-2027-f1-2027",
        name: "Spanish Grand Prix 2027"
      }
    ],
    wide: themed("madrid-ifema-map", "wide", 1600, 900),
    tall: themed("madrid-ifema-map", "tall", 960, 1200),
    alt: "Abstract map of Madrid in copper line work showing the main roads, rail lines, the Manzanares river and green areas, with a single location pin on the IFEMA exhibition area in the north-east of the city. No circuit layout is drawn.",
    caption:
      "Madrid, with a pin on the IFEMA area that hosts the circuit. Map illustration, not a photo of the race and not the track layout.",
    creditsLine:
      "Madrid: a map of Madrid with a pin on the IFEMA area; no circuit layout is drawn. It is drawn from OpenStreetMap data.",
    credit: OPENSTREETMAP_CREDIT
  }
]

/** The map illustration a race page opens with, when it has one. */
export function raceHeroMap(
  raceSlug: string | null | undefined
): RaceHeroMap | null {
  if (!raceSlug) return null
  return (
    RACE_HERO_MAPS.find(map =>
      map.races.some(race => race.slug === raceSlug)
    ) ?? null
  )
}
