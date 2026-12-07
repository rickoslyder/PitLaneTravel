import {
  formatCalendarDayRange,
  formatIsoCalendarDay,
  type CalendarDay
} from "@/lib/race-datetime"
import { withMiles } from "@/lib/format-distance"
import type { IndyCarCover, IndyCarVenue } from "@/content/indycar-venues/types"

/** Anchor ids for the IndyCar block on a circuit page. */
export const INDYCAR_SECTION_IDS = {
  block: "indycar",
  atAGlance: "indycar-at-a-glance",
  whereToWatch: "indycar-where-to-watch",
  schedule: "indycar-schedule",
  whatToBring: "indycar-what-to-bring",
  gettingThere: "indycar-getting-there",
  fanTips: "indycar-fan-tips",
  faq: "indycar-faq",
  sources: "indycar-sources"
} as const

/** Whole-block link target for a venue on its circuit page. */
export function indyCarSectionHref(
  slug: string,
  id: keyof typeof INDYCAR_SECTION_IDS = "block"
): string {
  return `/circuits/${slug}#${INDYCAR_SECTION_IDS[id]}`
}

/**
 * The shared grandstand heading names Formula 1. Inside IndyCar content it
 * names the series being shown instead. The shared label is not changed.
 */
export function seriesGrandstandsLabel(series = "IndyCar"): string {
  return `${series} grandstands`
}

function parseIsoDay(value: string): CalendarDay | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim())
  if (!match) return null
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3])
  }
}

/** "May 30, 2027". */
export function indyCarDate(value: string): string {
  return formatIsoCalendarDay(value)
}

/** "July 16–18, 2027". A bad date falls back to the text as given. */
export function indyCarWeekendLabel(start: string, end: string): string {
  const first = parseIsoDay(start)
  const last = parseIsoDay(end)
  if (first && last) return formatCalendarDayRange(first, last)
  return formatIsoCalendarDay(first ? start : end)
}

/** "May 30, 2027", or "July 17, 2027 and July 18, 2027" for a doubleheader. */
export function indyCarRaceDaysLabel(days: readonly string[]): string {
  const labels = days.map(indyCarDate)
  if (labels.length < 2) return labels.join("")
  return `${labels.slice(0, -1).join(", ")} and ${labels.at(-1)}`
}

/**
 * "5.807 km (3.5 mi)". The published kilometre figure is kept as given and the
 * shared helper adds the miles.
 */
export function indyCarDistance(km: number): string | null {
  if (!Number.isFinite(km) || km <= 0) return null
  return withMiles(`${km} km`)
}

export function indyCarCoverLabel(cover: IndyCarCover): string {
  return cover === "covered"
    ? "Covered"
    : cover === "uncovered"
      ? "Uncovered"
      : "Partly covered"
}

/** "IndyCar at Road America". */
export function indyCarBlockHeading(venue: Pick<IndyCarVenue, "name">): string {
  return `IndyCar at ${venue.name}`
}

/** True when a list holds at least one entry worth showing. */
export function hasItems<T>(
  list: readonly T[] | null | undefined
): list is readonly T[] {
  return Boolean(list && list.length > 0)
}
