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
  id:
    | "lusail-outline"
    | "madrid-ifema-map"
    | "arlington-street-map"
    | "detroit-street-map"
    | "markham-street-map"
    | "sanya-haitang-map"
    | "jeddah-corniche-map"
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
  },
  {
    id: "arlington-street-map",
    races: [
      {
        slug: "grand-prix-of-arlington-2027-indycar-2027",
        name: "IndyCar Arlington 2027"
      }
    ],
    wide: themed("arlington-street-map", "wide", 1600, 900),
    tall: themed("arlington-street-map", "tall", 960, 1200),
    alt: "Abstract map of Arlington, Texas in copper line work showing Interstate 30, State Highway 360, the main roads, rail lines, Johnson Creek and green areas, with a single location pin on the entertainment district around AT&T Stadium and Globe Life Field. No circuit layout is drawn.",
    caption:
      "Arlington, with a pin on the stadium district that hosts the circuit. Map illustration, not a photo of the race and not the track layout.",
    creditsLine:
      "Arlington: a map of Arlington with a pin on the entertainment district around AT&T Stadium and Globe Life Field; no circuit layout is drawn. It is drawn from OpenStreetMap data.",
    credit: OPENSTREETMAP_CREDIT
  },
  {
    id: "detroit-street-map",
    races: [
      {
        slug: "detroit-grand-prix-2027-indycar-2027",
        name: "Detroit Grand Prix 2027"
      }
    ],
    wide: themed("detroit-street-map", "wide", 1600, 900),
    tall: themed("detroit-street-map", "tall", 960, 1200),
    alt: "Abstract map of downtown Detroit in copper line work showing Interstate 75, Woodward Avenue, the main roads, rail lines and green areas, and the Detroit River with Windsor, Ontario across the water, with a single location pin on the riverfront at the Renaissance Center. No circuit layout is drawn.",
    caption:
      "Detroit, with a pin on the riverfront around the Renaissance Center that hosts the circuit. Map illustration, not a photo of the race and not the track layout.",
    creditsLine:
      "Detroit: a map of downtown Detroit with a pin on the Renaissance Center area; no circuit layout is drawn. It is drawn from OpenStreetMap data.",
    credit: OPENSTREETMAP_CREDIT
  },
  {
    id: "markham-street-map",
    races: [
      {
        slug: "indy-at-markham-2027-indycar-2027",
        name: "Markham 2027"
      }
    ],
    wide: themed("markham-street-map", "wide", 1600, 900),
    tall: themed("markham-street-map", "tall", 960, 1200),
    alt: "Abstract map of Markham, Ontario in copper line work showing Highway 7, Highway 407, the main roads, rail lines, the Rouge River and green areas, with a single location pin on Markham Centre beside Unionville GO station. No circuit layout is drawn.",
    caption:
      "Markham, with a pin on Markham Centre, which hosts the circuit. Map illustration, not a photo of the race and not the track layout.",
    creditsLine:
      "Markham: a map of Markham with a pin on Markham Centre; no circuit layout is drawn. It is drawn from OpenStreetMap data.",
    credit: OPENSTREETMAP_CREDIT
  },
  {
    id: "sanya-haitang-map",
    races: [
      { slug: "sanya-e-prix-2027-formula-e-2027", name: "Sanya E-Prix 2027" }
    ],
    wide: themed("sanya-haitang-map", "wide", 1600, 900),
    tall: themed("sanya-haitang-map", "tall", 960, 1200),
    alt: "Abstract map of Haitang Bay in Sanya in copper line work showing the seafront road, the lagoons and rivers behind it, the expressway and high-speed railway further inland, green areas, and the sea itself as a paler wash with Wuzhizhou Island offshore, with a single location pin on the seafront that hosts the circuit. No circuit layout is drawn.",
    caption:
      "Haitang Bay in Sanya, with a pin on the seafront that hosts the circuit. Map illustration, not a photo of the race and not the track layout.",
    creditsLine:
      "Sanya: a map of Haitang Bay with a pin on the seafront that hosts the circuit; no circuit layout is drawn. It is drawn from OpenStreetMap data.",
    credit: OPENSTREETMAP_CREDIT
  },
  {
    id: "jeddah-corniche-map",
    races: [
      {
        slug: "jeddah-e-prix-2027-race-1-formula-e-2027",
        name: "Jeddah E-Prix 2027 (Race 1)"
      },
      {
        slug: "jeddah-e-prix-2027-race-2-formula-e-2027",
        name: "Jeddah E-Prix 2027 (Race 2)"
      }
    ],
    wide: themed("jeddah-corniche-map", "wide", 1600, 900),
    tall: themed("jeddah-corniche-map", "tall", 960, 1200),
    alt: "Abstract map of the Jeddah corniche in copper line work showing the corniche road, King Abdulaziz Road, the other main streets and the Red Sea coastline, with the sea as a paler wash, with a single location pin on the seafront that hosts the circuit. No circuit layout is drawn.",
    caption:
      "The Jeddah corniche, with a pin on the seafront that hosts the circuit. Map illustration, not a photo of the race and not the track layout.",
    creditsLine:
      "Jeddah: a map of the Jeddah corniche with a pin on the circuit area on the seafront; no circuit layout is drawn. It is drawn from OpenStreetMap data.",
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
