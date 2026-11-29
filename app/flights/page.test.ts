import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

describe("flights page", () => {
  const source = readFileSync(
    path.join(process.cwd(), "app/flights/page.tsx"),
    "utf8"
  )

  it("renders the flights travel hub, not the old search UI", () => {
    expect(source).toContain('TravelHubPage slug="flights"')
    expect(source).not.toMatch(/isActiveRaceStatus/)
    expect(source).not.toMatch(/Flight search/)
  })
})
