import { SERIES } from "@/config/series"
import type {
  CompanionRate,
  RaceCompanionData
} from "@/lib/companion/race-companion"
import {
  formatBagSize,
  formatCompanionDay,
  formatCompanionTimestamp,
  formatCompanionWeekday,
  formatRainfall,
  formatTemperature,
  formatUtcOffset,
  joinWithAnd,
  monthNameOf
} from "@/lib/companion/format"
import type { RacePackingList } from "@/lib/companion/packing"
import type { Country, PracticalityNote } from "@/lib/companion/schemas"
import type { CompanionWeather } from "@/lib/companion/weather-fx"
import { heroPlaceLines } from "@/lib/race-hero-copy"
import { formatIsoCalendarDay } from "@/lib/race-datetime"
import { formatRaceWeekendLabel } from "@/lib/race-datetime"
import { ticketKeyFact } from "@/lib/race-key-facts"
import {
  officialSellerHref,
  officialTicketStatusEntry
} from "@/lib/public-ticket-status"
import { SITE_ORIGIN } from "@/lib/site-metadata"
import type { SeriesDisplayInput } from "@/lib/series"
import type { RaceWithCircuitAndSeries } from "@/types/database"

export type LlmsUpcomingRace = RaceWithCircuitAndSeries & { slug: string }

export type LlmsCircuit = {
  name: string
  path: string
  seriesNames: string[]
}

export type LlmsGuideLink = {
  title: string
  path: string
  description?: string
  updatedAt?: string
}

/** A race compiled for the plain-text corpus. */
export type LlmsFullRace = {
  race: LlmsUpcomingRace
  companion: RaceCompanionData | null
}

function absolute(path: string): string {
  return path.startsWith("http") ? path : `${SITE_ORIGIN}${path}`
}

function sourceText(
  sources: ReadonlyArray<{ publisher: string; url: string }>
): string {
  return sources.map(source => `${source.publisher} (${source.url})`).join("; ")
}

function seriesLabel(series: SeriesDisplayInput | null | undefined): string {
  if (!series) return "Unknown series"
  return series.name ?? series.slug ?? "Unknown series"
}

function circuitLabel(race: RaceWithCircuitAndSeries): string {
  const circuit = race.circuit
  if (!circuit) return "Circuit not listed"
  const place = heroPlaceLines({
    circuitName: circuit.name,
    location: circuit.location,
    country: circuit.country ?? race.country
  })
  return place.long
}

function ticketLine(race: LlmsUpcomingRace): string {
  const entry = officialTicketStatusEntry(race.slug)
  if (!entry) return "Ticket status: no checked official status on file."
  const fact = ticketKeyFact(race.slug)
  const label = fact?.label ?? entry.label ?? entry.status.replace(/_/g, " ")
  const checked = formatIsoCalendarDay(entry.checkedOn)
  const sellerUrl = officialSellerHref(entry)
  const seller = sellerUrl
    ? ` — ${entry.sellerName} (${sellerUrl})`
    : ` — ${entry.sellerName}`
  const prices = entry.prices
    ? ` Prices checked ${checked}: ${entry.prices.headline}.`
    : ""
  return `Ticket status: ${label} (checked ${checked})${seller}.${prices}`
}

function otherEmergencyNumbers(country: Country): string | null {
  const { general, police, ambulance, fire } = country.emergency
  const parts: string[] = []
  if (police && police !== general) parts.push(`police ${police}`)
  if (ambulance && ambulance !== general) parts.push(`ambulance ${ambulance}`)
  if (fire && fire !== general) parts.push(`fire ${fire}`)
  return parts.length > 0 ? parts.join(", ") : null
}

function countryLines(
  country: Country,
  plugs: RaceCompanionData["plugs"],
  raceDay: string
): string[] {
  const lines: string[] = []
  lines.push(
    `Currency: ${country.currency.name} (${country.currency.code}, ${country.currency.symbol})`
  )
  const others = otherEmergencyNumbers(country)
  lines.push(
    `Emergency number: ${country.emergency.general}${others ? ` (${others})` : ""}`
  )
  if (country.driving_side) {
    lines.push(`Driving side: ${country.driving_side}`)
  }
  if (country.languages) {
    lines.push(`Languages: ${joinWithAnd(country.languages)}`)
  }
  if (country.payment_norms) {
    lines.push(`Payment norms: ${country.payment_norms.join(" ")}`)
  }
  const zones = country.time_zones.map(zone => {
    const offset = formatUtcOffset(zone, raceDay)
    return `${zone}${offset ? ` (${offset})` : ""}`
  })
  lines.push(`Time zones: ${zones.join(", ")}`)
  if (plugs) {
    const voltage = `${plugs.voltage.nominal_v.join(" or ")} V`
    const frequency = `${plugs.frequency.hz.join(" or ")} Hz`
    lines.push(
      `Plugs: Type ${joinWithAnd(plugs.plug_types.map(type => type.letter))} sockets at ${voltage} and ${frequency}`
    )
    lines.push(
      `Adapter guidance: ${plugs.by_origin.UK.headline} ${plugs.by_origin.US.headline} ${plugs.by_origin.EU.headline}`
    )
    lines.push(
      `Plugs checked: ${formatCompanionDay(plugs.verified_at)} (review by ${formatCompanionDay(plugs.review_by)}). Sources: ${sourceText(plugs.sources)}`
    )
  }
  lines.push(
    `Country facts checked: ${formatCompanionDay(country.verified_at)} (review by ${formatCompanionDay(country.review_by)}). Sources: ${sourceText(country.sources)}`
  )
  return lines
}

function noteLines(notes: PracticalityNote[]): string[] {
  return notes.map(note => {
    return `- ${note.title}: ${note.body} (checked ${formatCompanionDay(note.verified_at)}; review by ${formatCompanionDay(note.review_by)}; sources: ${sourceText(note.sources)})`
  })
}

function packingLines(packing: RacePackingList): string[] {
  const { list, race, climate } = packing
  const lines: string[] = []
  lines.push(
    `Packing list (${list.review_status}, ${list.items.length} items; checked ${formatCompanionDay(list.verified_at)}; review by ${formatCompanionDay(list.review_by)}):`
  )
  lines.push(
    `Built for ${race.event} in ${climate.month_name}. Sources: ${sourceText(list.sources)}`
  )
  for (const item of list.items) {
    lines.push(`- [${item.category}] ${item.name} — ${item.reason}`)
  }
  return lines
}

function bagPolicyLines(companion: RaceCompanionData | null): string[] {
  const policy = companion?.circuitNotes?.bag_policy
  if (!policy) {
    return [
      "Bag policy: no official bag policy has been verified for this circuit; check the organiser's rules."
    ]
  }
  const lines: string[] = ["Bag policy:"]
  lines.push(`Event: ${policy.event_scope}`)
  if (policy.edition_year !== null) {
    lines.push(`Edition year: ${policy.edition_year}`)
  }
  lines.push(
    policy.size_limit.status === "limit"
      ? `Bag size limit: ${formatBagSize(policy.size_limit.max_length_cm, policy.size_limit.max_width_cm, policy.size_limit.max_height_cm)}`
      : "Bag size limit: none published"
  )
  if (policy.other_rules.length > 0) {
    lines.push(`Other rules: ${policy.other_rules.join("; ")}`)
  }
  lines.push(`Prohibited items: ${policy.prohibited_items.join("; ")}`)
  if (policy.allowed_items.length > 0) {
    lines.push(`Allowed items: ${policy.allowed_items.join("; ")}`)
  }
  lines.push(`Source: ${policy.source.publisher} (${policy.source.url})`)
  lines.push(
    `Policy checked: ${formatCompanionDay(policy.verified_at)} (review by ${formatCompanionDay(policy.review_by)})`
  )
  return lines
}

function climateLines(packing: RacePackingList | null): string[] {
  if (!packing) return []
  const { climate } = packing
  const n = climate.normals
  const month = climate.month_name
  const lines = [
    "Climate normals (historical, not a forecast):",
    `${month}: daytime high ${formatTemperature(n.mean_max_c)}, night low ${formatTemperature(n.mean_min_c)}, average rainfall ${formatRainfall(n.precipitation_mm)}, ${n.rain_days_1mm} days with 1 mm or more of rain, ${n.rain_days_10mm} days with 10 mm or more.`,
    `Basis: ${climate.basis}; station: ${climate.station.name}; reference period: ${climate.reference_period}${climate.caveat ? `; caveat: ${climate.caveat}` : ""}`,
    `Climate checked: ${formatCompanionDay(climate.verified_at)} (review by ${formatCompanionDay(climate.review_by)}). Sources: ${sourceText(climate.sources)}`
  ]
  return lines
}

function weatherLines(
  weather: CompanionWeather | null,
  hasClimate: boolean
): string[] {
  if (!weather) return []
  if (weather.kind === "unavailable") {
    return ["Weather outlook: unavailable."]
  }
  if (weather.kind === "climatology") {
    const lines = [
      `Weather outlook: historical climate normals only (not a forecast). ${weather.label}`,
      `Weather normals checked: ${formatCompanionDay(weather.verified_at)} (review by ${formatCompanionDay(weather.review_by)}). Sources: ${sourceText(weather.sources)}`
    ]
    if (!hasClimate) {
      lines.push(
        `${monthNameOf(weather.month)}: daytime high ${formatTemperature(weather.mean_max_c)}, night low ${formatTemperature(weather.mean_min_c)}, average rainfall ${formatRainfall(weather.precipitation_mm)}, ${weather.rain_days_1mm} days with 1 mm or more of rain.`
      )
    }
    return lines
  }
  const lines = [
    `Weather outlook: forecast (fetched ${formatCompanionTimestamp(weather.fetched_at)}; as of ${formatCompanionTimestamp(weather.as_of)}; ${weather.stale ? "marked stale" : "current"}; ${weather.days_until_race} days to race).`,
    weather.label
  ]
  for (const day of weather.days) {
    const raceMarker = day.date === weather.race_date ? " (race day)" : ""
    const rain =
      day.precip_probability_pct === null
        ? ""
        : `, ${Math.round(day.precip_probability_pct)}% chance of rain`
    const amount = day.precip_mm > 0 ? `, ${formatRainfall(day.precip_mm)}` : ""
    lines.push(
      `- ${formatCompanionWeekday(day.date)}: high ${formatTemperature(day.temp_max_c)}, low ${formatTemperature(day.temp_min_c)}; ${day.conditions}${rain}${amount}${raceMarker}`
    )
  }
  lines.push(`Forecast source: ${weather.source} (${weather.source_url})`)
  return lines
}

function rateLines(rates: CompanionRate[]): string[] {
  if (rates.length === 0) return ["Exchange rates: no stored rate available."]
  return [
    "Exchange rates:",
    ...rates.map(
      rate =>
        `- ${rate.label} Fetched ${formatCompanionTimestamp(rate.fetched_at)}; ${rate.provider} (${rate.source_url})${rate.stale ? "; marked stale" : ""}.`
    )
  ]
}

function raceSection({ race, companion }: LlmsFullRace): string {
  const slug = race.slug
  const dates = formatRaceWeekendLabel(race)
  const lines: string[] = []
  lines.push(`## ${race.name}`)
  lines.push(`URL: ${SITE_ORIGIN}/races/${slug}`)
  lines.push(`JSON: ${SITE_ORIGIN}/races/${slug}.json`)
  lines.push(`Series: ${seriesLabel(race.series)}`)
  lines.push(`Dates: ${dates}`)
  lines.push(`Circuit: ${circuitLabel(race)}`)
  lines.push(`Race record updated: ${formatCompanionDay(race.updated_at)}`)
  lines.push(ticketLine(race))

  if (!companion) {
    lines.push(
      "Companion facts: none available for this race; check the organiser's site."
    )
    return lines.join("\n")
  }

  const { country, plugs, packing, weather, rates, notes } = companion
  if (country) {
    lines.push("")
    lines.push(`Country practicalities: ${country.name} (${country.code})`)
    lines.push(...countryLines(country, plugs, race.date.slice(0, 10)))
  } else if (plugs) {
    lines.push("")
    lines.push("Plugs and power:")
    lines.push(
      `Plugs: Type ${joinWithAnd(plugs.plug_types.map(type => type.letter))} at ${plugs.voltage.nominal_v.join(" or ")} V and ${plugs.frequency.hz.join(" or ")} Hz`
    )
    lines.push(
      `Plugs checked: ${formatCompanionDay(plugs.verified_at)}. Sources: ${sourceText(plugs.sources)}`
    )
  }

  const practicalityNotes = [
    ...notes.money,
    ...notes.connectivity,
    ...notes.apps
  ]
  if (practicalityNotes.length > 0) {
    lines.push("")
    lines.push("Practicalities:")
    lines.push(...noteLines(practicalityNotes))
  }

  lines.push("")
  lines.push(...bagPolicyLines(companion))

  if (packing) {
    lines.push("")
    lines.push(...packingLines(packing))
  }

  lines.push("")
  const climate = climateLines(packing)
  if (climate.length > 0) {
    lines.push(...climate)
    lines.push("")
  }
  lines.push(...weatherLines(weather, climate.length > 0))

  lines.push("")
  lines.push(...rateLines(rates))
  return lines.join("\n")
}

export function buildLlmsFullTxt(input: {
  entries: LlmsFullRace[]
  now: Date
}): string {
  const { entries, now } = input
  const header = [
    "# Pit Lane Travel — full factual corpus",
    "",
    "> Upcoming motorsport race weekends with country practicalities, packing, bag policy, climate normals and checked ticket status.",
    "",
    `Generated: ${formatCompanionTimestamp(now.toISOString())}`,
    `Site map: ${SITE_ORIGIN}/llms.txt`,
    `Site: ${SITE_ORIGIN}`,
    "",
    "Every fact carries the date it was last checked. Climate normals are historical averages, not a forecast; a weather forecast is labelled with its fetch time. Ticket status is the official seller's status on the checked date. Sources are listed beside each fact.",
    ""
  ]
  if (entries.length === 0) {
    header.push("# Upcoming races", "", "No upcoming races are listed yet.")
    return `${header.join("\n")}\n`
  }
  const body = entries.map(raceSection).join("\n\n---\n\n")
  return `${header.join("\n")}\n# Upcoming races\n\n${body}\n\n---\n\nAttribution: Pit Lane Travel (${SITE_ORIGIN}). Keep the listed sources and checked dates when reusing facts.\n`
}

export function buildLlmsTxt(input: {
  races: LlmsUpcomingRace[]
  circuits: LlmsCircuit[]
  guides: LlmsGuideLink[]
  subpages?: LlmsGuideLink[]
  now: Date
}): string {
  const { races, circuits, guides, subpages = [], now } = input
  const lines: string[] = [
    "# Pit Lane Travel",
    "",
    "> Motorsport race-trip planning and travel guides for Formula 1, IndyCar, NASCAR Cup Series, WEC, MotoGP and Formula E.",
    "",
    "## About",
    "",
    "Pit Lane Travel publishes free race-weekend travel guides for six motorsport series. Each race page covers the dates, circuit and location, tickets, travel, practicalities, packing and a race weekend essentials section. Facts cite official publishers and show when they were last checked.",
    "",
    `Site map generated: ${formatCompanionTimestamp(now.toISOString())}`,
    `Site: ${SITE_ORIGIN}`,
    "",
    "## Series",
    ""
  ]
  for (const series of SERIES) {
    lines.push(
      `- [${series.name}](${SITE_ORIGIN}/series/${series.slug}): ${series.seasonLabel}. ${series.description}`
    )
  }
  lines.push("", "## Upcoming races", "")
  if (races.length === 0) {
    lines.push("No upcoming races are listed yet.")
  } else {
    for (const race of races) {
      lines.push(
        `- [${race.name}](${SITE_ORIGIN}/races/${race.slug}): ${seriesLabel(race.series)}, ${circuitLabel(race)}, ${formatRaceWeekendLabel(race)}.`
      )
    }
  }
  lines.push("", "## Circuits", "")
  if (circuits.length === 0) {
    lines.push("No circuit guides are listed yet.")
  } else {
    for (const circuit of circuits) {
      const series = circuit.seriesNames.length
        ? ` — ${circuit.seriesNames.join(", ")}`
        : ""
      lines.push(`- [${circuit.name}](${absolute(circuit.path)})${series}`)
    }
  }
  lines.push("", "## Guides", "")
  for (const guide of guides) {
    const updated = guide.updatedAt
      ? ` (updated ${formatCompanionDay(guide.updatedAt)})`
      : ""
    const description = guide.description ? `: ${guide.description}` : ""
    lines.push(
      `- [${guide.title}](${absolute(guide.path)})${description}${updated}`
    )
  }
  if (subpages.length > 0) {
    lines.push("", "### Race weekend subguides", "")
    for (const page of subpages) {
      const description = page.description ? `: ${page.description}` : ""
      lines.push(`- [${page.title}](${absolute(page.path)})${description}`)
    }
  }
  const exampleSlug = races[0]?.slug ?? "<slug>"
  lines.push(
    "",
    "## JSON twin",
    "",
    `Every race page has a JSON twin at /races/<slug>.json, for example ${SITE_ORIGIN}/races/${exampleSlug}.json. The twin is served with Content-Type application/json and a Link header pointing back to the HTML page at /races/<slug>; every HTML race page links to its twin with rel=\"alternate\" type=\"application/json\". Unknown slugs and UUIDs return 404 JSON. Only race slugs are accepted.`,
    "",
    "The twin uses schema_version 1 across all six series. It carries the race id and slug, series, dates, circuit, updated_at, sources[] with checked dates, and the companion data: country facts, plugs and adapter guidance, practicalities, packing list, bag policy, weather outlook with its kind and timestamps, and exchange rates with timestamps. Checked dates are attached to each fact.",
    "",
    "## Usage notes",
    "",
    "- Facts are compiled from official publishers and show their checked or verified dates. Re-check with the organiser or official seller before travelling.",
    '- Weather is historical climate normals, labelled as not a forecast, unless kind is "forecast" with a fetch timestamp.',
    "- Exchange rates carry the provider, fetch time and a stale flag.",
    "- Ticket status is the official seller's status on its checked date.",
    "- Race pages, circuits and guides are public HTML; the JSON twin and these text files are free to read. Cache responses and avoid unnecessary repeated requests.",
    "- Images are not included in the JSON twin or text files; see /image-credits for credits and licences.",
    "",
    "## Attribution",
    "",
    `When quoting or reusing facts, credit Pit Lane Travel (${SITE_ORIGIN}) and link to the canonical page. Keep the source links and checked dates with the fact. Official publishers own their data and marks.`,
    "",
    "## Full factual corpus",
    "",
    `- [llms-full.txt](${SITE_ORIGIN}/llms-full.txt): upcoming races with country practicalities, packing, bag policy, climate normals, weather outlook, exchange rates and checked ticket status.`,
    `- [Sitemap](${SITE_ORIGIN}/sitemap.xml)`
  )
  return `${lines.join("\n")}\n`
}
