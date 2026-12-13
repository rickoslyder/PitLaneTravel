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

/**
 * Guide data and figure captions/alt text: any day-first date fails, with or
 * without a year ("12–14 Mar", "· 2 Nov"), plus dotted European dates
 * ("30.11.2026") and ranges where only one date moved ("Thu 5–Fri, Nov 6",
 * "2 to 7 December").
 */
const GUIDE_FILES = [
  "data/guides/f1-2027-ticket-sales.ts",
  "components/guides/guide-figures.tsx"
]

const DAY_FIRST_ANY = new RegExp(`\\b\\d{1,2}(?:[–-]\\d{1,2})? (${MONTHS})\\b`)
const DOTTED_DATE = /\b\d{1,2}\.\d{1,2}\.\d{4}\b/
const WEEKDAY =
  "(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Mon|Tue|Wed|Thu|Fri|Sat|Sun)"
const WEEKDAY_RANGE_HALF = new RegExp(
  `\\b${WEEKDAY}\\s+\\d{1,2}\\s*[–-]\\s*${WEEKDAY},\\s+(${MONTHS})\\b`
)
const TO_RANGE_HALF = new RegExp(
  `\\b\\d{1,2}\\s+to\\s+\\d{1,2}\\s+(${MONTHS})\\b`
)
const GUIDE_PATTERNS = [
  DAY_FIRST_ANY,
  DOTTED_DATE,
  WEEKDAY_RANGE_HALF,
  TO_RANGE_HALF
]

function firstDayFirstHit(text: string): string | null {
  const copy = text
    .split("\n")
    .filter(line => !line.trim().startsWith("//"))
    .join("\n")
  for (const pattern of GUIDE_PATTERNS) {
    const match = copy.match(pattern)
    if (match) return match[0]
  }
  return null
}

describe("month-first dates in guide data and figures", () => {
  it.each(GUIDE_FILES)("%s has no day-first date", file => {
    const copy = readFileSync(path.join(process.cwd(), file), "utf8")
    expect(firstDayFirstHit(copy)).toBeNull()
  })

  it("catches day-first, dotted and half-converted ranges", () => {
    for (const sample of [
      "Bahrain (12–14 Mar, sprint)",
      "On sale since 20 Sep 2026",
      "· 2 Nov",
      "until 30.11.2026",
      "had Thu 5–Fri, Nov 6, 2026",
      "valid 2 to 7 December"
    ]) {
      expect(firstDayFirstHit(sample), sample).not.toBeNull()
    }
    for (const sample of [
      "Bahrain (Mar 12–14, sprint)",
      "On sale since Sep 20, 2026",
      "· Nov 2",
      "until November 30, 2026",
      "valid December 2 to 7",
      "Thu, Nov 5–Fri, Nov 6, 2026"
    ]) {
      expect(firstDayFirstHit(sample), sample).toBeNull()
    }
  })
})
