/**
 * Checked corrections to individual grandstand cards, applied when the page is
 * rendered. The stored rows are left as they are. Keys are the circuit slug and
 * the stand slug. Roof, screen and seating facts come from the linked pages,
 * read on December 7, 2026. Sun remarks are our own estimates.
 */

import {
  ABU_DHABI_F1_EXPERIENCES,
  ABU_DHABI_HILL_PAGE_DEC_2,
  ABU_DHABI_LISTING_NOV_25,
  ABU_DHABI_LISTING_OCT_29,
  type StandSource
} from "@/data/abu-dhabi-stand-sources"
import type { SelectGrandstand } from "@/db/schema/grandstands-schema"
import type { RoofStatus, ScreenStatus } from "@/lib/grandstand-flags"
import {
  officialStandFacts,
  type OfficialStandFacts
} from "@/lib/grandstand-official-facts"

export type GrandstandSource = { label: string; url: string }

export type GrandstandCardOverride = {
  roof?: RoofStatus
  screen?: ScreenStatus
  /** `null` removes a stored sun label that nothing supports. */
  sunExposure?: string | null
  pros?: string[]
  cons?: string[]
  /** A plain statement shown on the card. */
  note?: string
  /** Corrected stand prose rendered instead of the stored row. */
  description?: string
  viewsOf?: string[]
  sources: readonly GrandstandSource[]
}

export type PublicGrandstand = SelectGrandstand & {
  roof?: RoofStatus
  screen?: ScreenStatus
  note?: string
  sources?: readonly GrandstandSource[]
  /**
   * What the circuit's own seating and ticket pages say about this stand.
   * Present for every stand at a circuit whose official pages were read, even
   * when a given fact was not stated there.
   */
  official?: OfficialStandFacts
}

const SPA = "https://www.spagrandprix.com/en"
const ROOF_NOT_CONFIRMED = "Roof not confirmed; check the official page."

function cited(...sources: StandSource[]): GrandstandSource[] {
  return sources.map(source => ({ label: source.name, url: source.url }))
}

export const GRANDSTAND_CARD_OVERRIDES: Record<
  string,
  Record<string, GrandstandCardOverride>
> = {
  "circuit-de-spa-francorchamps": {
    "gold-8-la-source-turn-1": {
      roof: "yes",
      screen: "yes",
      sources: [
        { label: "Official Gold 8 page", url: `${SPA}/gold-8-source-start` },
        { label: "Official ticket map", url: `${SPA}/ticketing/ticket/map` }
      ]
    },
    "silver-3-pouhon": {
      roof: "yes",
      screen: "yes",
      cons: ["Away from the pits and the start/finish line"],
      sources: [{ label: "Official Silver 3 page", url: `${SPA}/silver-3` }]
    },
    "combes-1-4": {
      roof: "partly",
      screen: "yes",
      cons: [
        "The roof depends on which Combes stand you book",
        "Further from the pit complex"
      ],
      note: "Of the four Combes stands, 3 is covered, 2 is partly covered, 1 and 4 state no roof.",
      sources: [1, 2, 3, 4].map(number => ({
        label: `Official Combes ${number} page`,
        url: `${SPA}/combes-grandstands-${number}`
      }))
    }
  },
  "lusail-international-circuit": {
    "t16-grandstand-turn-16": {
      description:
        "At the final corner before the main straight, it shows the heavy braking as cars decelerate from high speed into Turn 16 and then fire onto the 0.6-mile (1 km) straight — the second-best action corner after Turn 1.",
      viewsOf: [
        "Turn 16 (the final corner)",
        "The final heavy braking zone",
        "Exit onto the 0.6-mile (1 km) main straight"
      ],
      sources: []
    }
  },
  "shanghai-international-circuit": {
    "grandstand-h-end-of-the-back-straight-turn-14-hairpin": {
      description:
        "Positioned at the business end of the 0.7-mile (1.1 km) back straight where cars brake hard for the Turn 14 hairpin, this is the prime overtaking theatre and the page's smartest spend for a racing fan.",
      viewsOf: [
        "The 0.7-mile (1.1 km) back straight and slipstreaming approach",
        "Turn 14 hairpin braking zone and apex",
        "DRS-2 zone",
        "Final corners from the upper rows"
      ],
      sources: []
    }
  },
  "yas-marina-circuit": {
    "main-grandstand-start-finish-pits-podium": {
      roof: "unconfirmed",
      screen: "yes",
      sunExposure: null,
      cons: [
        "Most limited racing view — you watch the rest on screens",
        "South-facing, so we estimate it gets the most sun; premium price"
      ],
      note: ROOF_NOT_CONFIRMED,
      sources: cited(ABU_DHABI_LISTING_NOV_25, ABU_DHABI_F1_EXPERIENCES)
    },
    "west-grandstand-turn-6": {
      roof: "unconfirmed",
      screen: "yes",
      sunExposure: null,
      note: ROOF_NOT_CONFIRMED,
      viewsOf: [
        "Turn 6 braking zone",
        "The 0.7-mile (1.15 km) back straight (DRS zone 1)",
        "Turns 15-16 across the infield",
        "Start/finish straight action from Sections 6-8"
      ],
      sources: cited(ABU_DHABI_LISTING_NOV_25, ABU_DHABI_F1_EXPERIENCES)
    },
    "north-grandstand-turn-5-hairpin": {
      roof: "unconfirmed",
      screen: "yes",
      sunExposure: null,
      cons: [
        "Large runoff leaves cars a little distant",
        "We estimate some entry-facing seats catch late sun"
      ],
      note: ROOF_NOT_CONFIRMED,
      sources: cited(ABU_DHABI_LISTING_NOV_25, ABU_DHABI_F1_EXPERIENCES)
    },
    "south-grandstand-turn-9": {
      roof: "unconfirmed",
      screen: "yes",
      sunExposure: null,
      pros: [
        "High-speed cornering with visible sparks",
        "North-east facing, so we estimate little sun glare in an evening race",
        "Sections 5-8 Level 4 give the best sightlines and screen view"
      ],
      note: ROOF_NOT_CONFIRMED,
      sources: cited(ABU_DHABI_LISTING_OCT_29, ABU_DHABI_F1_EXPERIENCES)
    },
    "marina-grandstand-turns-8-9-marina-section": {
      roof: "unconfirmed",
      screen: "unconfirmed",
      sunExposure: null,
      pros: [
        "Cheap, comfortable and the prettiest backdrop for postcard photos",
        "North-east facing, so we estimate the sun is behind you"
      ],
      note: ROOF_NOT_CONFIRMED,
      sources: cited(ABU_DHABI_LISTING_OCT_29)
    },
    "abu-dhabi-hill-general-admission": {
      roof: "no",
      screen: "yes",
      cons: [
        "Weak live sightlines — fencing and distance mean you watch mostly on screens",
        "Open-air seating only"
      ],
      note: "Open-air, non-reserved seating on the grassy hill, with giant screens for enhanced viewing.",
      sources: cited(ABU_DHABI_HILL_PAGE_DEC_2)
    }
  }
}

export function grandstandCardOverride(
  circuitSlug: string,
  standSlug: string
): GrandstandCardOverride | null {
  return GRANDSTAND_CARD_OVERRIDES[circuitSlug]?.[standSlug] ?? null
}

const OFFICIAL_ROOF: Record<
  NonNullable<OfficialStandFacts["cover"]>["value"],
  RoofStatus
> = { covered: "yes", partly: "partly", uncovered: "no" }

/**
 * Roof and screen as the official pages state them. A fact those pages leave
 * out reads "not confirmed" rather than the stored guess.
 */
function officialFlags(official: OfficialStandFacts): {
  roof: RoofStatus
  screen: ScreenStatus
} {
  return {
    roof: official.cover ? OFFICIAL_ROOF[official.cover.value] : "unconfirmed",
    screen: official.screen ? official.screen.value : "unconfirmed"
  }
}

/** The rows as the public pages show them. */
export function withGrandstandOverrides(
  circuitSlug: string,
  grandstands: readonly SelectGrandstand[]
): PublicGrandstand[] {
  return grandstands.map(stand => {
    const name = stand.name.replaceAll(" & ", " and ")
    const override = grandstandCardOverride(circuitSlug, stand.slug)
    const official = officialStandFacts(circuitSlug, stand.slug)
    if (!override && !official) {
      return name === stand.name ? stand : { ...stand, name }
    }

    const empty: GrandstandCardOverride = { sources: [] }
    const { sunExposure, pros, cons, description, viewsOf, ...flags } =
      override ?? empty
    const derived = official ? officialFlags(official) : null
    const roof = override?.roof ?? derived?.roof
    const screen = override?.screen ?? derived?.screen
    return {
      ...stand,
      name,
      ...(override ? flags : {}),
      ...(roof ? { roof } : {}),
      ...(screen ? { screen } : {}),
      ...(official ? { official } : {}),
      // Anything still reading the yes/no columns never over-claims.
      covered: roof ? roof === "yes" : stand.covered,
      hasBigScreen: screen ? screen === "yes" : stand.hasBigScreen,
      sunExposure: sunExposure === undefined ? stand.sunExposure : sunExposure,
      pros: pros ?? stand.pros,
      cons: cons ?? stand.cons,
      description: description ?? stand.description,
      viewsOf: viewsOf ?? stand.viewsOf
    }
  })
}
