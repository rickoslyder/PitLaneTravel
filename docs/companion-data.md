# Companion data

Slow-moving traveller facts live in typed repo files, not in the database. They are version-controlled, reviewed in pull requests, validated in CI, and cost nothing at build or request time. Machine-written series (`race_weather`, `currency_rates`), the `world_plugs` table and all user rows stay in Supabase.

## Layout

| Path | Role |
|---|---|
| `lib/companion/schemas.ts` | Strict Zod schemas: `country`, `plug_type`, `circuit`, `practicality_note`, `packing_list`, `race_companion`, `circuit_climate`, `circuit_note`, `race_calendar_entry`, `universal_packing_list`. |
| `lib/companion/provenance.ts` | Shared provenance: `sources` (https URL, publisher, licence), `verified_at`, `review_by`. |
| `lib/companion/account-schemas.ts` | Shapes only for accounts, saved trips, connector grants and `alert_subscription`. Nothing reads or writes them yet. |
| `lib/companion/country-normaliser.ts` | Any country spelling to ISO-2 (`USA`, `UK`, `UAE`, `Czechia`). Returns `null` rather than guessing. |
| `lib/companion/electricity-normaliser.ts` | Parses `world_plugs` voltage and frequency strings and keeps the raw text. |
| `lib/companion/world-plugs-bridge.ts` | Maps `world_plugs` rows to the country plug contract. Reads rows only. |
| `data/companion/country-plugs.ts` | Plug letters, voltage and frequency for all 218 countries in `world-plugs.csv`, normalised and keyed by ISO-2. Generated: `npm run companion:generate-plugs`. |
| `data/companion/country-plug-curation.ts` | Plug letters an official source adds to the CSV (Thailand Type O, TIS 166-2549). |
| `data/companion/country-plug-cross-checks.ts` | The U.S. Commerce Department's Electric Current Abroad readings (2002 edition, archived) for every race-hosting country. |
| `data/companion/circuit-countries.ts` | Country of each circuit hub, and the list of race-hosting countries. |
| `lib/companion/plugs.ts` | Public plug read API: `getCountryPlugs`, `getPlugType`, `getRacePlugPracticalities`. |
| `lib/companion/plug-diagrams.ts` | `getPlugDiagramPaths(letter)`: the only source of plug diagram paths. |
| `data/companion/circuit-climate.ts` | Circuit-month climate normals for 93 circuits. Generated: `npx tsx scripts/generate-circuit-climate.ts`. |
| `data/companion/circuit-notes.ts` | Per-circuit terrain, walking, shade, signal notes and the organiser's dated bag policy. |
| `data/companion/race-calendar.ts` | Dated race weekends (F1, WEC, MotoGP, Formula E, IndyCar, NASCAR) mapped to circuit hubs. |
| `data/companion/universal-packing-list.ts` | The base list every trip starts from. |
| `data/companion/packing-lists.ts` | One composed list per calendar race, built from the layers above. |
| `data/companion/packing-sources.ts` | Source constants and shared dates for the packing layer. |
| `lib/companion/packing-compose.ts` | Pure composition: universal base, then climate rules, then circuit notes and bag policy. |
| `lib/companion/packing.ts` | Read API: `getRacePackingList`, `getCircuitClimateProfile`, `getUniversalPackingList`, `getCircuitNotes`. |
| `lib/companion/loader.ts` | `getCompanionCountry(codeOrName)`, `getCompanionCircuit(slug)`. Throws a tagged `CompanionFailure` on bad or missing data. |
| `lib/companion/errors.ts` | Tagged errors with a visitor-safe `humanMessage` and a `nextAction`. |
| `data/companion/` | The records themselves. |

## Rules

- Official publishers only: governments, standards bodies, and the organiser of the venue or event. Never invent a bag policy, emergency number or URL.
- Every factual record carries `sources` (at least one), `verified_at` and `review_by`, all real `YYYY-MM-DD` dates, with `review_by` not earlier than `verified_at`.
- Optional fields (a country's `languages`, `driving_side`, `payment_norms`) stay absent until each has an official source. `npm run companion:validate` lists them.
- Adapter guidance is computed from plug letters, voltage and frequency (`plug-guidance.ts`). The stored copy must match, or validation fails.

## Country coverage and review cadence

`data/companion/countries.ts` holds one record for every country that hosts a Formula 1, MotoGP, Formula E, WEC, IndyCar or NASCAR race or has a circuit hub (30 countries). `lib/companion/race-hosting-countries.test.ts` rebuilds that list from the seed calendars and the circuit hubs, so a new host country or hub fails the test until it has a record.

- Country facts (currency, languages, time zones, emergency numbers, driving side, payment norms) are reviewed yearly. Local apps and connectivity notes (`apps`, `connectivity`) are reviewed quarterly.
- Currency names come from ISO 4217, symbols from CLDR, time zones from IANA `zone.tab`. Language, driving side, emergency and payment facts cite a government or national tourism page that was read on the `verified_at` day.
- `emergency.general` is the number an official source gives for any emergency. Where no source names one number for every service it holds the police number, with the separate numbers beside it. The schema accepts 3 to 4 digit numbers only, so France and Monaco list `112` alone (their police, ambulance and fire lines are 2 digits).
- Plugs, voltage and frequency mirror the `world_plugs` rows. The IEC site blocks scripted access, so those pages were not re-read.
- A missing optional fact means "no official page found yet". The gaps are listed by `npm run companion:validate` and pinned in the coverage test, so filling one means deleting its line there.

## Packing lists and climate profiles

- Climate is a historical normal, never a forecast. Where a NOAA GHCN-Daily station within 100 km has at least 24 usable years of 1991 to 2020 data per month, the profile is `station_normals` (67 circuits). Otherwise it is `modelled_reanalysis` from NASA POWER daily point data (26 circuits) and carries a caveat that says so. Spa uses the Schneifelforsthaus station (35.1 km away, 649 m), and its caveat says so.
- Station choice is by distance from the circuit hub position. The generator prints the distance and elevation, and the record keeps them.
- Bag policies and prohibited items come only from the organiser's or circuit's own pages, each with `verified_at` and `review_by` (the policy is reviewed again by March 31, 2027). A circuit with no official page found has no bag policy, and its list says to check the organiser's rules. `npm run companion:validate` lists those circuits. Never fill one from a third-party guide or from another year's event.
- Every race weekend that overlaps the six months from December 24, 2026 gets a `reviewed` list. Later races get a `draft` list, built the same way, until their window opens.
- Every item has a `reason`. `origin` records the layer it came from, and `basis` says whether the reason rests on a source (`sourced`) or is general advice.
- Formula E's London rounds are mapped to Brands Hatch, matching the official calendar and the site's own data. Madrid is mapped to Jarama.

## Commands

- `npm run companion:validate` checks every record and link. `npm test` runs the same guard, including tests that malformed or unsourced records fail.
- `npm run companion:stale` prints records past `review_by` and those due within 30 days. Flags: `--json`, `--days N`, `--today YYYY-MM-DD`, `--fail-on-overdue`. It exits 0 unless `--fail-on-overdue` is set, so a date passing never breaks CI by itself.
- `npm run companion:freshness` runs the combined freshness report (stale records, ticket checks, official links, weather/exchange-rate cache health). See [`docs/companion-freshness.md`](./companion-freshness.md). `npm run report:monthly` prints the monthly usage and citation report.

## Dead-export check

A repo-wide `knip` run would add a dependency and flag exports that predate this layer. `lib/companion/dead-exports.test.ts` instead fails if any runtime export under `lib/companion` or `data/companion` is not named anywhere else in the repo.

## Plugs

- `world-plugs.csv` at the repo root is the only copy. The `world_plugs` table is a read-only mirror, and nothing in the repo queries it for plug facts.
- Read plugs through `lib/companion/plugs.ts`. A country is resolved to an ISO-2 code, so "USA", "United States", "UAE", "UK" and "Czechia" all work.
- Every country record has a `basis`. `world_plugs_mirror` means the strings were parsed and validated, not read against an official source, and the record comes due again in three months. `cross_checked` records (every race-hosting country) also carry an independent reading in `cross_check`, with a note wherever the two disagree.
- `adapter_guidance_disputed_origins` lists the origins whose adapter advice would change if the independent reading were right. Show those with a "confirm before you travel" prompt.
- Diagrams live in `public/images/plugs/` as `type-{letter}-socket.svg` and `type-{letter}-pair.svg`. Paths come only from `getPlugDiagramPaths`. Never serve plug images from another site.

## Race page companion

The race page shows this data in a "Race weekend essentials" section
(`#essentials`, nav chip "Essentials"), between Travel and Tips.
`app/races/[id]/page.tsx` calls `loadRaceCompanion` (`lib/companion/race-companion.ts`),
which never throws and returns `null` when nothing would render. The UI is in
`components/races/companion/` and is server-rendered with no client code, so
every fact is in the HTML. The first view is a key-facts strip (emergency number,
power, weather, money, bags and packing, phone and apps) over six closed
`<details>` cards and one "local facts" disclosure, about 220px tall at 1440px
and 700px at 375px; the detail of each card stays in the page for crawlers.

- The phone card is built from the sourced `connectivity` and `apps` notes. A
  country with none (the United States and Canada today) gets a plain card that
  says so, points at the carrier's roaming terms and repeats the sourced
  emergency number; it states no coverage, price or app.
- Finished and cancelled races get no section.
- A race that is not on the companion calendar gets the country facts (sockets,
  money, quick facts) but no packing list.
- Weather is climatology, labelled "not a forecast", until the race is inside
  14 days, then the forecast with its fetch time. An unreadable weather or
  exchange-rate source drops that card, never the page.
- Plug images carry explicit `width` and `height`.
- Styles are in `styles/race-companion.css`.
