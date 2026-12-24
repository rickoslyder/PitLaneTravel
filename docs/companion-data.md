# Companion data

Slow-moving traveller facts live in typed repo files, not in the database. They are version-controlled, reviewed in pull requests, validated in CI, and cost nothing at build or request time. Machine-written series (`race_weather`, `currency_rates`), the `world_plugs` table and all user rows stay in Supabase.

## Layout

| Path | Role |
|---|---|
| `lib/companion/schemas.ts` | Strict Zod schemas: `country`, `plug_type`, `circuit`, `practicality_note`, `packing_list`, `race_companion`. |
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

## Commands

- `npm run companion:validate` checks every record and link. `npm test` runs the same guard, including tests that malformed or unsourced records fail.
- `npm run companion:stale` prints records past `review_by` and those due within 30 days. Flags: `--json`, `--days N`, `--today YYYY-MM-DD`, `--fail-on-overdue`. It exits 0 unless `--fail-on-overdue` is set, so a date passing never breaks CI by itself.

## Dead-export check

A repo-wide `knip` run would add a dependency and flag exports that predate this layer. `lib/companion/dead-exports.test.ts` instead fails if any runtime export under `lib/companion` or `data/companion` is not named anywhere else in the repo.

## Plugs

- `world-plugs.csv` at the repo root is the only copy. The `world_plugs` table is a read-only mirror, and nothing in the repo queries it for plug facts.
- Read plugs through `lib/companion/plugs.ts`. A country is resolved to an ISO-2 code, so "USA", "United States", "UAE", "UK" and "Czechia" all work.
- Every country record has a `basis`. `world_plugs_mirror` means the strings were parsed and validated, not read against an official source, and the record comes due again in three months. `cross_checked` records (every race-hosting country) also carry an independent reading in `cross_check`, with a note wherever the two disagree.
- `adapter_guidance_disputed_origins` lists the origins whose adapter advice would change if the independent reading were right. Show those with a "confirm before you travel" prompt.
- Diagrams live in `public/images/plugs/` as `type-{letter}-socket.svg` and `type-{letter}-pair.svg`. Paths come only from `getPlugDiagramPaths`. Never serve plug images from another site.
