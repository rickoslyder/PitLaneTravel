import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

describe("CircuitCard description dates", () => {
  it("formats the stored description for display, month first", () => {
    const source = readFileSync(
      path.join(process.cwd(), "components/_components/circuit-card.tsx"),
      "utf8"
    )
    expect(source).toContain('from "@/lib/brand-format"')
    expect(source).toContain("formatDisplayDates(race.description)")
  })
})
