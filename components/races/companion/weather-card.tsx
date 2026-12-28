import type { CompanionWeather } from "@/lib/companion/weather-fx"
import {
  formatCompanionDay,
  formatCompanionTimestamp,
  formatCompanionWeekday,
  formatRainfall,
  formatTemperature,
  monthNameOf
} from "@/lib/companion/format"
import { measured } from "@/components/units/measure"
import { CompanionCard, CompanionPill, SourceLinks } from "./companion-parts"

type Climatology = Extract<CompanionWeather, { kind: "climatology" }>
type Forecast = Extract<CompanionWeather, { kind: "forecast" }>

/**
 * Weather for race weekend, told honestly.
 *
 * - More than 14 days out: typical weather for that month, labelled as
 *   historical climate normals and never as a forecast.
 * - Inside 14 days with fresh rows: the forecast, with when it was fetched.
 *   An old forecast says how old it is.
 * - No usable reading: nothing at all, never an empty or broken card.
 *
 * `caveat` is the climate profile's own note (a distant weather station, or
 * modelled values). It is shown only beside climate normals.
 */
export function WeatherCard({
  weather,
  caveat = null
}: {
  weather: CompanionWeather
  caveat?: string | null
}) {
  if (weather.kind === "unavailable") return null
  return weather.kind === "forecast" ? (
    <ForecastView weather={weather} />
  ) : (
    <ClimatologyView weather={weather} caveat={caveat} />
  )
}

function ClimatologyView({
  weather,
  caveat
}: {
  weather: Climatology
  caveat: string | null
}) {
  const month = monthNameOf(weather.month)
  const [from, to] = weather.reference_period.split("-")
  return (
    <CompanionCard id="weather" title={`Typical weather in ${month}`}>
      <p>
        <CompanionPill>Climate normals, not a forecast</CompanionPill>
        {weather.stale ? (
          <>
            {" "}
            <CompanionPill tone="warn">Overdue for a check</CompanionPill>
          </>
        ) : null}
      </p>
      <dl className="rc-stats" data-weather-kind="climatology">
        <div>
          <dt>Daytime high</dt>
          <dd>{measured(formatTemperature(weather.mean_max_c))}</dd>
        </div>
        <div>
          <dt>Night low</dt>
          <dd>{measured(formatTemperature(weather.mean_min_c))}</dd>
        </div>
        <div>
          <dt>Days with rain</dt>
          <dd>
            {weather.rain_days_1mm} in {month}
          </dd>
        </div>
        <div>
          <dt>Monthly rainfall</dt>
          <dd>{measured(formatRainfall(weather.precipitation_mm))}</dd>
        </div>
      </dl>
      <p className="rc-note">
        {measured(
          weather.rain_days_10mm === 0
            ? "Heavy rain, 10 mm (0.4 inches) or more in a day, is rare this month."
            : `Heavy rain, 10 mm (0.4 inches) or more in a day, falls on about ${weather.rain_days_10mm} ${weather.rain_days_10mm === 1 ? "day" : "days"}.`
        )}{" "}
        Averages for {from}–{to} from {weather.station}. Conditions on the day
        can differ. A forecast replaces this inside two weeks of the race, once
        one is available.
      </p>
      {caveat ? <p className="rc-note">{measured(caveat)}</p> : null}
      <p className="rc-fresh" data-companion-freshness="">
        <span>
          Checked{" "}
          <time dateTime={weather.verified_at}>
            {formatCompanionDay(weather.verified_at)}
          </time>
        </span>
        <span aria-hidden="true">·</span>
        <span>{weather.sources.length > 1 ? "Sources:" : "Source:"}</span>
        <SourceLinks sources={weather.sources} />
      </p>
    </CompanionCard>
  )
}

function ForecastView({ weather }: { weather: Forecast }) {
  const raceDay = weather.race_date
  return (
    <CompanionCard id="weather" title="Weather forecast">
      <p>
        <CompanionPill>
          {weather.days_until_race === 0
            ? "Forecast, race day"
            : `Forecast, ${weather.days_until_race} ${weather.days_until_race === 1 ? "day" : "days"} to go`}
        </CompanionPill>
        {weather.stale ? (
          <>
            {" "}
            <CompanionPill tone="warn">May be out of date</CompanionPill>
          </>
        ) : null}
      </p>
      <ul className="rc-days" data-weather-kind="forecast">
        {weather.days.map(day => (
          <li
            key={day.date}
            data-race-day={day.date === raceDay ? "" : undefined}
          >
            <span className="rc-day-name">
              {formatCompanionWeekday(day.date)}
              {day.date === raceDay ? " (race day)" : ""}
            </span>
            <span>
              {measured(formatTemperature(day.temp_max_c))} high,{" "}
              {measured(formatTemperature(day.temp_min_c))} low
            </span>
            <span>
              {day.conditions}
              {day.precip_probability_pct !== null
                ? `, ${Math.round(day.precip_probability_pct)}% chance of rain`
                : ""}
              {day.precip_mm > 0 ? ", " : ""}
              {day.precip_mm > 0
                ? measured(formatRainfall(day.precip_mm))
                : null}
            </span>
          </li>
        ))}
      </ul>
      {weather.stale ? <p className="rc-note">{weather.label}</p> : null}
      <p className="rc-fresh" data-companion-freshness="">
        <span>
          Fetched{" "}
          <time dateTime={weather.fetched_at}>
            {formatCompanionTimestamp(weather.fetched_at)}
          </time>
        </span>
        <span aria-hidden="true">·</span>
        <span>Source:</span>
        <a
          href={weather.source_url}
          target="_blank"
          rel="noopener noreferrer"
          className="rc-source"
        >
          {weather.source}
        </a>
      </p>
    </CompanionCard>
  )
}
