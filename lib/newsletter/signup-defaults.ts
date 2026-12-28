import { slugify } from "@/lib/series"
import {
  circuitLabelFromSlug,
  findCircuitSlugForRaceSlug,
  SERIES_CHIP_LABELS,
  type ChangeTypeTopicKey,
  type CircuitTopicKey,
  type SeriesTopicKey,
  type TopicKey
} from "./circuit-catalog"
import {
  isValidPreferenceKey,
  SERIES_SLUGS,
  type SeriesSlug
} from "./topic-keys"

export type { ChangeTypeTopicKey, CircuitTopicKey, SeriesTopicKey, TopicKey }
export { SERIES_CHIP_LABELS }

export const DEFAULT_SIGNUP_HEADING = "Get PitLane Travel race updates"

export interface SignupDefaults {
  heading: string
  preselected: TopicKey[]
}

export interface SignupDefaultsContext {
  circuitSlug?: string | null
  circuitName?: string | null
  seriesSlug?: SeriesSlug | null
}

interface TopSignupEntry {
  pathname: string
  heading: string
  preselected: readonly TopicKey[]
}

export const TOP_15_SIGNUP_DEFAULTS: readonly TopSignupEntry[] = [
  {
    pathname: "/guides/f1-tickets-after-you-buy-refunds-transfers-resale",
    heading: "Get Formula 1 updates",
    preselected: ["series:f1"]
  },
  {
    pathname: "/circuits/circuit-de-spa-francorchamps",
    heading: "Get Circuit de Spa-Francorchamps updates",
    preselected: ["circuit:circuit-de-spa-francorchamps"]
  },
  {
    pathname: "/guides/f1-which-day-to-go",
    heading: "Get Formula 1 updates",
    preselected: ["series:f1"]
  },
  {
    pathname: "/guides/f1-race-trip-cost-2027",
    heading: "Get Formula 1 ticket and price updates",
    preselected: ["series:f1", "type:on-sale", "type:hospitality-price"]
  },
  {
    pathname: "/circuits/yas-marina-circuit",
    heading: "Get Yas Marina Circuit updates",
    preselected: ["circuit:yas-marina-circuit"]
  },
  {
    pathname: "/circuits/tt-circuit-assen",
    heading: "Get TT Circuit Assen updates",
    preselected: ["circuit:tt-circuit-assen"]
  },
  {
    pathname: "/circuits/mid-ohio-sports-car-course",
    heading: "Get Mid-Ohio Sports Car Course updates",
    preselected: ["circuit:mid-ohio-sports-car-course"]
  },
  {
    pathname: "/guides/24-hours-of-le-mans-2027-first-timer-guide",
    heading: "Get 24 Hours of Le Mans updates",
    preselected: ["circuit:circuit-de-la-sarthe"]
  },
  {
    pathname: "/circuits/circuit-de-monaco",
    heading: "Get Circuit de Monaco updates",
    preselected: ["circuit:circuit-de-monaco"]
  },
  {
    pathname: "/circuits/marina-bay-street-circuit",
    heading: "Get Marina Bay Street Circuit updates",
    preselected: ["circuit:marina-bay-street-circuit"]
  },
  {
    pathname: "/circuits/istanbul-park",
    heading: "Get Istanbul Park updates",
    preselected: ["circuit:istanbul-park"]
  },
  {
    pathname: "/races/totalenergies-6-hours-of-spa-francorchamps-2027-wec-2027",
    heading: "Get Circuit de Spa-Francorchamps updates",
    preselected: ["circuit:circuit-de-spa-francorchamps"]
  },
  {
    pathname: "/circuits/phoenix-raceway",
    heading: "Get Phoenix Raceway updates",
    preselected: ["circuit:phoenix-raceway"]
  },
  {
    pathname: "/circuits/world-wide-technology-raceway-gateway",
    heading: "Get World Wide Technology Raceway (Gateway) updates",
    preselected: ["circuit:world-wide-technology-raceway-gateway"]
  },
  {
    pathname: "/circuits/sachsenring",
    heading: "Get Sachsenring updates",
    preselected: ["circuit:sachsenring"]
  }
] as const

const TOP_15_BY_PATH: ReadonlyMap<string, TopSignupEntry> = new Map(
  TOP_15_SIGNUP_DEFAULTS.map(entry => [entry.pathname, entry])
)

const GUIDE_DEFAULTS_BY_SLUG: ReadonlyMap<
  string,
  { heading: string; preselected: readonly TopicKey[] }
> = new Map([
  [
    "f1-2027-ticket-on-sale-dates",
    {
      heading: "Get Formula 1 ticket and on-sale updates",
      preselected: ["series:f1", "type:on-sale", "type:sale-ending"]
    }
  ],
  [
    "f1-hospitality-vs-grandstand-2027",
    {
      heading: "Get Formula 1 seating and hospitality updates",
      preselected: ["series:f1", "type:grandstands", "type:hospitality-price"]
    }
  ],
  [
    "where-to-stay-f1-race-weekend",
    {
      heading: "Get Formula 1 updates",
      preselected: ["series:f1"]
    }
  ],
  [
    "indycar-2027-ticket-on-sale-dates",
    {
      heading: "Get IndyCar ticket and on-sale updates",
      preselected: ["series:indycar", "type:on-sale", "type:sale-ending"]
    }
  ],
  [
    "indycar-race-trip-cost-2027",
    {
      heading: "Get IndyCar ticket and price updates",
      preselected: ["series:indycar", "type:on-sale", "type:hospitality-price"]
    }
  ],
  [
    "motogp-2027-first-timer-guide",
    {
      heading: "Get MotoGP updates",
      preselected: ["series:motogp"]
    }
  ],
  [
    "wec-2027-launch-week",
    {
      heading: "Get WEC updates",
      preselected: ["series:wec"]
    }
  ],
  [
    "2027-ticket-on-sale-dates-motogp-wec-formula-e",
    {
      heading: "Get MotoGP, WEC and Formula E ticket updates",
      preselected: [
        "series:motogp",
        "series:wec",
        "series:formula-e",
        "type:on-sale",
        "type:sale-ending"
      ]
    }
  ],
  [
    "6-hours-of-spa-2027-tickets-planner",
    {
      heading: "Get Circuit de Spa-Francorchamps updates",
      preselected: ["circuit:circuit-de-spa-francorchamps"]
    }
  ],
  [
    "abu-dhabi-grand-prix-travel-guide",
    {
      heading: "Get Yas Marina Circuit updates",
      preselected: ["circuit:yas-marina-circuit"]
    }
  ],
  [
    "azerbaijan-grand-prix-2027-tickets-travel",
    {
      heading: "Get Baku City Circuit updates",
      preselected: ["circuit:baku-city-circuit"]
    }
  ],
  [
    "honda-indy-200-mid-ohio-2027-planner",
    {
      heading: "Get Mid-Ohio Sports Car Course updates",
      preselected: ["circuit:mid-ohio-sports-car-course"]
    }
  ],
  [
    "indianapolis-500-2027-first-timer-guide",
    {
      heading: "Get Indianapolis Motor Speedway updates",
      preselected: ["circuit:indianapolis-motor-speedway"]
    }
  ],
  [
    "indycar-phoenix-2027-planner",
    {
      heading: "Get Phoenix Raceway updates",
      preselected: ["circuit:phoenix-raceway"]
    }
  ],
  [
    "kansas-speedway-2027-indycar-nascar-weekend-guide",
    {
      heading: "Get Kansas Speedway updates",
      preselected: ["circuit:kansas-speedway"]
    }
  ],
  [
    "long-beach-grand-prix-2027-tickets-travel-guide",
    {
      heading: "Get Streets of Long Beach updates",
      preselected: ["circuit:streets-of-long-beach"]
    }
  ],
  [
    "barber-indycar-2027-tickets-travel-planner",
    {
      heading: "Get Barber Motorsports Park updates",
      preselected: ["circuit:barber-motorsports-park"]
    }
  ],
  [
    "detroit-grand-prix-2027-tickets-travel-guide",
    {
      heading: "Get Streets of Detroit updates",
      preselected: ["circuit:streets-of-detroit"]
    }
  ],
  [
    "monaco-grand-prix-2027-tickets-travel-guide",
    {
      heading: "Get Circuit de Monaco updates",
      preselected: ["circuit:circuit-de-monaco"]
    }
  ],
  [
    "motogp-sachsenring-2027-tickets-travel-guide",
    {
      heading: "Get Sachsenring updates",
      preselected: ["circuit:sachsenring"]
    }
  ],
  [
    "british-motogp-silverstone-2027-tickets-travel-guide",
    {
      heading: "Get Silverstone Circuit updates",
      preselected: ["circuit:silverstone-circuit"]
    }
  ],
  [
    "two-races-one-trip-2027",
    {
      heading: DEFAULT_SIGNUP_HEADING,
      preselected: []
    }
  ],
  [
    "which-race-first-2027",
    {
      heading: DEFAULT_SIGNUP_HEADING,
      preselected: []
    }
  ]
])

const CIRCUIT_HUB_SEGMENTS = new Set(["grandstands"])
const RACE_HUB_SEGMENTS = new Set(["map", "compare"])
const SERIES_SLUG_SET: ReadonlySet<string> = new Set(SERIES_SLUGS)
const VALID_SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/

const SERIES_PATTERNS: ReadonlyArray<{ slug: SeriesSlug; pattern: RegExp }> = [
  { slug: "f1", pattern: /(?:^|-)(?:f1|formula-1)(?:-|$)/ },
  { slug: "motogp", pattern: /(?:^|-)motogp(?:-|$)/ },
  { slug: "formula-e", pattern: /(?:^|-)formula-e(?:-|$)/ },
  { slug: "indycar", pattern: /(?:^|-)indycar(?:-|$)/ },
  { slug: "wec", pattern: /(?:^|-)wec(?:-|$)/ },
  { slug: "nascar", pattern: /(?:^|-)nascar(?:-|$)/ }
]

function normalizePathname(raw: string): string {
  const withoutHash = raw.split("#", 1)[0] ?? ""
  const withoutQuery = withoutHash.split("?", 1)[0] ?? ""
  let pathname = withoutQuery.trim()
  if (!pathname) return "/"

  if (/^https?:\/\//i.test(pathname)) {
    try {
      pathname = new URL(pathname).pathname
    } catch {
      return "/"
    }
  }

  if (!pathname.startsWith("/")) {
    pathname = `/${pathname}`
  }

  pathname = pathname.replace(/\/{2,}/g, "/")
  if (pathname.length > 1 && pathname.endsWith("/")) {
    pathname = pathname.slice(0, -1)
  }

  return pathname.toLowerCase()
}

function joinSeriesNames(slugs: readonly SeriesSlug[]): string {
  const names = slugs.map(slug => SERIES_CHIP_LABELS[slug])
  if (names.length <= 1) return names[0] ?? ""
  if (names.length === 2) return `${names[0]} and ${names[1]}`
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`
}

function circuitDefaults(
  rawCircuitSlug: string,
  circuitName?: string | null
): SignupDefaults | null {
  const normalizedSlug = rawCircuitSlug.trim().toLowerCase()
  const key = `circuit:${normalizedSlug}`
  if (!VALID_SLUG_RE.test(normalizedSlug) || !isValidPreferenceKey(key)) {
    return null
  }
  const label = circuitName?.trim() || circuitLabelFromSlug(normalizedSlug)
  return {
    heading: `Get ${label} updates`,
    preselected: [key as CircuitTopicKey]
  }
}

function seriesDefaults(seriesSlug: SeriesSlug): SignupDefaults {
  return {
    heading: `Get ${SERIES_CHIP_LABELS[seriesSlug]} updates`,
    preselected: [`series:${seriesSlug}`]
  }
}

function resolveContextCircuitSlug(
  context?: SignupDefaultsContext
): string | null {
  if (context?.circuitSlug?.trim()) {
    return context.circuitSlug.trim().toLowerCase()
  }
  if (context?.circuitName?.trim()) {
    const derived = slugify(context.circuitName.trim())
    return derived || null
  }
  return null
}

function inferSeriesFromRaceSlug(raceSlug: string): SeriesSlug | null {
  for (const slug of SERIES_SLUGS) {
    if (new RegExp(`-${slug}-20\\d{2}$`).test(raceSlug)) {
      return slug
    }
  }
  return null
}

function resolveGuideDefaults(
  guideSlug: string,
  context?: SignupDefaultsContext
): SignupDefaults {
  const explicit = GUIDE_DEFAULTS_BY_SLUG.get(guideSlug)
  if (explicit) {
    return {
      heading: explicit.heading,
      preselected: [...explicit.preselected]
    }
  }

  const contextCircuit = resolveContextCircuitSlug(context)
  if (contextCircuit) {
    const matched = circuitDefaults(contextCircuit, context?.circuitName)
    if (matched) return matched
  }

  const matchedSeries = SERIES_PATTERNS.filter(item =>
    item.pattern.test(guideSlug)
  ).map(item => item.slug)

  if (matchedSeries.length === 0 && context?.seriesSlug) {
    matchedSeries.push(context.seriesSlug)
  }

  if (matchedSeries.length === 0) {
    return { heading: DEFAULT_SIGNUP_HEADING, preselected: [] }
  }

  const seriesKeys: TopicKey[] = matchedSeries.map(
    slug => `series:${slug}` as SeriesTopicKey
  )
  const label = joinSeriesNames(matchedSeries)

  const isPriceOrCostGuide = /(?:^|-)(?:cost|price|prices|budget)(?:-|$)/.test(
    guideSlug
  )
  const isOnSaleGuide = /(?:^|-)(?:on-sale|tickets)(?:-|$)/.test(guideSlug)
  const isHospitalityGuide = /(?:^|-)hospitality(?:-|$)/.test(guideSlug)
  const isGrandstandGuide = /(?:^|-)grandstands?(?:-|$)/.test(guideSlug)

  if (isPriceOrCostGuide) {
    return {
      heading: `Get ${label} ticket and price updates`,
      preselected: [...seriesKeys, "type:on-sale", "type:hospitality-price"]
    }
  }

  if (isHospitalityGuide && isGrandstandGuide) {
    return {
      heading: `Get ${label} seating and hospitality updates`,
      preselected: [...seriesKeys, "type:grandstands", "type:hospitality-price"]
    }
  }

  if (isOnSaleGuide) {
    return {
      heading: `Get ${label} ticket and on-sale updates`,
      preselected: [...seriesKeys, "type:on-sale", "type:sale-ending"]
    }
  }

  if (isHospitalityGuide) {
    return {
      heading: `Get ${label} hospitality updates`,
      preselected: [...seriesKeys, "type:hospitality-price"]
    }
  }

  if (isGrandstandGuide) {
    return {
      heading: `Get ${label} grandstand updates`,
      preselected: [...seriesKeys, "type:grandstands"]
    }
  }

  return {
    heading: `Get ${label} updates`,
    preselected: seriesKeys
  }
}

export function getSignupDefaultsForPath(
  pathname: string,
  context?: SignupDefaultsContext
): SignupDefaults {
  const normalized = normalizePathname(pathname)

  const topEntry = TOP_15_BY_PATH.get(normalized)
  if (topEntry) {
    return {
      heading: topEntry.heading,
      preselected: [...topEntry.preselected]
    }
  }

  const segments = normalized.split("/").filter(Boolean)
  const [section, slug, subpage] = segments

  if (section === "circuits" && slug && !CIRCUIT_HUB_SEGMENTS.has(slug)) {
    if (!subpage || subpage === "grandstands") {
      const matched = circuitDefaults(slug, context?.circuitName)
      if (matched) return matched
    }
  }

  if (section === "races" && slug && !RACE_HUB_SEGMENTS.has(slug)) {
    if (!subpage || subpage === "history") {
      const mappedCircuitSlug =
        resolveContextCircuitSlug(context) ?? findCircuitSlugForRaceSlug(slug)
      if (mappedCircuitSlug) {
        const matched = circuitDefaults(mappedCircuitSlug, context?.circuitName)
        if (matched) return matched
      }

      const fallbackSeries =
        context?.seriesSlug ?? inferSeriesFromRaceSlug(slug)
      if (fallbackSeries) {
        return seriesDefaults(fallbackSeries)
      }
    }
  }

  if (section === "series" && slug && SERIES_SLUG_SET.has(slug)) {
    return seriesDefaults(slug as SeriesSlug)
  }

  if (section === "guides" && slug) {
    const parentTopEntry = TOP_15_BY_PATH.get(`/guides/${slug}`)
    if (parentTopEntry) {
      return {
        heading: parentTopEntry.heading,
        preselected: [...parentTopEntry.preselected]
      }
    }
    return resolveGuideDefaults(slug, context)
  }

  return {
    heading: DEFAULT_SIGNUP_HEADING,
    preselected: []
  }
}
