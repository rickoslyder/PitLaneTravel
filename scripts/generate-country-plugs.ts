/**
 * Regenerate data/companion/country-plugs.ts from world-plugs.csv.
 *
 *   npm run companion:generate-plugs
 */
import { readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import {
  buildNormalisedCountryPlugs,
  renderCountryPlugsModule
} from "@/lib/companion/country-plugs-build"
import { parseWorldPlugsCsv } from "@/lib/companion/world-plugs-csv"

const root = process.cwd()
const rows = parseWorldPlugsCsv(
  readFileSync(path.join(root, "world-plugs.csv"), "utf8")
)
const entries = buildNormalisedCountryPlugs(rows)
writeFileSync(
  path.join(root, "data", "companion", "country-plugs.ts"),
  renderCountryPlugsModule(entries)
)
console.log(`Wrote ${entries.length} countries from ${rows.length} rows.`)
