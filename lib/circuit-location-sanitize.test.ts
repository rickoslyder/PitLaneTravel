import { describe, expect, it } from "vitest"
import {
  sanitizeCircuitLocation,
  sanitizeCircuitLocations
} from "./circuit-location-sanitize"

describe("sanitizeCircuitLocation", () => {
  it("drops an airport code placeholder description", () => {
    const row = sanitizeCircuitLocation({
      name: "Bahrain International Airport",
      description: "Airport code: BAH",
      transferTime: null
    })
    expect(row.description).toBeNull()
    expect(row.name).toBe("Bahrain International Airport")
  })

  it("drops placeholder transfer times but keeps real ones", () => {
    expect(
      sanitizeCircuitLocation({ description: null, transferTime: "1 hour" })
        .transferTime
    ).toBeNull()
    expect(
      sanitizeCircuitLocation({ description: null, transferTime: "0 hour(s)" })
        .transferTime
    ).toBeNull()
    expect(
      sanitizeCircuitLocation({
        description: null,
        transferTime: "About 53 minutes"
      }).transferTime
    ).toBe("About 53 minutes")
  })

  it("keeps a real description and returns the same object when unchanged", () => {
    const row = {
      description: "Main terminal, 20 minutes by taxi",
      transferTime: null
    }
    expect(sanitizeCircuitLocation(row)).toBe(row)
  })

  it("sanitizes every row in a list", () => {
    const rows = sanitizeCircuitLocations([
      { description: "Airport code: AUH", transferTime: "1 hour" },
      { description: "Airport code: DXB", transferTime: null }
    ])
    expect(rows.every(r => r.description === null)).toBe(true)
    expect(rows[0].transferTime).toBeNull()
  })
})
