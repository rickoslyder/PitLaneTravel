import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { formatDisplayDates } from "@/lib/brand-format"

const MONTHS =
  "January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept|Sep|Oct|Nov|Dec"
const DATED = new RegExp(`\\b\\d{1,2}(–\\d{1,2})? (${MONTHS})\\.? \\d{4}`)

const json = (folder: string) =>
  readdirSync(path.join(process.cwd(), folder))
    .filter(name => name.endsWith(".json") || name.endsWith(".ts"))
    .filter(name => !name.includes(".test."))
    .map(name => `${folder}/${name}`)

/** Repository copy that race pages, circuit pages and credits render. */
const FILES = [
  ...json("content/circuit-hubs"),
  ...json("content/fan-tips"),
  "content/grandstand-fan-notes.ts",
  "content/race-facts/borchetta-bourbon-music-city-grand-prix-2026-indycar-2026.json",
  "content/race-facts/grand-prix-of-australia-2026-motogp-2026.json",
  "data/indycar-venue-photos.ts"
]

describe("month-first dates", () => {
  it.each(FILES)("%s has no day-first date", file => {
    const copy = readFileSync(path.join(process.cwd(), file), "utf8")
    expect(copy.match(DATED)?.[0] ?? null).toBeNull()
  })

  it("rewrites the stored calendar notes for display", () => {
    expect(formatDisplayDates("published on 16 Sep 2026 and")).toBe(
      "published on September 16, 2026 and"
    )
    expect(formatDisplayDates("published on 25 Sep 2026 and")).toBe(
      "published on September 25, 2026 and"
    )
  })
})
