import { describe, expect, it } from "vitest"
import {
  checkedLine,
  formatCheckedOn,
  latestCheckedOn,
  notAnnouncedYet,
  notOnSaleYet,
  sourceHostName
} from "@/lib/dated-check"

describe("dated check lines", () => {
  it("writes the day month first, spelled out", () => {
    expect(formatCheckedOn("2026-12-15")).toBe("December 15, 2026")
    expect(checkedLine("2026-12-15")).toBe("Checked December 15, 2026")
  })

  it("says what is missing and when it was checked", () => {
    expect(notAnnouncedYet("2026-12-15")).toBe(
      "Not announced yet (checked December 15, 2026)"
    )
    expect(notOnSaleYet("2026-12-15")).toBe(
      "Not on sale yet (checked December 15, 2026)"
    )
  })

  it("never writes a placeholder phrase", () => {
    for (const line of [
      notAnnouncedYet("2026-12-15"),
      notOnSaleYet("2026-12-15")
    ]) {
      expect(line).not.toMatch(/coming soon|\bTBC\b|to be confirmed/i)
    }
  })

  it("picks the newest valid day and ignores blanks", () => {
    expect(
      latestCheckedOn([
        "2026-12-01",
        null,
        "2026-12-15",
        "not a day",
        undefined
      ])
    ).toBe("2026-12-15")
    expect(latestCheckedOn([null, undefined])).toBeNull()
  })

  it("names a source by its host without www", () => {
    expect(sourceHostName("https://www.nashvillesuperspeedway.com/x")).toBe(
      "nashvillesuperspeedway.com"
    )
  })
})
