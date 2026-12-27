import type { ReactNode } from "react"
import type { RaceCompanionData } from "@/lib/companion/race-companion"
import {
  currencyUnit,
  formatTemperature,
  joinWithAnd,
  monthNameOf
} from "@/lib/companion/format"
import { measured } from "@/components/units/measure"
import { DISPLAY_CURRENCIES } from "@/lib/units/preference"
import { describeVoltage, describeFrequency } from "./plugs-card"
import { shortRate } from "./money-card"

type Fact = { key: string; label: string; value: ReactNode; sub?: ReactNode }

/** One race-day (or first-day) reading from a forecast, or null. */
function forecastDay(data: RaceCompanionData) {
  const { weather } = data
  if (weather.kind !== "forecast") return null
  return (
    weather.days.find(day => day.date === weather.race_date) ??
    weather.days[0] ??
    null
  )
}

/**
 * One line per currency a visitor can read in; the stylesheet shows theirs.
 * A visitor whose currency is the host's has nothing to exchange, and a rate
 * that could not be read falls back to the first one there is.
 */
function rateLines(
  country: NonNullable<RaceCompanionData["country"]>,
  rates: RaceCompanionData["rates"]
): ReactNode {
  return DISPLAY_CURRENCIES.map(code => {
    const rate = rates.find(r => r.base_currency === code) ?? rates[0]
    return (
      <span key={code} className="u-cur" data-cur={code}>
        {code === country.currency.code
          ? "No exchange needed"
          : `${currencyUnit(rate.base_currency)} ≈ ${country.currency.symbol}${shortRate(rate.rate)}`}
      </span>
    )
  })
}

function weatherFact(data: RaceCompanionData): Fact | null {
  const { weather } = data
  if (weather.kind === "climatology") {
    return {
      key: "weather",
      label: `Typical ${monthNameOf(weather.month)} weather`,
      value: <>{measured(formatTemperature(weather.mean_max_c))} high</>,
      sub: <>{measured(formatTemperature(weather.mean_min_c))} low</>
    }
  }
  const day = forecastDay(data)
  if (weather.kind === "forecast" && day) {
    return {
      key: "weather",
      label: "Forecast",
      value: <>{measured(formatTemperature(day.temp_max_c))} high</>,
      sub: <>{measured(formatTemperature(day.temp_min_c))} low</>
    }
  }
  return null
}

/**
 * The strip that stays in view while the cards below it are closed: one
 * headline per card, each taken from the same record the card reads, so the
 * two never disagree. A part with nothing to show leaves its fact out.
 */
export function KeyFacts({ data }: { data: RaceCompanionData }) {
  const { country, plugs, packing, circuitNotes, rates, notes } = data
  const facts: Fact[] = []

  if (country) {
    const { general } = country.emergency
    facts.push({
      key: "emergency",
      label: "Emergency number",
      value: (
        <a
          href={`tel:${general}`}
          className="rc-tel"
          aria-label={`Call emergency number ${general}`}
        >
          {general}
        </a>
      )
    })
  }
  if (plugs) {
    facts.push({
      key: "plugs",
      label: "Power",
      value: `Type ${joinWithAnd(plugs.plug_types.map(type => type.letter))}`,
      sub: `${describeVoltage(plugs)}, ${describeFrequency(plugs)}`
    })
  }
  const weather = weatherFact(data)
  if (weather) facts.push(weather)
  if (country) {
    facts.push({
      key: "money",
      label: "Money",
      value: `${country.currency.name} (${country.currency.symbol})`,
      sub: rates.length > 0 ? rateLines(country, rates) : undefined
    })
  }
  const policy = circuitNotes?.bag_policy ?? null
  if (packing || policy) {
    facts.push({
      key: "packing",
      label: "Bags and packing",
      value: policy ? "Official bag policy" : "Check the bag rules",
      sub: packing
        ? `${packing.list.items.length} item packing list`
        : "Published by the organiser"
    })
  }
  if (country || notes.connectivity.length || notes.apps.length) {
    const count = notes.connectivity.length + notes.apps.length
    facts.push({
      key: "phone",
      label: "Phone and apps",
      value:
        count > 0
          ? `${count} ${count === 1 ? "note" : "notes"}`
          : "Check roaming",
      sub: count > 0 ? "Mobile data and local apps" : "No sourced notes yet"
    })
  }
  if (facts.length === 0) return null
  return (
    <dl className="rc-facts" data-companion-key-facts="">
      {facts.map(fact => (
        <div key={fact.key} className="rc-fact" data-fact={fact.key}>
          <dt>{fact.label}</dt>
          <dd>
            {fact.value}
            {fact.sub ? <span className="rc-sub">{fact.sub}</span> : null}
          </dd>
        </div>
      ))}
    </dl>
  )
}
