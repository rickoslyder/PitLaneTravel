/**
 * Which series each guide is about, and the venue photograph its card shows.
 *
 * A guide about one venue gets that venue's credited photograph. A guide
 * about a whole series, or about several, has no single venue to show, so its
 * card carries a plain ink rule instead of a borrowed picture. A guide that
 * is not listed here still appears on the guides page under "More guides".
 */

export type GuideSeries =
  | "f1"
  | "indycar"
  | "motogp"
  | "wec"
  | "formula-e"
  | "multi"

export type GuideHubEntry = {
  series: GuideSeries
  /** The venue the whole guide is about. */
  circuitSlug?: string
}

export const GUIDE_HUB: Readonly<Record<string, GuideHubEntry>> = {
  "abu-dhabi-grand-prix-travel-guide": {
    series: "f1",
    circuitSlug: "yas-marina-circuit"
  },
  "azerbaijan-grand-prix-2027-tickets-travel": {
    series: "f1",
    circuitSlug: "baku-city-circuit"
  },
  "f1-2027-ticket-on-sale-dates": { series: "f1" },
  "f1-hospitality-vs-grandstand-2027": { series: "f1" },
  "f1-race-trip-cost-2027": { series: "f1" },
  "f1-tickets-after-you-buy-refunds-transfers-resale": { series: "f1" },
  "f1-which-day-to-go": { series: "f1" },
  "where-to-stay-f1-race-weekend": { series: "f1" },
  "honda-indy-200-mid-ohio-2027-planner": {
    series: "indycar",
    circuitSlug: "mid-ohio-sports-car-course"
  },
  "indianapolis-500-2027-first-timer-guide": {
    series: "indycar",
    circuitSlug: "indianapolis-motor-speedway"
  },
  "indycar-2027-ticket-on-sale-dates": { series: "indycar" },
  "indycar-phoenix-2027-planner": {
    series: "indycar",
    circuitSlug: "phoenix-raceway"
  },
  "kansas-speedway-2027-indycar-nascar-weekend-guide": {
    series: "multi",
    circuitSlug: "kansas-speedway"
  },
  "long-beach-grand-prix-2027-tickets-travel-guide": {
    series: "indycar",
    circuitSlug: "streets-of-long-beach"
  },
  "barber-indycar-2027-tickets-travel-planner": {
    series: "indycar",
    circuitSlug: "barber-motorsports-park"
  },
  "detroit-grand-prix-2027-tickets-travel-guide": {
    series: "indycar",
    circuitSlug: "streets-of-detroit"
  },
  "indycar-race-trip-cost-2027": { series: "indycar" },
  "monaco-grand-prix-2027-tickets-travel-guide": {
    series: "f1",
    circuitSlug: "circuit-de-monaco"
  },
  "motogp-2027-first-timer-guide": { series: "motogp" },
  "motogp-sachsenring-2027-tickets-travel-guide": {
    series: "motogp",
    circuitSlug: "sachsenring"
  },
  "british-motogp-silverstone-2027-tickets-travel-guide": {
    series: "motogp",
    circuitSlug: "silverstone-circuit"
  },
  "24-hours-of-le-mans-2027-first-timer-guide": {
    series: "wec",
    circuitSlug: "circuit-de-la-sarthe"
  },
  "6-hours-of-spa-2027-tickets-planner": {
    series: "wec",
    circuitSlug: "circuit-de-spa-francorchamps"
  },
  "wec-2027-launch-week": { series: "wec" },
  "2027-ticket-on-sale-dates-motogp-wec-formula-e": { series: "multi" },
  "two-races-one-trip-2027": { series: "multi" },
  "which-race-first-2027": { series: "multi" }
}

export const GUIDE_SERIES_LABEL: Readonly<Record<GuideSeries, string>> = {
  f1: "Formula 1",
  indycar: "IndyCar",
  motogp: "MotoGP",
  wec: "World Endurance Championship",
  "formula-e": "Formula E",
  multi: "More than one series"
}

export const GUIDE_SERIES_ORDER: readonly GuideSeries[] = [
  "f1",
  "indycar",
  "motogp",
  "wec",
  "formula-e",
  "multi"
]

export function guideHubEntry(slug: string): GuideHubEntry | null {
  return GUIDE_HUB[slug] ?? null
}
