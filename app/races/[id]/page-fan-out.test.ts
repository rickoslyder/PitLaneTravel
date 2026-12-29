import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

/**
 * A race page reads about ten things. The hero and the details section share
 * a request, so a read both of them need must run once per request, not once
 * each (React `cache`). Under a cold burst, duplicates multiply the load on
 * the pooler's 200 client slots.
 */
const source = readFileSync(
  path.join(process.cwd(), "app/races/[id]/page.tsx"),
  "utf8"
)

const calls = (name: string) =>
  [...source.matchAll(new RegExp(`\\b${name}\\(`, "g"))].length

describe("race page read fan-out", () => {
  it("answers the ticket listing question from the loaded ticket rows first", () => {
    // One lookup, reached only when the race has no ticket row.
    expect(calls("raceHasTicketListingsAction")).toBe(1)
    expect(source).toMatch(
      /const tickets = await getRaceTicketsOnce\(raceId\)\s*if \(tickets\.isSuccess && tickets\.data\.length > 0\) return true\s*return raceHasTicketListingsAction\(raceId\)/
    )
    // Declared once, started once.
    expect(calls("raceHasTicketListings")).toBe(2)
  })

  it("reads the hub circuit list through one request-level read", () => {
    expect(calls("getHubCircuitsAction")).toBe(1)
    expect(source).toMatch(
      /getHubCircuitsOnce = cache\(\(\) => getHubCircuitsAction\(\)\)/
    )
    expect(calls("getHubCircuitsOnce")).toBe(2)
  })

  it("keeps the other shared reads behind a request-level cache", () => {
    expect(source).toMatch(/getRaceTicketsOnce = cache\(/)
    expect(source).toMatch(/getPublicRaceList = cache\(/)
    expect(source).toMatch(/getRaceData = cache\(/)
    expect(calls("getRacesAction")).toBe(1)
    expect(calls("getRaceTicketsAction")).toBe(1)
  })
})
