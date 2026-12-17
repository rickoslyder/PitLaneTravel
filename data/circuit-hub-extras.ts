/**
 * Checked additions to individual circuit hubs: official track figures, a
 * licensed track map and short seating notes. Each block names its source.
 */

import { formatDistanceKm } from "@/lib/format-distance"

export interface CircuitHubSeatingCard {
  name: string
  text: string
}

export interface CircuitHubOfficialSeating {
  intro: string
  cards: readonly CircuitHubSeatingCard[]
  notes: readonly string[]
  sellerName: string
  sellerUrl: string
}

export interface CircuitHubExtras {
  /** Circuit slug of a drawing in data/track-maps.ts. */
  trackMapSlug: string
  facts: readonly { term: string; text: string }[]
  seating?: CircuitHubOfficialSeating
  sources: readonly string[]
}

const ASSEN_STORE = "https://tickets.motogp.com/en/21141-netherlands/"
const LE_MANS_WEC = "https://www.fiawec.com/en/race/24-hours-of-le-mans-2026"

const EXTRAS: Record<string, CircuitHubExtras> = {
  "circuit-de-la-sarthe": {
    trackMapSlug: "circuit-de-la-sarthe",
    facts: [{ term: "Lap length", text: formatDistanceKm(13.626)! }],
    sources: [LE_MANS_WEC]
  },
  "tt-circuit-assen": {
    trackMapSlug: "tt-circuit-assen",
    facts: [
      { term: "Lap length", text: formatDistanceKm(4.542)! },
      { term: "Corners", text: "18 (12 right, 6 left)" },
      {
        term: "2027 Dutch TT weekend",
        text: "June 25–27, 2027, on the official MotoGP calendar (checked December 7, 2026)"
      }
    ],
    seating: {
      intro:
        "Grandstands and general admission as listed by the official MotoGP ticket store for the 2027 Dutch TT, checked December 7, 2026.",
      cards: [
        {
          name: "Hoofd (Main) Grandstand",
          text: "The only covered grandstand, facing the main straight, grid, start and flag. Numbered seats and a giant screen."
        },
        {
          name: "Geert Timmer Grandstand",
          text: "Raised view of the S-bend just before the main straight. Numbered seats and a giant screen."
        },
        {
          name: "Haarbocht Grandstand",
          text: "At the braking zone into Turn 1, renovated with more legroom. Numbered seats and a giant screen."
        },
        {
          name: "Strubben Grandstand",
          text: "Raised view around Turns 1 and 2, from the braking zone through towards Turn 5. Numbered seats and a giant screen."
        },
        {
          name: "TT World Grandstand",
          text: "Next to Strubben, between Turns 2 and 3, with views through to the exit of Turn 5. Numbered seats and a giant screen."
        },
        {
          name: "Ossebroeken Grandstand",
          text: "The fast section from Turn 1 to Turn 3 and the tighter run to the Turn 5 hairpin. Numbered seats and a giant screen."
        },
        {
          name: "Stekkenwal Grandstand",
          text: "The entry to Stekkenwal, from Ruskenhoek through to De Bult. Numbered seats and a giant screen."
        },
        {
          name: "De Bult Grandstand",
          text: "The exit of Stekkenwal and the run up to De Bult. Numbered seats and a giant screen."
        },
        {
          name: "Winterdijk Grandstand",
          text: "Just after Ramshoek, at the end of the Meeuwenmeer section, and recently renovated. Numbered seats and a giant screen."
        },
        {
          name: "General admission",
          text: "Free seating on raised grass banks. The store recommends the fast stretch from Stekkenwal to De Bult."
        }
      ],
      notes: [
        "With a 3-day grandstand ticket, you can move between seats on Friday and Saturday. On Sunday your seat is reserved in the stand you chose.",
        "Children up to 15 have free access to all grandstands on Friday and Saturday."
      ],
      sellerName: "Official MotoGP ticket store",
      sellerUrl: ASSEN_STORE
    },
    sources: [
      "https://resources.motogp.com/files/results/2026/NED/CircuitInformation.pdf",
      "https://www.motogp.com/en/calendar/2027",
      ASSEN_STORE
    ]
  }
}

export function circuitHubExtras(slug: string): CircuitHubExtras | null {
  return EXTRAS[slug] ?? null
}
