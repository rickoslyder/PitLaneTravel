import type { RaceCompanionData } from "@/lib/companion/race-companion"
import { UnitSwitcher } from "@/components/units/unit-switcher"
import { CircuitCard } from "./circuit-card"
import { MoneyCard } from "./money-card"
import { PackingCard } from "./packing-card"
import { PhoneCard } from "./phone-card"
import { PlugsCard } from "./plugs-card"
import { KeyFacts } from "./key-facts"
import { LocalFacts } from "./local-facts"
import { WeatherCard } from "./weather-card"
import "@/styles/race-companion.css"

/** What the section says under its heading. */
export const RACE_COMPANION_LEAD =
  "Power, weather, money, phone signal and what goes in the bag. Every fact shows when it was last checked."

/**
 * The body of the "Race weekend essentials" section. A server component: every
 * fact is in the HTML the server sends. A key-facts strip carries the headline
 * of each card, and every card is a closed disclosure that holds its detail in
 * the page. A part with nothing to show is left out.
 */
export function RaceCompanion({ data }: { data: RaceCompanionData }) {
  const { country, plugs, packing, circuitNotes, weather, rates, notes } = data
  const climateCaveat =
    weather.kind === "climatology" ? (packing?.climate.caveat ?? null) : null
  return (
    <div
      className="rc"
      data-race-companion=""
      data-analytics-placement="race_companion"
    >
      <UnitSwitcher className="mb-4" />
      <KeyFacts data={data} />
      <div className="rc-grid">
        <WeatherCard weather={weather} caveat={climateCaveat} />
        {plugs ? (
          <PlugsCard plugs={plugs} countryName={country?.name ?? plugs.name} />
        ) : null}
        {country ? (
          <MoneyCard country={country} rates={rates} notes={notes.money} />
        ) : null}
        <PhoneCard
          connectivity={notes.connectivity}
          apps={notes.apps}
          country={country}
        />
        {packing ? <PackingCard packing={packing} /> : null}
        {circuitNotes ? <CircuitCard circuitNotes={circuitNotes} /> : null}
      </div>
      {country ? <LocalFacts country={country} raceDay={data.raceDay} /> : null}
    </div>
  )
}
