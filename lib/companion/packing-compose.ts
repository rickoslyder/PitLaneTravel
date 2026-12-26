import type { Source } from "@/lib/companion/provenance"
import type {
  CircuitClimate,
  CircuitNote,
  Country,
  PackingList,
  RaceCalendarEntry,
  UniversalPackingList
} from "@/lib/companion/schemas"
import { joinWithAnd } from "@/lib/companion/format"

/**
 * Builds one race's packing list from three layers:
 *   universal base list + climate rules for the race month + circuit notes
 *   and the organiser's bag policy.
 * Pure functions: the data files and the read helpers both call them, so the
 * stored lists and a fresh composition cannot disagree.
 */

type PackingItem = PackingList["items"][number]
type MonthClimate = CircuitClimate["months"][number]

/** Races starting within this window of `PACKING_WINDOW_START` get a reviewed list. */
export const PACKING_WINDOW_START = "2026-12-24"
export const PACKING_WINDOW_END = "2027-06-24"

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
] as const

export function monthName(month: number): string {
  return MONTH_NAMES[month - 1] ?? `Month ${month}`
}

/** Month of the race day, which is the last day of the weekend. */
export function raceMonth(race: Pick<RaceCalendarEntry, "end">): number {
  return Number(race.end.slice(5, 7))
}

/** True when the race weekend overlaps the six months from the verification date. */
export function isInReviewWindow(
  race: Pick<RaceCalendarEntry, "start" | "end">
): boolean {
  return race.end >= PACKING_WINDOW_START && race.start <= PACKING_WINDOW_END
}

const num = (value: number) =>
  Number.isInteger(value) ? String(value) : value.toFixed(1)

function normalsLabel(climate: CircuitClimate): string {
  const period = climate.reference_period.replace("-", "–")
  return climate.basis === "station_normals"
    ? `${climate.station.name} station, ${period}`
    : `modelled grid cell, ${period}`
}

const cm = (value: number) => num(value)
const inches = (value: number) => String(Math.round(value / 2.54))

function bagLimitText(
  limit: NonNullable<CircuitNote["bag_policy"]>["size_limit"]
): string | null {
  if (limit.status !== "limit") return null
  const dims = [limit.max_length_cm, limit.max_width_cm, limit.max_height_cm]
  return `${dims.map(cm).join(" × ")} cm (${dims.map(inches).join(" × ")} inches)`
}

function climateItems(
  month: MonthClimate,
  climate: CircuitClimate,
  prohibited: string[]
): PackingItem[] {
  const items: PackingItem[] = []
  const label = `${monthName(month.month)} normals, ${normalsLabel(climate)}`
  const add = (
    category: PackingItem["category"],
    name: string,
    reason: string
  ) =>
    items.push({ category, name, reason, origin: "climate", basis: "sourced" })
  const bans = (pattern: RegExp) => prohibited.some(item => pattern.test(item))

  const rain1 = `${num(month.rain_days_1mm)} days a month with 1 mm of rain or more`
  if (month.rain_days_1mm >= 8) {
    add(
      "weather",
      "Waterproof jacket",
      `${monthName(month.month)} averages ${rain1} (${label}).${
        bans(/umbrella|parasol/i)
          ? " The organiser bans umbrellas, so a hooded jacket does the job."
          : ""
      }`
    )
  } else if (month.rain_days_1mm >= 4) {
    add(
      "weather",
      "Packable rain jacket or poncho",
      `${monthName(month.month)} averages ${rain1} (${label}).`
    )
  }
  if (month.rain_days_10mm >= 3) {
    add(
      "weather",
      "Waterproof trousers or a poncho",
      `${monthName(month.month)} averages ${num(month.rain_days_10mm)} days with 10 mm of rain or more, enough to soak through a seat (${label}).`
    )
  }

  const temps = `a daily high of ${num(month.mean_max_c)} °C and a low of ${num(month.mean_min_c)} °C`
  if (month.mean_max_c >= 30) {
    add(
      "clothing",
      "Light, breathable clothing",
      `${monthName(month.month)} averages ${temps} (${label}).`
    )
  }
  if (month.mean_max_c >= 24) {
    add(
      "weather",
      "Sun hat or cap",
      `${monthName(month.month)} averages a daily high of ${num(month.mean_max_c)} °C (${label}).${
        bans(/parasol|tent|canopy|gazebo/i)
          ? " The organiser bans parasols or tents, so there is little portable shade."
          : ""
      }`
    )
  }
  if (month.mean_max_c <= 8) {
    add(
      "clothing",
      "Thermal base layer, gloves and a warm hat",
      `${monthName(month.month)} averages ${temps} (${label}).`
    )
  } else if (month.mean_max_c <= 14) {
    add(
      "clothing",
      "Warm layers (fleece or jumper)",
      `${monthName(month.month)} averages ${temps} (${label}).`
    )
  } else if (
    month.mean_max_c - month.mean_min_c >= 12 ||
    (month.mean_max_c <= 19 && month.mean_max_c > 14)
  ) {
    add(
      "clothing",
      "Light layer for mornings and evenings",
      `${monthName(month.month)} averages ${temps}, a swing of ${num(month.mean_max_c - month.mean_min_c)} °C between day and night (${label}).`
    )
  }
  return items
}

const CASHLESS = /cashless|cash is not accepted|no cash|only debit and credit/i
const NO_CONNECTION =
  /no (free |public )?wi-?fi|no wi-?fi|connection problems|no public wi-?fi|phone service varies/i
const BRING_CASH = /bring cash|take cash|carrying cash is advised/i
const ROUGH_GROUND = /grass|uneven|gravel|hill|field|rural|wooded/i
const LONG_WALK = /walk|shuttle|tram|park off-site/i

function circuitItems(note: CircuitNote | undefined): PackingItem[] {
  if (!note) return []
  const items: PackingItem[] = []
  const add = (
    category: PackingItem["category"],
    name: string,
    reason: string
  ) =>
    items.push({ category, name, reason, origin: "circuit", basis: "sourced" })
  for (const entry of note.notes) {
    if (entry.topic === "signal" && BRING_CASH.test(entry.text)) {
      add("money", "Some cash for the circuit", entry.text)
    } else if (entry.topic === "signal" && CASHLESS.test(entry.text)) {
      add("money", "Debit or credit card", entry.text)
    } else if (entry.topic === "signal" && NO_CONNECTION.test(entry.text)) {
      add(
        "tickets_and_documents",
        "Tickets saved offline, plus a printed copy",
        entry.text
      )
    } else if (
      (entry.topic === "terrain" && ROUGH_GROUND.test(entry.text)) ||
      (entry.topic === "walking" && LONG_WALK.test(entry.text))
    ) {
      add("comfort", "Comfortable, closed shoes", entry.text)
    } else if (
      entry.topic === "shade_and_shelter" &&
      /sunlight|sun protection/i.test(entry.text)
    ) {
      add("weather", "Sun hat or cap", entry.text)
    } else if (/hearing protection|earplugs/i.test(entry.text)) {
      add("health", "Ear protection", entry.text)
    } else if (/refill|reusable bottle/i.test(entry.text)) {
      add("comfort", "Empty reusable water bottle", entry.text)
    } else if (/mobile|app/i.test(entry.text) && /ticket/i.test(entry.text)) {
      add(
        "tickets_and_documents",
        "Tickets saved offline, plus a printed copy",
        entry.text
      )
    }
  }
  return items
}

function bagItems(note: CircuitNote | undefined): PackingItem[] {
  const policy = note?.bag_policy
  if (!policy) {
    return [
      {
        category: "comfort",
        name: "Check the organiser's bag rules before you travel",
        reason:
          "No official bag policy page could be verified for this circuit, so confirm the size limit and banned items on the organiser's site.",
        origin: "bag_policy",
        basis: "general_advice"
      }
    ]
  }
  const limit = bagLimitText(policy.size_limit)
  const banned = policy.prohibited_items.slice(0, 3).join("; ")
  const edition =
    policy.edition_year === 2027
      ? "Rules published for the 2027 event."
      : policy.edition_year
        ? `Rules published for the ${policy.edition_year} event; check for a 2027 update.`
        : "Rules are not tied to one edition; check for a 2027 update."
  const items: PackingItem[] = [
    {
      category: "comfort",
      name: limit
        ? "Bag within the published size limit"
        : "Small bag with nothing on the banned list",
      reason: `${
        limit
          ? `The organiser's published limit is ${limit}.`
          : "The organiser publishes no bag size limit."
      } Banned items include: ${banned}. ${edition}`,
      origin: "bag_policy",
      basis: "sourced"
    }
  ]
  const bottle = [...policy.allowed_items, ...policy.other_rules].find(item =>
    /(empty|reusable|refill|water).*bottle|bottle.*(empty|reusable|refill)/i.test(
      item
    )
  )
  if (bottle) {
    items.push({
      category: "comfort",
      name: "Empty reusable water bottle",
      reason: `The organiser's rules allow it: ${bottle.replace(/\.$/, "")}.`,
      origin: "bag_policy",
      basis: "sourced"
    })
  }
  return items
}

function countryItem(country: Country | undefined): PackingItem[] {
  if (!country) return []
  const types = joinWithAnd(country.plugs.plug_types)
  const volts = country.plugs.voltage.nominal_v.join(" or ")
  const hz = country.plugs.frequency.hz.join(" or ")
  return [
    {
      category: "electronics",
      name: "Plug adapter if your devices use a different plug",
      reason: `${country.name} uses Type ${types} sockets at ${volts} V and ${hz} Hz.`,
      origin: "country",
      basis: "sourced"
    }
  ]
}

function dedupeByName(items: PackingItem[]): PackingItem[] {
  // A later, more specific item replaces an earlier one with the same name.
  const byName = new Map<string, PackingItem>()
  for (const item of items) byName.set(item.name, item)
  return [...byName.values()]
}

function uniqueSources(sources: Source[]): Source[] {
  const seen = new Set<string>()
  return sources.filter(source => {
    if (seen.has(source.url)) return false
    seen.add(source.url)
    return true
  })
}

function addDays(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10)
}

export type ComposeInput = {
  race: RaceCalendarEntry
  universal: UniversalPackingList
  climate: CircuitClimate
  note: CircuitNote | undefined
  country: Country | undefined
  /** Day the composition was checked. Becomes `verified_at`. */
  verifiedAt: string
  /** Latest day a draft list may go unreviewed. */
  draftReviewBy: string
}

export function composePackingList(input: ComposeInput): PackingList {
  const { race, universal, climate, note, country } = input
  const month = climate.months[raceMonth(race) - 1]
  const prohibited = note?.bag_policy?.prohibited_items ?? []
  const items = dedupeByName([
    ...universal.items,
    ...countryItem(country),
    ...climateItems(month, climate, prohibited),
    ...circuitItems(note),
    ...bagItems(note)
  ])

  const reviewed = isInReviewWindow(race)
  const sources = uniqueSources([
    ...universal.sources,
    ...climate.sources,
    ...(note?.sources ?? []),
    ...(country ? country.sources.slice(0, 1) : []),
    ...race.sources
  ])
  const reviewDates = [
    reviewed ? addDays(race.start, -14) : input.draftReviewBy,
    note?.review_by ?? input.draftReviewBy,
    climate.review_by
  ].sort()
  const reviewBy =
    reviewDates[0] < input.verifiedAt ? input.verifiedAt : reviewDates[0]

  return {
    id: `${race.race_slug}-packing`,
    scope: { type: "race", race_slug: race.race_slug },
    review_status: reviewed ? "reviewed" : "draft",
    items,
    sources,
    verified_at: input.verifiedAt,
    review_by: reviewBy
  }
}
