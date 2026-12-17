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

export type GrandstandSource = { label: string; url: string }

export type GrandstandCardOverride = {
  roof?: RoofStatus
  screen?: ScreenStatus
  /** `null` removes a stored sun label that nothing supports. */
  sunExposure?: string | null
  priceTier?: string | null
  bestFor?: string | null
  description?: string | null
  viewsOf?: string[]
  /** Text for the View fact when no numeric view score is published. */
  viewLabel?: string
  /** Transport and fan-zone access from the official ticket page. */
  access?: string
  pros?: string[]
  cons?: string[]
  /** A plain statement shown on the card. */
  note?: string
  /** Month-first check date shown before the linked sources. */
  checkedDate?: string
  sources: readonly GrandstandSource[]
}

export type PublicGrandstand = SelectGrandstand & {
  roof?: RoofStatus
  screen?: ScreenStatus
  viewLabel?: string
  access?: string
  note?: string
  checkedDate?: string
  sources?: readonly GrandstandSource[]
}

const SPA = "https://www.spagrandprix.com/en"
const MADRING_TICKETS = "https://www.madring.com/en/tickets"
const MADRING_FEVER_2027 = "https://feverup.com/m/708013/en?thm=17690"
const MADRING_F1_STORE_2027 =
  "https://ticketing.formula1.com/tickets/en/madrid-spain/general-admission-f1-ifema"
const MADRING_CHECKED = "December 14, 2026"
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
  },
  madring: {
    "turn-10-las-carcavas-zone-e": {
      roof: "unconfirmed",
      screen: "yes",
      sunExposure: null,
      priceTier: "mid",
      viewLabel: "Not listed yet",
      bestFor:
        "Best for elevation and corner craft — the 8% climb to Las Cárcavas and its blind corner",
      access:
        "Cercanías commuter train (Line C-1 to Valdebebas), bus, taxi and ride-hailing; includes Fan Zone E access",
      description:
        "Sits on the climb to Las Cárcavas, one of the highest points on the lap, with an 8% uphill gradient leading into a blind corner. Sold in the official Silver tier (3-day pass) with a giant screen and access to Fan Zone E.",
      viewsOf: [
        "Climb to Las Cárcavas (8% uphill gradient)",
        "Blind corner at one of the circuit's highest points"
      ],
      pros: [
        "Official Silver tier grandstand with a giant screen",
        "Includes access to Fan Zone E, the largest fan zone on the circuit"
      ],
      cons: [
        "Roof cover is not listed yet on the official ticket page",
        "No official 1–5 view rating is published yet"
      ],
      note: "Official Silver tier (Zone E). Roof cover is not listed yet on the official ticket page.",
      checkedDate: MADRING_CHECKED,
      sources: [
        {
          label: "Official Madring 2027 ticket store",
          url: MADRING_FEVER_2027
        },
        { label: "Madring tickets", url: MADRING_TICKETS }
      ]
    },
    "pelouse-zone-e": {
      roof: "no",
      screen: "yes",
      sunExposure: "full",
      priceTier: "budget",
      viewLabel: "Not listed yet",
      bestFor:
        "Best for budget and roaming — unreserved open viewing with Fan Zone E access",
      access:
        "Cercanías commuter train (Line C-1 to Valdebebas), bus, taxi and ride-hailing; includes Fan Zone E access",
      description:
        "Unreserved, open-air viewing in green areas of Zone E. The lowest-priced official 3-day ticket tier, with giant screens, Fan Zone E access, and surface and visibility upgrades announced for 2027. You cannot cross between Fan Zones.",
      viewsOf: [
        "Unreserved open green viewing areas in Zone E",
        "Giant screen visible from the area"
      ],
      pros: [
        "Lowest-priced official 3-day ticket tier, with freedom to move around",
        "Giant screen and Fan Zone E access included, plus 2027 surface and visibility upgrades"
      ],
      cons: [
        "Open-air with no roof or reserved seat",
        "Fixed viewing-bank map is not listed yet; no crossing between Fan Zones"
      ],
      note: "Official Pelouse general admission (Zone E). Exact 2027 viewing-bank map is not listed yet.",
      checkedDate: MADRING_CHECKED,
      sources: [
        {
          label: "Official Madring 2027 ticket store",
          url: MADRING_FEVER_2027
        },
        { label: "Madring tickets", url: MADRING_TICKETS }
      ]
    },
    "straight-13a-zone-e": {
      roof: "no",
      screen: "yes",
      sunExposure: "full",
      priceTier: "mid",
      viewLabel: "Not listed yet",
      bestFor:
        "Best for braking-zone overtaking — heavy braking into Turn 13 before the Valdebebas S-curves",
      access:
        "Cercanías commuter train (Line C-1 to Valdebebas), bus, taxi and ride-hailing; includes Fan Zone E access",
      description:
        "Overlooks the heavy braking run-up into Turn 13, an overtaking spot just before the Valdebebas S-curves. Sold as an uncovered Silver tier grandstand (3-day pass) with a giant screen and Fan Zone E access.",
      viewsOf: [
        "Heavy braking zone into Turn 13",
        "Overtaking approach before the Valdebebas S-curves"
      ],
      pros: [
        "Prime view of a heavy-braking overtaking zone before the Valdebebas S-curves",
        "Giant screen and Fan Zone E access included"
      ],
      cons: [
        "Uncovered — open-air seating in full sun",
        "Away from the main straight and podium"
      ],
      note: "Official Silver tier (Zone E), listed as uncovered on the official Formula 1 ticket store.",
      checkedDate: MADRING_CHECKED,
      sources: [
        {
          label: "Official Madring 2027 ticket store",
          url: MADRING_FEVER_2027
        },
        { label: "Official F1 ticket store", url: MADRING_F1_STORE_2027 }
      ]
    },
    "straight-3-zone-c": {
      roof: "no",
      screen: "yes",
      sunExposure: "full",
      priceTier: "budget",
      viewLabel: "Not listed yet",
      bestFor:
        "Best for full-throttle speed on a budget — exit of Turn 3 onto the longest straight and pit exit",
      access:
        "Metro (Line 8 to Feria de Madrid or Mar de Cristal), bus, taxi and ride-hailing; includes Fan Zone C access",
      description:
        "Sits right at the exit of Turn 3 where cars accelerate onto the circuit's longest straight (over 800 m, about 0.5 miles), with views of the pit lane exit. Sold as an uncovered Bronze tier grandstand (3-day pass) with a giant screen and Fan Zone C access.",
      viewsOf: [
        "Exit of Turn 3 onto the longest straight (over 800 m, about 0.5 miles)",
        "Pit lane exit"
      ],
      pros: [
        "Lowest-priced seated tier (Bronze) with a giant screen and Metro access",
        "Watches cars launch onto the longest straight alongside the pit exit"
      ],
      cons: [
        "Uncovered — open-air seating in full sun",
        "Acceleration zone rather than a heavy-braking overtaking corner"
      ],
      note: "Official Bronze tier (Zone C), listed as uncovered on the official Formula 1 ticket store.",
      checkedDate: MADRING_CHECKED,
      sources: [
        {
          label: "Official Madring 2027 ticket store",
          url: MADRING_FEVER_2027
        },
        { label: "Official F1 ticket store", url: MADRING_F1_STORE_2027 }
      ]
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
    const {
      sunExposure,
      priceTier,
      bestFor,
      description,
      viewsOf,
      pros,
      cons,
      ...flags
    } = override
    return {
      ...stand,
      ...flags,
      // Anything still reading the yes/no columns never over-claims.
      covered: override.roof ? override.roof === "yes" : stand.covered,
      hasBigScreen: override.screen
        ? override.screen === "yes"
        : stand.hasBigScreen,
      sunExposure: sunExposure === undefined ? stand.sunExposure : sunExposure,
      priceTier: priceTier === undefined ? stand.priceTier : priceTier,
      bestFor: bestFor === undefined ? stand.bestFor : bestFor,
      description: description === undefined ? stand.description : description,
      viewsOf: viewsOf ?? stand.viewsOf,
      pros: pros ?? stand.pros,
      cons: cons ?? stand.cons
    }
  })
}
