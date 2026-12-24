/**
 * The race page is one guided, scrolling page. These are its sections, in
 * reading order, and the links older pages and shares still use.
 */

export const RACE_GUIDE_SECTION_IDS = [
  "glance",
  "experience",
  "tickets",
  "seats",
  "weekend",
  "travel",
  "essentials",
  "tips"
] as const

export type RaceGuideSectionId = (typeof RACE_GUIDE_SECTION_IDS)[number]

export type RaceGuideNavItem = {
  id: string
  label: string
  /** Sections that have no chip of their own and are reached through this one. */
  also?: readonly string[]
}

/** The most chips the jump nav may show: past this the row clips on a phone. */
export const MAX_GUIDE_NAV_CHIPS = 7

/** The jump-nav label of each section. The chip row scrolls sideways when it is wider than the screen. */
export const RACE_GUIDE_LABELS: Record<RaceGuideSectionId, string> = {
  glance: "At a glance",
  experience: "What it's like",
  tickets: "Tickets",
  seats: "Seats",
  weekend: "Weekend",
  travel: "Travel",
  essentials: "Essentials",
  tips: "Tips"
}

/** The section heading eyebrow of each section. */
export const RACE_GUIDE_EYEBROWS: Record<RaceGuideSectionId, string> = {
  glance: "At a glance",
  experience: "What it's like",
  tickets: "Tickets",
  seats: "Seats and circuit",
  weekend: "Race weekend",
  travel: "Travel",
  essentials: "Pack and plan",
  tips: "Tips and FAQ"
}

/** Old `?tab=` values and where each now lives on the page. */
export const LEGACY_TAB_TARGETS: Record<string, RaceGuideSectionId> = {
  info: "glance",
  information: "glance",
  tickets: "tickets",
  travel: "travel",
  schedule: "weekend",
  reviews: "tips",
  itinerary: "travel"
}

/** Old and short anchors, and the merged section each one now points at. */
export const RACE_GUIDE_ALIASES: Record<string, RaceGuideSectionId> = {
  overview: "glance",
  about: "glance",
  "what-its-like": "experience",
  "getting-there": "travel",
  stay: "travel",
  "where-to-stay": "travel",
  "getting-around": "travel",
  circuit: "seats",
  "where-to-sit": "seats",
  "fan-tips": "tips",
  faq: "tips",
  pack: "essentials",
  "packing-list": "essentials"
}

/**
 * When the target is not on this page (a lean race has no seats section), the
 * nearest section that is takes the visitor instead of leaving them at the top.
 */
const FALLBACKS: Partial<Record<RaceGuideSectionId, RaceGuideSectionId[]>> = {
  experience: ["glance"],
  seats: ["tickets", "glance"],
  weekend: ["travel", "tickets"],
  essentials: ["travel", "weekend"],
  tips: ["travel", "tickets"],
  glance: ["tickets"]
}

function isSectionId(value: string): value is RaceGuideSectionId {
  return (RACE_GUIDE_SECTION_IDS as readonly string[]).includes(value)
}

/** One query or hash value as a section id, whatever it was called. */
export function canonicalGuideId(
  value: string | null | undefined
): RaceGuideSectionId | null {
  const key = value?.trim().replace(/^#/, "").toLowerCase()
  if (!key) return null
  if (isSectionId(key)) return key
  return RACE_GUIDE_ALIASES[key] ?? LEGACY_TAB_TARGETS[key] ?? null
}

/**
 * The section a link points at, or null for none.
 * A hash wins over `?tab=`: it is what the visitor last clicked.
 */
export function resolveGuideTarget(input: {
  tab?: string | null
  hash?: string | null
  available: readonly string[]
}): RaceGuideSectionId | null {
  const wanted =
    canonicalGuideId(input.hash) ??
    (input.tab ? (LEGACY_TAB_TARGETS[input.tab.toLowerCase()] ?? null) : null)
  if (!wanted) return null
  if (input.available.includes(wanted)) return wanted
  for (const fallback of FALLBACKS[wanted] ?? []) {
    if (input.available.includes(fallback)) return fallback
  }
  return null
}

/**
 * The chips for the sections that render, in page order, never more than
 * `MAX_GUIDE_NAV_CHIPS`. When every section renders, Essentials has no chip of
 * its own: it sits straight after Travel, so the Travel chip stays marked while
 * it is read and the `#essentials` link still lands on it (see `also`).
 */
export function guideNavItems(
  rendered: readonly RaceGuideSectionId[]
): RaceGuideNavItem[] {
  const items: RaceGuideNavItem[] = RACE_GUIDE_SECTION_IDS.filter(id =>
    rendered.includes(id)
  ).map(id => ({ id, label: RACE_GUIDE_LABELS[id] }))
  if (items.length <= MAX_GUIDE_NAV_CHIPS) return items
  const folded = items.filter(item => item.id !== "essentials")
  const travel = folded.find(item => item.id === "travel")
  if (!travel || folded.length === items.length) return folded
  return folded.map(item =>
    item === travel ? { ...item, also: ["essentials"] } : item
  )
}
