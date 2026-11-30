import { formatRaceCalendarDate } from "@/lib/race-datetime"
import { abuDhabiGrandPrix2026FanTips } from "./abu-dhabi-grand-prix-2026"
import { lasVegasGrandPrix2026FanTips } from "./las-vegas-grand-prix-2026"
import { qatarGrandPrix2026FanTips } from "./qatar-grand-prix-2026"
import type { FanTipStatusPart, FanTipsBox } from "./types"

export function fanTipsStatusParts(
  tips: Pick<FanTipsBox, "calendarVerifiedOn" | "statusLine" | "status">
): FanTipStatusPart[] {
  if (tips.status && tips.status.length > 0) return [...tips.status]
  const verifiedOn = formatRaceCalendarDate(tips.calendarVerifiedOn)
  return [
    `On the official F1 calendar as of ${verifiedOn}. ${tips.statusLine ?? ""}`
  ]
}

export function fanTipsStatusText(
  tips: Pick<FanTipsBox, "calendarVerifiedOn" | "statusLine" | "status">
): string {
  return fanTipsStatusParts(tips)
    .map(part => (typeof part === "string" ? part : part.text))
    .join("")
}

const FAN_TIPS_BY_RACE_SLUG: Record<string, FanTipsBox> = {
  [lasVegasGrandPrix2026FanTips.raceSlug]: lasVegasGrandPrix2026FanTips,
  [qatarGrandPrix2026FanTips.raceSlug]: qatarGrandPrix2026FanTips,
  [abuDhabiGrandPrix2026FanTips.raceSlug]: abuDhabiGrandPrix2026FanTips
}

/** Evergreen tips are keyed by circuit, so every season of the race finds them. */
const FAN_TIPS_BY_CIRCUIT: Record<string, FanTipsBox> = {
  "Las Vegas Strip Circuit": lasVegasGrandPrix2026FanTips,
  "Lusail International Circuit": qatarGrandPrix2026FanTips,
  "Yas Marina Circuit": abuDhabiGrandPrix2026FanTips
}

/**
 * Season-neutral status for a race whose edition the tips were not written for.
 * The authored status names a specific year, date and round, which would be
 * wrong on another season's page.
 */
const NEUTRAL_STATUS: readonly FanTipStatusPart[] = [
  "Dates and session times for this race can change. Check ",
  { text: "formula1.com", href: "https://www.formula1.com/en/racing" },
  " before booking non-refundable travel."
]

function withNeutralStatus(tips: FanTipsBox): FanTipsBox {
  return {
    raceSlug: tips.raceSlug,
    heading: tips.heading,
    calendarVerifiedOn: tips.calendarVerifiedOn,
    leads: tips.leads,
    slots: tips.slots,
    footer: tips.footer,
    sources: tips.sources,
    officialSources: tips.officialSources,
    knowBeforeYouGo: tips.knowBeforeYouGo,
    keyFact: tips.keyFact,
    status: NEUTRAL_STATUS
  }
}

export function fanTipsForRaceSlug(
  slug: string | null | undefined
): FanTipsBox | null {
  if (!slug) return null
  return FAN_TIPS_BY_RACE_SLUG[slug] ?? null
}

/**
 * Resolves tips for a race. The circuit name finds the evergreen box; a race
 * whose slug matches the box's own slug keeps the authored season-specific
 * status, while any other season of the same circuit gets a neutral status.
 */
export function fanTipsForRace(race: {
  slug?: string | null
  season?: number | null
  circuitName?: string | null
  /** Series slug, e.g. "f1". The circuit boxes are F1 tips only. */
  seriesSlug?: string | null
}): FanTipsBox | null {
  const isF1 = !race.seriesSlug || race.seriesSlug === "f1"
  const tips =
    (isF1 && race.circuitName
      ? FAN_TIPS_BY_CIRCUIT[race.circuitName]
      : undefined) ?? (race.slug ? FAN_TIPS_BY_RACE_SLUG[race.slug] : undefined)
  if (!tips) return null
  if (race.slug && race.slug === tips.raceSlug) return tips
  return withNeutralStatus(tips)
}

export { bulletText, fanTipSlotHasContent, visibleFanTipSlots } from "./types"
export type {
  FanTipBullet,
  FanTipKnowBeforeYouGo,
  FanTipKnowGroup,
  FanTipReport,
  FanTipSlot,
  FanTipSlotId,
  FanTipSlotSource,
  FanTipSource,
  FanTipStatusPart,
  FanTipsBox
} from "./types"
