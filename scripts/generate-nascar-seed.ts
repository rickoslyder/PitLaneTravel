/*
Write db/seeds/nascar-2027-cup.sql from lib/nascar/seed.ts. This only writes a
file; it never connects to a database. Run with: npx tsx scripts/generate-nascar-seed.ts
*/

import { mkdirSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { nascarSeedSql } from "@/lib/nascar/seed"

const target = join(process.cwd(), "db/seeds/nascar-2027-cup.sql")
mkdirSync(dirname(target), { recursive: true })
writeFileSync(target, nascarSeedSql())
console.log(`Wrote ${target}`)
