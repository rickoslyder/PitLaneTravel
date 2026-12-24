# Companion live feeds: weather and exchange rates

Two readers sit between the cron-written tables (`race_weather`, `currency_rates`) and anything that shows a visitor a number. They never throw, they label everything, and they check every payload against a `.strict()` Zod schema before it leaves the file.

| Path | Role |
|---|---|
| `lib/companion/weather-fx.ts` | `getCompanionRaceWeather`, `getCompanionExchangeRate`, thresholds, schemas. |
| `lib/companion/live-feeds.ts` | Cached read-only database stores the readers use by default. |
| `lib/companion/fx-currencies.ts` | The currency set, derived from the 30 race-hosting country records plus GBP, USD and EUR. |
| `lib/cron/fx-refresh.ts` | Which pairs the exchange-rate cron stores, and how it reads the provider's documents. |
| `lib/cron/visual-crossing.ts` | Boundary parsing for Visual Crossing responses. |

Visual Crossing stays the weather provider. The exchange-rate provider is unchanged too.

## Weather: `getCompanionRaceWeather({ circuitSlug, raceDate, raceId })`

| Situation | `kind` | Notes |
|---|---|---|
| Race 0 to 14 days away and fresh rows exist | `forecast` | `source`, `fetched_at`, `as_of`, `age_hours`, `stale`, daily highs, lows and precipitation (metric). |
| Same, but the rows are older than 36 hours | `forecast` | `stale: true`, and the label states the age and timestamp. |
| Race 15 or more days away, or already run | `climatology` | Historical normals from the circuit record. `is_forecast: false`. The label says "This is not a forecast." |
| Inside the window but no rows, rows older than 120 hours, race day missing, or the database failed | `climatology` | `forecast_fallback_reason` says which. |
| No forecast and no climate record, or an unreadable date | `unavailable` | A tagged `CompanionError`, reduced to its public fields. |

Climatology reads the `climate` block of the circuit's companion record, so a circuit without one is `unavailable` for races outside the forecast window until its record exists.

## Exchange rates: `getCompanionExchangeRate({ baseCurrency, targetCurrency })`

- Accepts the 22 race-hosting currencies and GBP, USD and EUR (`getCompanionFxCurrencyCodes()`).
- Uses a stored pair directly, inverts one, or crosses two through USD, EUR or GBP. `derivation` and `via_currency` say which.
- Every rate carries `provider`, `source_url`, `fetched_at`, `as_of`, `age_hours` and `stale`. A crossed rate is as old as the older half.
- Stale after 36 hours (the cron runs daily, so that is one missed run). Hidden (`unavailable`, `CompanionStaleRecordError`) after 14 days.

## Caching

The cache holds stored rows with their own timestamps (15 minutes for forecast rows, one hour for rates). Age and `stale` are worked out when a page asks, so a row that went stale after it was cached is never shown as fresh. A failed read throws inside the cached function and is never stored. The reader turns the throw into `unavailable` and logs the detail on the server only.

A page that renders the `unavailable` state during an ISR refresh will keep it until the next revalidation. Keep the panel's revalidate time short, or render it behind a boundary, when it is wired in.

## Cron changes

- `update-exchange-rates` fetches one document per base currency (USD, EUR, GBP, AUD, CAD) and stores each base against every race-hosting currency. A failing base no longer aborts the run or blanks the others. Its rows keep their last good rate and timestamp, only `last_fetch_error` is set, and the route returns 500 so the cron monitor sees it. Before, a failure set `last_updated` to now on every row, which made old rates look fresh.
- `update-weather` and `getWeatherForRaceAction` now time out after 15 seconds, refuse to call the provider without `VISUAL_CROSSING_API_KEY`, and parse responses at the boundary. A day with a null required value is skipped and counted instead of failing the whole race.
- Neither change needs a migration.
