import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { FORBIDDEN_PUBLIC_COPY } from "@/lib/public-content-hygiene"
import { RACE_HOSTING_COUNTRY_CODES } from "@/data/companion/circuit-countries"
import { getCompanionDataset } from "@/lib/companion/loader"
import {
  loadRaceCompanion,
  type RaceCompanionData
} from "@/lib/companion/race-companion"
import type {
  CompanionWeather,
  ForecastRow,
  FxRateRow
} from "@/lib/companion/weather-fx"
import { RaceCompanion } from "./race-companion"
import { RaceEssentialsSection } from "./race-essentials-section"
import { WeatherCard } from "./weather-card"

const HOUR = 3_600_000
const NOW = new Date("2026-12-24T12:00:00.000Z")
const BELGIAN_GP = "belgian-grand-prix-2027-f1-2027"
const BAHRAIN_GP = "bahrain-grand-prix-2027-f1-2027"
const SAUDI_GP = "saudi-arabian-grand-prix-2027-f1-2027"

const rates: FxRateRow[] = ["GBP", "USD"].map(base => ({
  id: `${base}-EUR`,
  rate: base === "GBP" ? "1.17" : "0.92",
  fetchedAt: new Date(NOW.getTime() - 6 * HOUR)
}))

async function dataFor(
  raceSlug: string,
  options: { forecast?: ForecastRow[]; now?: Date; rates?: FxRateRow[] } = {}
): Promise<RaceCompanionData> {
  const entry = getCompanionDataset().race_calendar.find(
    race => race.race_slug === raceSlug
  )
  if (!entry) throw new Error(`no calendar race ${raceSlug}`)
  const data = await loadRaceCompanion({
    raceId: "race-id",
    raceSlug,
    raceDate: entry.end,
    country: null,
    circuitName: null,
    now: options.now ?? NOW,
    weatherStore: { readForecastRows: async () => options.forecast ?? [] },
    fxStore: { readRates: async () => options.rates ?? rates }
  })
  if (!data) throw new Error(`no companion data for ${raceSlug}`)
  return data
}

function html(data: RaceCompanionData): string {
  return renderToStaticMarkup(createElement(RaceCompanion, { data }))
}

/**
 * The copy as written: temperatures and rainfall metric first, distances miles
 * first. The other readings, tags and attributes are gone, entities decoded.
 */
function visibleText(markup: string): string {
  return markup
    .replace(/<span class="u-(?:f|km)">[^<]*<\/span>/g, "")
    .replace(/<span class="u-(?:c|mi)">([^<]*)<\/span>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
}

function headings(markup: string): string[] {
  return [...markup.matchAll(/<h[1-5][^>]*>([\s\S]*?)<\/h[1-5]>/g)].map(match =>
    visibleText(match[1]).trim()
  )
}

describe("race weekend essentials: a race with everything", () => {
  it("renders every fact in the server HTML, with no script and no closed content missing", async () => {
    const markup = html(await dataFor(BELGIAN_GP))
    expect(markup).not.toContain("<script")
    expect(markup).not.toMatch(/<details[^>]* open/)
    const text = visibleText(markup)
    // Quick facts.
    expect(text).toContain("Emergency number")
    expect(markup).toContain('href="tel:112"')
    expect(text).toContain("Drives on the right")
    expect(text).toContain("Dutch, French, German and English")
    expect(text).toContain("Europe/Brussels (UTC+2)")
    // Plugs and power.
    expect(text).toContain(
      "Belgium uses Type C and E sockets at 230 V and 50 Hz"
    )
    expect(text).toContain("From the UK: bring an adapter for Type C and E")
    expect(text).toContain("From the US: bring an adapter for Type C and E")
    expect(text).toContain("From the EU: your plugs fit the sockets.")
    // Money, with the source and when the rate was fetched.
    expect(text).toContain("£1 ≈ €1.17")
    expect(text).toContain("Free Currency Exchange Rates API")
    expect(text).toContain("December 24, 2026 at 06:00 UTC")
    // Phone and apps stay in the page behind a disclosure.
    expect(text).toContain("No Wi-Fi on site")
    expect(text).toContain("112 BE emergency app")
    // Packing and the circuit.
    expect(text).toContain("Waterproof jacket")
    expect(text).toContain("Official bag policy")
    expect(text).toContain("Alcohol")
  })

  it("draws every socket and pair diagram at a fixed size, from our own files", async () => {
    const markup = html(await dataFor(BELGIAN_GP))
    const images = [...markup.matchAll(/<img\b[^>]*>/g)].map(m => m[0])
    expect(images.length).toBeGreaterThanOrEqual(4)
    for (const image of images) {
      expect(image).toMatch(/\swidth="\d+"/)
      expect(image).toMatch(/\sheight="\d+"/)
      expect(image).toMatch(/\salt="[^"]+"/)
      const src = /src="([^"]+)"/.exec(image)?.[1] ?? ""
      expect(src).toMatch(/^\/images\/plugs\/type-[a-o]-(socket|pair)\.svg$/)
      expect(existsSync(path.join(process.cwd(), "public", src))).toBe(true)
    }
    expect(markup).not.toMatch(/src="https?:/)
  })

  it("summarises a multi-zone country by its offsets instead of listing every zone", async () => {
    const text = visibleText(
      html(await dataFor("mexico-city-grand-prix-2027-f1-2027"))
    )
    expect(text).toMatch(/Time zones\s*UTC-\d/)
    expect(text).toMatch(/\d+ zones across the country/)
    expect(text).not.toContain("America/Ojinaga")
    expect(text).not.toContain("Ciudad Juarez")
  })

  it("keeps the freshness dates month first and never prints an ISO date", async () => {
    const markup = html(await dataFor(BELGIAN_GP))
    expect(visibleText(markup)).not.toMatch(/\d{4}-\d{2}-\d{2}/)
    expect(markup).toMatch(
      /<time dateTime="2026-12-24">December 24, 2026<\/time>/
    )
    expect(markup).toContain("data-companion-freshness")
  })

  it("follows the house style: and not an ampersand in headings, miles before kilometres, no internal names", async () => {
    const markup = html(await dataFor(BELGIAN_GP))
    for (const heading of headings(markup)) {
      expect(heading, heading).not.toContain("&")
    }
    const text = visibleText(markup)
    expect(text).not.toMatch(/\d\s?km\s?\(/)
    expect(text).toContain("22 miles (35 km)")
    for (const { label, pattern } of FORBIDDEN_PUBLIC_COPY) {
      expect(pattern.test(text), label).toBe(false)
    }
  })
})

describe("race weekend essentials: weather", () => {
  it("labels normals as historical and never calls them a forecast", async () => {
    const markup = html(await dataFor(BELGIAN_GP))
    const text = visibleText(markup)
    expect(text).toContain("Typical weather in July")
    expect(text).toContain("Climate normals, not a forecast")
    expect(text).not.toContain("Weather forecast")
    expect(text).toContain("The station is 22 miles (35 km) from the circuit")
  })

  it("shows the forecast with its fetch time once the race is inside two weeks", async () => {
    const updated = new Date(NOW.getTime() - 2 * HOUR)
    const raceDay = "2027-01-03"
    const data = await loadRaceCompanion({
      raceId: "race-id",
      raceSlug: BELGIAN_GP,
      raceDate: raceDay,
      country: "Belgium",
      circuitName: "Circuit de Spa-Francorchamps",
      now: NOW,
      weatherStore: {
        readForecastRows: async () => [
          {
            date: new Date(`${raceDay}T00:00:00.000Z`),
            tempMax: "6",
            tempMin: "1",
            precip: "2.5",
            precipProb: "60",
            conditions: "Rain",
            updatedAt: updated
          }
        ]
      },
      fxStore: { readRates: async () => [] }
    })
    const markup = html(data!)
    const text = visibleText(markup)
    expect(text).toContain("Weather forecast")
    expect(text).toContain("Forecast, 10 days to go")
    expect(text).toContain("Fetched December 24, 2026 at 10:00 UTC")
    expect(text).toContain("60% chance of rain")
    expect(text).toContain("Visual Crossing")
    expect(text).not.toContain("not a forecast")
    expect(text).not.toContain("May be out of date")
  })

  it("says an old forecast may be out of date, with its age", () => {
    const stale: CompanionWeather = {
      kind: "forecast",
      is_forecast: true,
      race_date: "2027-01-03",
      days_until_race: 10,
      source: "Visual Crossing",
      source_url: "https://www.visualcrossing.com/weather-api",
      fetched_at: "2026-12-22T10:00:00.000Z",
      as_of: "2026-12-22T10:00:00.000Z",
      age_hours: 50,
      stale: true,
      stale_after_hours: 36,
      days: [
        {
          date: "2027-01-03",
          temp_max_c: 6,
          temp_min_c: 1,
          precip_mm: 0,
          precip_probability_pct: null,
          conditions: "Clear"
        }
      ],
      label:
        "Forecast from Visual Crossing, last updated 2 days ago (December 22, 2026 at 10:00 UTC). It may be out of date."
    }
    const text = visibleText(
      renderToStaticMarkup(createElement(WeatherCard, { weather: stale }))
    )
    expect(text).toContain("May be out of date")
    expect(text).toContain("last updated 2 days ago")
    expect(text).toContain("Fetched December 22, 2026 at 10:00 UTC")
  })

  it("leaves the weather card out when no reading is available, without breaking the rest", async () => {
    const data = await dataFor(BELGIAN_GP)
    const unavailable: RaceCompanionData = {
      ...data,
      weather: {
        kind: "unavailable",
        race_date: data.raceDay,
        error: {
          _tag: "CompanionFeedUnavailableError",
          humanMessage: "Weather is unavailable right now.",
          nextAction: "Try again later."
        }
      }
    }
    const markup = html(unavailable)
    expect(markup).not.toContain('data-companion-card="weather"')
    expect(markup).not.toContain("Weather is unavailable")
    expect(markup).toContain('data-companion-card="plugs"')
    expect(
      renderToStaticMarkup(
        createElement(WeatherCard, { weather: unavailable.weather })
      )
    ).toBe("")
  })
})

describe("race weekend essentials: money", () => {
  it("flags an old rate and keeps the source and time", async () => {
    const old = rates.map(rate => ({
      ...rate,
      fetchedAt: new Date(NOW.getTime() - 60 * HOUR)
    }))
    const text = visibleText(html(await dataFor(BELGIAN_GP, { rates: old })))
    expect(text).toContain("Old rate")
    expect(text).toContain("may be out of date")
    expect(text).toContain("December 22, 2026 at 00:00 UTC")
  })

  it("hides the rate list when no rate is readable but keeps the currency and payment norms", async () => {
    const markup = html(await dataFor(BELGIAN_GP, { rates: [] }))
    expect(markup).not.toContain("data-companion-rates")
    const text = visibleText(markup)
    expect(text).toContain("The local currency is the Euro (€, EUR)")
    expect(text).toContain("Show how people pay in Belgium")
    expect(text).toContain("tipping is customary")
  })
})

describe("race weekend essentials: packing and bag policy", () => {
  it("shows the reason for every race-specific item", async () => {
    const data = await dataFor(BELGIAN_GP)
    const markup = html(data)
    const specific = data
      .packing!.list.items.filter(
        item => item.origin !== undefined && item.origin !== "universal"
      )
      .map(item => item)
    expect(specific.length).toBeGreaterThan(0)
    const text = visibleText(markup)
    for (const item of specific) {
      expect(text).toContain(item.name)
      expect(text).toContain(item.reason)
    }
  })

  it("labels a draft list as a draft and a reviewed list as reviewed", async () => {
    const draft = visibleText(html(await dataFor(BELGIAN_GP)))
    expect(draft).toContain("Draft list")
    expect(draft).toContain("This list is a draft")
    expect(draft).not.toContain("Reviewed list")
    const reviewed = visibleText(html(await dataFor(BAHRAIN_GP)))
    expect(reviewed).toContain("Reviewed list")
    expect(reviewed).not.toContain("Draft list")
    expect(reviewed).not.toContain("This list is a draft")
  })

  it("shows the dated official bag policy with its source link", async () => {
    const markup = html(await dataFor(BELGIAN_GP))
    const policy = /<div[^>]*data-companion-bag-policy[\s\S]*$/.exec(markup)![0]
    expect(visibleText(policy)).toContain("Checked December 24, 2026")
    expect(policy).toMatch(/<a href="https:\/\/[^"]+"[^>]*>[^<]+<\/a>/)
  })

  it("omits the bag policy cleanly for a circuit with none, and never invents one", async () => {
    const data = await dataFor(SAUDI_GP)
    expect(data.circuitNotes?.bag_policy).toBeUndefined()
    const markup = html(data)
    expect(markup).not.toContain("Official bag policy")
    expect(markup).not.toContain("data-companion-bag-policy")
    expect(visibleText(markup)).toContain("Packing list")
  })
})

describe("race weekend essentials: the section frame", () => {
  it("is a server component with no client code", () => {
    const dir = path.join(process.cwd(), "components/races/companion")
    const files = readdirSync(dir).filter(
      name => name.endsWith(".tsx") && !name.endsWith(".test.tsx")
    )
    expect(files.length).toBeGreaterThan(6)
    for (const file of files) {
      const source = readFileSync(path.join(dir, file), "utf8")
      expect(source, file).not.toMatch(/["']use client["']/)
      expect(source, file).not.toMatch(/\buse(State|Effect|Ref)\b/)
    }
  })

  it("renders under the essentials heading with its anchor", () => {
    const markup = renderToStaticMarkup(
      createElement(RaceEssentialsSection, null, createElement("p", null, "x"))
    )
    expect(markup).toContain('id="essentials"')
    expect(markup).toContain("Race weekend essentials")
    expect(markup).not.toContain("&amp;")
  })

  it("sets every tap target to at least 44px", () => {
    const css = readFileSync(
      path.join(process.cwd(), "styles/race-companion.css"),
      "utf8"
    )
    expect(css).toMatch(/\.rc-source\s*\{[^}]*min-height: 44px/)
    expect(css).toMatch(/a\.rc-tel\s*\{[^}]*min-height: 44px/)
    expect(css).toMatch(/\.rc-plug-tile img\s*\{[^}]*width: 96px/)
  })
})

describe("race weekend essentials: every race on the calendar", () => {
  it("renders cleanly for all of them", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined)
    const calendar = getCompanionDataset().race_calendar
    expect(calendar.length).toBeGreaterThan(100)
    for (const race of calendar) {
      const markup = html(await dataFor(race.race_slug))
      const text = visibleText(markup)
      expect(text, race.race_slug).not.toMatch(/undefined|NaN|\[object|null\b/)
      expect(markup, race.race_slug).toContain('data-companion-card="plugs"')
      expect(markup, race.race_slug).toContain('data-companion-card="packing"')
      expect(markup, race.race_slug).toContain('data-companion-card="weather"')
      for (const image of markup.match(/<img\b[^>]*>/g) ?? []) {
        expect(image, race.race_slug).toMatch(/width="\d+" height="\d+"/)
      }
      for (const heading of headings(markup)) {
        expect(heading, race.race_slug).not.toContain("&")
      }
      expect(text, race.race_slug).not.toMatch(/\d\s?km\s?\(/)
      expect(text, race.race_slug).not.toMatch(/\d{4}-\d{2}-\d{2}/)
    }
  })
})

describe("race weekend essentials: phone, data and local apps", () => {
  const UNITED_STATES_GP = "united-states-grand-prix-2027-f1-2027"

  it("renders the card for the United States Grand Prix, which has no sourced SIM or app note", async () => {
    const data = await dataFor(UNITED_STATES_GP)
    expect(data.notes.connectivity).toHaveLength(0)
    expect(data.notes.apps).toHaveLength(0)
    const markup = html(data)
    expect(markup).toContain('data-companion-card="phone"')
    const text = visibleText(markup)
    expect(text).toContain("Phone, data and local apps")
    expect(text).toContain("We have no sourced mobile data, SIM or local app")
    expect(text).toContain("international roaming terms")
    // It states no coverage, price or app the data does not hold, and keeps the
    // sourced emergency number.
    expect(markup).toContain('href="tel:911"')
    expect(text).not.toMatch(/eSIM from|per GB|Uber|Lyft|AT&T|Verizon|T-Mobile/)
  })

  it("renders the card for every race on the calendar", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined)
    for (const race of getCompanionDataset().race_calendar) {
      const markup = html(await dataFor(race.race_slug))
      expect(markup, race.race_slug).toContain('data-companion-card="phone"')
      expect(markup, race.race_slug).toContain('data-fact="phone"')
    }
  })

  it("renders the card for each of the race-hosting countries, from the country record alone", async () => {
    expect(RACE_HOSTING_COUNTRY_CODES).toHaveLength(30)
    for (const code of RACE_HOSTING_COUNTRY_CODES) {
      const data = await loadRaceCompanion({
        raceId: "race-id",
        raceSlug: null,
        raceDate: "2027-07-25",
        country: code,
        circuitName: null,
        now: NOW,
        weatherStore: { readForecastRows: async () => [] },
        fxStore: { readRates: async () => [] }
      })
      expect(data?.country?.code, code).toBe(code)
      const markup = html(data!)
      expect(markup, code).toContain('data-companion-card="phone"')
      const hasNotes =
        data!.notes.connectivity.length + data!.notes.apps.length > 0
      // Sourced notes win; only a country with none gets the plain fallback.
      expect(markup.includes("data-companion-phone-fallback"), code).toBe(
        !hasNotes
      )
    }
  })

  it("does not invent a card for a race with no country and no notes", async () => {
    const data = await dataFor(BELGIAN_GP)
    const bare: RaceCompanionData = {
      ...data,
      country: null,
      notes: { money: [], connectivity: [], apps: [] }
    }
    expect(html(bare)).not.toContain('data-companion-card="phone"')
  })
})

describe("race weekend essentials: compact first view", () => {
  it("shows one key-facts strip and keeps every card closed, with all content still in the HTML", async () => {
    const markup = html(await dataFor(BELGIAN_GP))
    const strip = /<dl[^>]*data-companion-key-facts[^>]*>([\s\S]*?)<\/dl>/.exec(
      markup
    )
    expect(strip).not.toBeNull()
    const facts = [...(strip?.[1] ?? "").matchAll(/data-fact="([a-z]+)"/g)].map(
      match => match[1]
    )
    expect(facts).toEqual([
      "emergency",
      "plugs",
      "weather",
      "money",
      "packing",
      "phone"
    ])
    const stripText = visibleText(strip?.[1] ?? "")
    expect(stripText).toContain("Type C and E")
    expect(stripText).toContain("230 V, 50 Hz")
    expect(stripText).toContain("Typical July weather")
    expect(stripText).toContain("£1 ≈ €1.17")
    expect(stripText).toContain("Official bag policy")
    expect(stripText).toContain("3 notes")
    // Every card is a closed native disclosure whose summary is its heading.
    const cards = [...markup.matchAll(/data-companion-card="([a-z]+)"/g)].map(
      match => match[1]
    )
    expect(cards).toEqual([
      "weather",
      "plugs",
      "money",
      "phone",
      "packing",
      "circuit"
    ])
    for (const card of cards) {
      expect(markup).toMatch(
        new RegExp(
          `data-companion-card="${card}"[^>]*><details class="rc-acc"[^>]*><summary><h3 id="${card}-heading"`
        )
      )
    }
    expect(markup).not.toMatch(/<details[^>]* open/)
  })

  it("draws no image outside the closed cards, so the first view cannot shift", async () => {
    const markup = html(await dataFor(BELGIAN_GP))
    const outside = markup.replace(
      /<details class="rc-acc"[\s\S]*?<\/section>/g,
      ""
    )
    expect(outside).not.toContain("<img")
    for (const image of markup.match(/<img\b[^>]*>/g) ?? []) {
      expect(image).toMatch(/width="\d+" height="\d+"/)
    }
  })
})
