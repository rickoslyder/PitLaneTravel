import { readdirSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import {
  RACE_TICKET_STATUS,
  type RaceTicketStatusEntry
} from "@/data/race-ticket-status"

const seriesModules = readdirSync(path.join(__dirname, "race-ticket-status"))
  .filter(name => name.endsWith(".ts") && name !== "types.ts")
  .map(name => name.slice(0, -".ts".length))

async function rows(
  series: string
): Promise<[string, RaceTicketStatusEntry][]> {
  const exported: Record<
    string,
    Record<string, RaceTicketStatusEntry>
  > = await import(`./race-ticket-status/${series}.ts`)
  return Object.values(exported).flatMap(record => Object.entries(record))
}

describe("race ticket status modules", () => {
  it.each(seriesModules)("keeps only %s races in that module", async series => {
    const entries = await rows(series)
    expect(entries.length).toBeGreaterThan(0)
    for (const [slug] of entries) {
      expect(slug).toMatch(new RegExp(`-${series}-\\d{4}$`))
    }
  })

  it("merges every module row into the barrel with no overwrites", async () => {
    const entries = (await Promise.all(seriesModules.map(rows))).flat()
    const slugs = entries.map(([slug]) => slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    expect([...slugs].sort()).toEqual(Object.keys(RACE_TICKET_STATUS).sort())
    for (const [slug, entry] of entries) {
      expect(RACE_TICKET_STATUS[slug]).toBe(entry)
    }
  })
})
