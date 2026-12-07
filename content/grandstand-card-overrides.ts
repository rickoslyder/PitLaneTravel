/**
 * Checked corrections to individual grandstand cards, applied when the page is
 * rendered. The stored rows are left as they are. Keys are the circuit slug and
 * the stand slug. Roof, screen and seating facts come from the linked pages,
 * read on December 7, 2026. Sun remarks are our own estimates.
 */

import type { SelectGrandstand } from "@/db/schema/grandstands-schema"
import type { RoofStatus, ScreenStatus } from "@/lib/grandstand-flags"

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
  sources: readonly GrandstandSource[]
}

export type PublicGrandstand = SelectGrandstand & {
  roof?: RoofStatus
  screen?: ScreenStatus
  note?: string
  sources?: readonly GrandstandSource[]
}

const SPA = "https://www.spagrandprix.com/en"
const ABU_DHABI = "https://www.abudhabigp.com/en/formula1/tickets-2026"
const F1_EXPERIENCES: GrandstandSource = {
  label: "F1 Experiences guide (screens)",
  url: "https://f1experiences.com/blog/where-to-watch-the-action-at-the-abu-dhabi-gp"
}

const ROOF_NOT_CONFIRMED = "Roof not confirmed; check the official page."

function officialPage(path: string): GrandstandSource {
  return {
    label: "Official Abu Dhabi GP ticket page",
    url: `${ABU_DHABI}/${path}`
  }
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
      sources: [officialPage("main-grandstand-4day"), F1_EXPERIENCES]
    },
    "west-grandstand-turn-6": {
      roof: "unconfirmed",
      screen: "yes",
      sunExposure: null,
      note: ROOF_NOT_CONFIRMED,
      sources: [officialPage("west-grandstand-4day"), F1_EXPERIENCES]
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
      sources: [officialPage("north-grandstand-4day"), F1_EXPERIENCES]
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
      sources: [officialPage("south-grandstand-4day"), F1_EXPERIENCES]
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
      sources: [officialPage("marina-grandstand-4day")]
    },
    "abu-dhabi-hill-general-admission": {
      roof: "no",
      screen: "yes",
      cons: [
        "Weak live sightlines — fencing and distance mean you watch mostly on screens",
        "Open-air, with no roof"
      ],
      note: "Open-air, unreserved seating on the grassy hill.",
      sources: [officialPage("abudhabi-hill-4day")]
    }
  }
}

export function grandstandCardOverride(
  circuitSlug: string,
  standSlug: string
): GrandstandCardOverride | null {
  return GRANDSTAND_CARD_OVERRIDES[circuitSlug]?.[standSlug] ?? null
}

/** The rows as the public pages show them. */
export function withGrandstandOverrides(
  circuitSlug: string,
  grandstands: readonly SelectGrandstand[]
): PublicGrandstand[] {
  return grandstands.map(stand => {
    const override = grandstandCardOverride(circuitSlug, stand.slug)
    if (!override) return stand
    const { sunExposure, pros, cons, ...flags } = override
    return {
      ...stand,
      ...flags,
      // Anything still reading the yes/no columns never over-claims.
      covered: override.roof ? override.roof === "yes" : stand.covered,
      hasBigScreen: override.screen
        ? override.screen === "yes"
        : stand.hasBigScreen,
      sunExposure: sunExposure === undefined ? stand.sunExposure : sunExposure,
      pros: pros ?? stand.pros,
      cons: cons ?? stand.cons
    }
  })
}
