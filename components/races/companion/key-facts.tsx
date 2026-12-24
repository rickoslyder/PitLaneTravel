import type { ReactNode } from "react"
import type { RaceCompanionData } from "@/lib/companion/race-companion"
import {
  currencyUnit,
  formatTemperature,
  joinWithAnd,
  monthNameOf
} from "@/lib/companion/format"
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

function weatherFact(data: RaceCompanionData): Fact | null {
  const { weather } = data
  if (weather.kind === "climatology") {
    return {
      key: "weather",
      label: `Typical ${monthNameOf(weather.month)} weather`,
      value: `${formatTemperature(weather.mean_max_c)} high`,
      sub: `${formatTemperature(weather.mean_min_c)} low`
    }
  }
  const day = forecastDay(data)
  if (weather.kind === "forecast" && day) {
    return {
      key: "weather",
      label: "Forecast",
      value: `${formatTemperature(day.temp_max_c)} high`,
      sub: `${formatTemperature(day.temp_min_c)} low`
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
    const rate = rates[0]
    facts.push({
      key: "money",
      label: "Money",
      value: `${country.currency.name} (${country.currency.symbol})`,
      sub: rate
        ? `${currencyUnit(rate.base_currency)} ≈ ${country.currency.symbol}${shortRate(rate.rate)}`
        : undefined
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
