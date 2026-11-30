import { describe, expect, it } from "vitest"
import { withMiles } from "@/lib/format-distance"

describe("grandstand copy distances", () => {
  it("adds miles in words to bare km figures in stand prose", () => {
    expect(withMiles("the 1.1km back straight", "long")).toBe(
      "the 1.1 km (about 0.5 miles) back straight"
    )
    expect(withMiles("The 1.15 km back straight (DRS zone 1)", "long")).toBe(
      "The 1.15 km (about 0.5 miles) back straight (DRS zone 1)"
    )
    expect(withMiles("over 300 km/h", "long")).toBe("over 300 km/h")
  })
})
